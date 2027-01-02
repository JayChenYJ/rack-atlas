/* Phone notifications between friends, reminders people set for themselves, and the feedback people send about the app.
   It holds no lifts and no Firebase key. Each request carries the sender's own sign-in, and this reads the friend's
   share page with it, so firestore.rules decides: if you aren't friends, the read is refused and nothing is sent.
   The signing key is made here on first use and never leaves Cloudflare. */
import { DurableObject } from 'cloudflare:workers';

const KINDS = ['cheer', 'nudge', 'with', 'checkin', 'test', 'plan', 'in', 'off', 'request', 'joined', 'accepted'], GROUP = { in: 'plan', off: 'plan', request: 'friend', joined: 'friend', accepted: 'friend' }, PID = /^[a-z0-9]{6,30}$/, GYM = /^[a-z0-9-]{1,40}$/, UID = /^[A-Za-z0-9]{6,128}$/, DAY = /^\d{4}-\d\d-\d\d$/;
/* The push services browsers use. Nothing is ever sent anywhere else, whatever a share page says. */
const HOSTS = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
const te = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...l) => { const o = new Uint8Array(l.reduce((n, a) => n + a.length, 0)); let i = 0; for (const a of l) { o.set(a, i); i += a.length; } return o; };
const hkdf = async (salt, key, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', key, 'HKDF', false, ['deriveBits']), n * 8));
const EC = { name: 'ECDH', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', namedCurve: 'P-256' };

/* Encrypts for one device (RFC 8291), so the push service can't read it. */
const seal = async (sub, text) => {
  const ua = un64(sub.p), auth = un64(sub.a), me = await crypto.subtle.generateKey(EC, true, ['deriveBits']), pub = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey));
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, EC, false, []) }, me.privateKey, 256));
  const ikm = await hkdf(auth, secret, join(te.encode('WebPush: info\0'), ua, pub), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']), iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  return join(salt, new Uint8Array([0, 0, 16, 0, 65]), pub, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(te.encode(text), new Uint8Array([2])))));
};

/* Firestore's REST answers wrap every value in its type. */
const plain = v => !v ? undefined : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, plain(x)])) : 'arrayValue' in v ? (v.arrayValue.values || []).map(plain) : v.stringValue ?? v.booleanValue ?? null;

export class Post extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS sent (k TEXT PRIMARY KEY, t INTEGER)');
      /* Where to reach people who asked for notifications, and their own reminders. Both go when they turn notifications off. */
      ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS people (uid TEXT PRIMARY KEY, n TEXT, subs TEXT, mute TEXT, t INTEGER)');
      ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS later (uid TEXT, i TEXT, t INTEGER, body TEXT, PRIMARY KEY (uid, i))');
      /* Feedback. `who` is a scrambled address kept for a day, only to stop floods. */
      ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS notes (i TEXT PRIMARY KEY, t INTEGER, k TEXT, x TEXT, n TEXT, v TEXT, d TEXT, s TEXT, r TEXT)');
      ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS hits (who TEXT, t INTEGER)');
      /* What people count at an outlet. `seen` waits for the owner's yes; `facts` is what everyone is shown. */
      ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS seen (i TEXT PRIMARY KEY, t INTEGER, g TEXT, f TEXT, n TEXT)');
      ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS facts (g TEXT, k TEXT, v REAL, t INTEGER, n TEXT, PRIMARY KEY (g, k))');
      let k = await ctx.storage.get('key');
      if (!k) { const p = await crypto.subtle.generateKey(SIG, true, ['sign', 'verify']); k = { priv: await crypto.subtle.exportKey('jwk', p.privateKey), pub: b64(await crypto.subtle.exportKey('raw', p.publicKey)) }; await ctx.storage.put('key', k); }
      this.pub = k.pub; this.priv = await crypto.subtle.importKey('jwk', k.priv, SIG, false, ['sign']);
    });
  }
  key() { return this.pub; }
  /* The same news goes out once. */
  once(k) {
    const sql = this.ctx.storage.sql, now = Date.now(); sql.exec('DELETE FROM sent WHERE t < ?', now - 10 * 864e5);
    if (sql.exec('SELECT 1 FROM sent WHERE k = ?', k).toArray().length) return false; sql.exec('INSERT INTO sent VALUES (?, ?)', k, now); return true;
  }
  async read(token, path, ...fields) {
    const r = await fetch(`${this.env.FIRESTORE || 'https://firestore.googleapis.com'}/v1/projects/${this.env.PROJECT}/databases/(default)/documents/${path}?${fields.map(f => 'mask.fieldPaths=' + f).join('&')}`, { headers: { Authorization: 'Bearer ' + token } });
    return r.ok ? plain({ mapValue: await r.json() }) : null;
  }
  who(token) { try { const u = JSON.parse(new TextDecoder().decode(un64(token.split('.')[1]))).sub; return UID.test(u) ? u : ''; } catch { return ''; } }
  async send(token, { to, k, d, g, i, at }) {
    const me = this.who(token), sql = this.ctx.storage.sql; if (!me) return 401;
    if (k === 'test' ? to !== me : to === me) return 400;
    /* Firestore checks the sign-in is real before answering, so after this the sender is who the token says. */
    const from = await this.read(token, 'share/' + me, 'name'); if (!from?.name) return 401;
    let subs, mute;
    if (k === 'request') {
      /* Not friends yet, so their page can't be read. The request itself must be there and unanswered. */
      const l = await this.read(token, 'links/' + [me, to].sort().join('_'), 'from', 'ok', 'no'); if (l?.from !== me || l.ok !== false || l.no !== false) return 403;
      const p = sql.exec('SELECT subs, mute FROM people WHERE uid = ?', to).toArray()[0]; if (p) { subs = JSON.parse(p.subs); mute = JSON.parse(p.mute); }
    } else { const x = (await this.read(token, 'share/' + to, 'days.extra'))?.days?.extra; if (!x) return 403; subs = x.push; mute = x.mute; }
    if (k === 'off') { sql.exec('DELETE FROM later WHERE uid = ? AND i = ?', to, me + '|' + i); await this.wake(); }
    if (!Array.isArray(subs) || (Array.isArray(mute) && mute.includes(GROUP[k] || k))) return 204;
    if (!this.once([me, to, k, k === 'test' ? Math.floor(Date.now() / 2e4) : i || d].join('|'))) return 204;
    const body = JSON.stringify({ k, n: from.name, ...(GYM.test(g || '') ? { g } : {}), ...(i ? { i, at } : {}) });
    return await this.all(subs, body, k === 'checkin' ? 7200 : 86400) ? 200 : 204;
  }
  async all(subs, body, ttl) { return (await Promise.all(subs.slice(0, 4).map(s => this.post(s, body, ttl).catch(() => false)))).some(Boolean); }
  /* The app sends its whole list of reminders each time something changes, and it replaces the last one. */
  async plan(token, list, gone) {
    const me = this.who(token), sql = this.ctx.storage.sql; if (!me) return 401;
    const s = await this.read(token, 'share/' + me, 'name', 'days.extra'); if (!s?.name) return 401;
    const x = s.days?.extra, on = !gone && Array.isArray(x?.push) && x.push.length;
    sql.exec(on ? "DELETE FROM later WHERE uid = ? AND i <> 'rest'" : 'DELETE FROM later WHERE uid = ?', me); sql.exec('DELETE FROM people WHERE uid = ? OR t < ?', me, Date.now() - 60 * 864e5);
    if (on) {
      sql.exec('INSERT INTO people VALUES (?, ?, ?, ?, ?)', me, s.name, JSON.stringify(x.push.slice(0, 4)), JSON.stringify(x.mute || []), Date.now());
      for (const r of list) sql.exec('INSERT OR REPLACE INTO later VALUES (?, ?, ?, ?)', me, r.i, r.t, JSON.stringify({ k: r.k, n: s.name, ...(r.k === 'remind' ? { g: r.g, at: r.at } : { need: r.need, run: r.run }) }));
    }
    await this.wake(); return 200;
  }
  /* One rest timer per person, for the phone that asked. Zero calls it off. */
  async rest(token, { at, e }) {
    const me = this.who(token), sql = this.ctx.storage.sql; if (!me) return 401;
    const s = await this.read(token, 'share/' + me, 'name', 'days.extra'); if (!s?.name) return 401;
    sql.exec("DELETE FROM later WHERE uid = ? AND i = 'rest'", me);
    if (at) { const p = s.days?.extra?.push, sub = Array.isArray(p) && p.find(x => x?.e === e); if (!sub) return 403; sql.exec("INSERT INTO later VALUES (?, 'rest', ?, ?)", me, at, JSON.stringify({ k: 'rest', n: s.name, sub })); }
    await this.wake(); return 200;
  }
  async note(token, { k, x, v, d }, ip) {
    const sql = this.ctx.storage.sql, now = Date.now(), who = await sha(this.pub + Math.floor(now / 864e5) + ip), count = (w, ...a) => sql.exec(`SELECT COUNT(*) AS c FROM hits ${w}`, ...a).one().c;
    sql.exec('DELETE FROM hits WHERE t < ?', now - 864e5); if (count('WHERE who = ?', who) >= 10 || count('WHERE length(who) = 64') >= 300) return { s: 429 };
    /* The name is read from the sender's own page with their sign-in, so nobody can sign as someone else. */
    const me = token && this.who(token), n = me ? (await this.read(token, 'share/' + me, 'name').catch(() => null))?.name || '' : '', i = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
    sql.exec('INSERT INTO hits VALUES (?, ?)', who, now); sql.exec("INSERT INTO notes VALUES (?, ?, ?, ?, ?, ?, ?, '', '')", i, now, k, x, n, v, d); sql.exec('DELETE FROM notes WHERE i NOT IN (SELECT i FROM notes ORDER BY t DESC LIMIT 3000)');
    return { s: 200, b: i };
  }
  async count(token, g, f, ip) {
    const sql = this.ctx.storage.sql, now = Date.now(), who = 'f' + await sha(this.pub + Math.floor(now / 864e5) + ip), many = (w, ...a) => sql.exec(`SELECT COUNT(*) AS c FROM hits WHERE ${w}`, ...a).one().c;
    sql.exec('DELETE FROM hits WHERE t < ?', now - 864e5); if (many('who = ?', who) >= 20 || many("who LIKE 'f%' AND length(who) = 65") >= 300) return 429;
    const me = token && this.who(token), n = me ? (await this.read(token, 'share/' + me, 'name').catch(() => null))?.name || '' : '', x = JSON.stringify(f), i = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
    /* A second try from the same person, or the same figures again, replaces the first. */
    sql.exec("DELETE FROM seen WHERE g = ? AND (f = ? OR (n = ? AND n <> ''))", g, x, n);
    sql.exec('INSERT INTO hits VALUES (?, ?)', who, now); sql.exec('INSERT INTO seen VALUES (?, ?, ?, ?, ?)', i, now, g, x, n); sql.exec('DELETE FROM seen WHERE i NOT IN (SELECT i FROM seen ORDER BY t DESC LIMIT 1000)');
    return 200;
  }
  facts() { const o = Object.create(null); for (const r of this.ctx.storage.sql.exec('SELECT g, k, v, t FROM facts').toArray()) (o[r.g] ||= {})[r.k] = [r.v, r.t]; return JSON.stringify(o); }
  counts() { const sql = this.ctx.storage.sql; return { wait: sql.exec('SELECT * FROM seen ORDER BY t DESC LIMIT 200').toArray().map(r => ({ ...r, f: JSON.parse(r.f) })), live: sql.exec('SELECT * FROM facts ORDER BY t DESC LIMIT 300').toArray() }; }
  settle({ i, ok, g, k }) {
    const sql = this.ctx.storage.sql; if (g) { sql.exec('DELETE FROM facts WHERE g = ? AND k = ?', g, k); return 200; }
    const r = sql.exec('SELECT * FROM seen WHERE i = ?', i).toArray()[0]; if (!r) return 404;
    const f = JSON.parse(r.f); for (const k of ok) if (Object.hasOwn(f, k)) sql.exec('INSERT OR REPLACE INTO facts VALUES (?, ?, ?, ?, ?)', r.g, k, f[k], r.t, r.n);
    sql.exec('DELETE FROM seen WHERE i = ?', i); return 200;
  }
  notes(ids) { const sql = this.ctx.storage.sql; return ids ? ids.flatMap(i => sql.exec('SELECT i, s, r FROM notes WHERE i = ?', i).toArray()) : sql.exec('SELECT * FROM notes ORDER BY t DESC LIMIT 500').toArray(); }
  mark({ i, s, r }) { const sql = this.ctx.storage.sql; if (s === 'del') sql.exec('DELETE FROM notes WHERE i = ?', i); else sql.exec('UPDATE notes SET s = ?, r = ? WHERE i = ?', s, r, i); }
  async wake() { const t = this.ctx.storage.sql.exec('SELECT MIN(t) AS t FROM later').one().t; if (t) await this.ctx.storage.setAlarm(Math.max(t, Date.now() + 500)); else await this.ctx.storage.deleteAlarm(); }
  async alarm() {
    const sql = this.ctx.storage.sql, now = Date.now(), due = sql.exec('SELECT later.uid, i, later.t, body, subs FROM later LEFT JOIN people ON people.uid = later.uid WHERE later.t <= ? ORDER BY later.t LIMIT 10', now).toArray();
    for (const r of due) sql.exec('DELETE FROM later WHERE uid = ? AND i = ?', r.uid, r.i);
    await Promise.all(due.map(r => { const { sub, ...b } = JSON.parse(r.body); return sub ? now - r.t < 6e4 && this.all([sub], JSON.stringify(b), 60) : r.subs && now - r.t < 36e5 && this.all(JSON.parse(r.subs), r.body, 3600); }));
    await this.wake();
  }
  async post(s, body, ttl) {
    const u = new URL(s.e); if (!(u.protocol === 'https:' && HOSTS.test(u.hostname) && !u.port) && !(this.env.TEST_PUSH && u.origin === this.env.TEST_PUSH)) return false;
    const head = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1e3) + 12 * 3600, sub: 'https://github.com/JayChenYJ/rack-atlas' })));
    const jwt = head + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, this.priv, te.encode(head)));
    const r = await fetch(u, { method: 'POST', redirect: 'manual', body: await seal(s, body), headers: { Authorization: `vapid t=${jwt}, k=${this.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: String(ttl), Urgency: 'high' } });
    return r.ok;
  }
}

const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
/* The figures people can send about an outlet, and what's believable for each. */
const FIG = { sqft: [300, 60000], racks: [1, 60], platforms: [1, 40], db: [10, 150] };
const figures = f => f && typeof f === 'object' && !Array.isArray(f) && Object.keys(f).length > 0 && Object.entries(f).every(([k, v]) => Object.hasOwn(FIG, k) && typeof v === 'number' && v >= FIG[k][0] && v <= FIG[k][1] && (k === 'db' ? v * 2 % 1 === 0 : Number.isInteger(v)));
const NOTE = /^[0-9a-f]{24}$/, words = (v, n) => typeof v === 'string' && v.length <= n;
const valid = m => m && UID.test(m.to) && KINDS.includes(m.k) && (m.k === 'test' || DAY.test(m.d) && Math.abs(Date.now() - Date.parse(m.d)) < 9 * 864e5) && (!['plan', 'in', 'off'].includes(m.k) ? m.i === undefined : PID.test(m.i) && GYM.test(m.g) && soon(m.at));
const soon = t => Number.isInteger(t) && t > Date.now() - 864e5 && t < Date.now() + 16 * 864e5, upTo = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const fine = r => r && /^[A-Za-z0-9|]{1,170}$/.test(r.i) && soon(r.t) && (r.k === 'remind' ? GYM.test(r.g) && soon(r.at) : r.k === 'streak' && upTo(r.need, 1, 7) && upTo(r.run, 0, 999));
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }, say = (s, b) => new Response(b ?? null, { status: s, headers: cors }), at = new URL(req.url).pathname;
    if (req.method === 'OPTIONS') return say(204);
    const post = env.POST.get(env.POST.idFromName('one'));
    if (req.method === 'GET' && at === '/key') return say(200, await post.key());
    if (req.method === 'GET' && at === '/facts') { cors['Content-Type'] = 'application/json'; cors['Cache-Control'] = 'public, max-age=300'; return say(200, await post.facts()); }
    if (['/feedback', '/feedback/mark', '/facts', '/facts/all', '/facts/mark'].includes(at)) {
      const key = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), list = l => { cors['Content-Type'] = 'application/json'; cors['Cache-Control'] = 'no-store'; return say(200, JSON.stringify(l)); }, owner = async () => key.length >= 32 && key.length < 100 && await sha(key) === env.INBOX;
      if (req.method === 'GET' && at === '/facts/all') return await owner() ? list(await post.counts()) : say(401);
      if (req.method === 'GET' && at === '/feedback') { const ids = new URL(req.url).searchParams.get('ids'); if (ids !== null) return list(await post.notes(ids.split(',').filter(i => NOTE.test(i)).slice(0, 30))); return await owner() ? list(await post.notes()) : say(401); }
      if (req.method !== 'POST') return say(404);
      const body = await req.text(); let m; try { m = body.length < 20000 && JSON.parse(body); } catch {} if (!m) return say(400);
      if (at === '/facts/mark') { if (!await owner()) return say(401); const off = GYM.test(m.g || '') && Object.hasOwn(FIG, m.k); if (!off && !(NOTE.test(m.i) && Array.isArray(m.ok) && m.ok.length < 5)) return say(400); return say(await post.settle(off ? { g: m.g, k: m.k } : { i: m.i, ok: m.ok })); }
      if (at === '/facts') { if (req.headers.get('Origin') !== env.ORIGIN || !GYM.test(m.g || '') || !figures(m.f) || key.length > 5000) return say(400); try { return say(await post.count(key, m.g, m.f, req.headers.get('CF-Connecting-IP') || '')); } catch { return say(502); } }
      if (at !== '/feedback' && at !== '/feedback/mark') return say(404);
      if (at === '/feedback/mark') { if (!await owner()) return say(401); if (!NOTE.test(m.i) || !['', 'plan', 'done', 'no', 'del'].includes(m.s) || !words(m.r, 500)) return say(400); await post.mark(m); return say(200); }
      if (req.headers.get('Origin') !== env.ORIGIN || !['idea', 'bug', 'other'].includes(m.k) || !words(m.x, 2000) || !m.x.trim() || !words(m.v, 20) || !words(m.d, 60) || key.length > 5000) return say(400);
      try { const o = await post.note(key, { k: m.k, x: m.x.trim(), v: m.v, d: m.d }, req.headers.get('CF-Connecting-IP') || ''); return say(o.s, o.b); } catch { return say(502); }
    }
    if (req.method === 'GET') return say(200, 'Rack Atlas notifications are running.');
    if (req.method !== 'POST' || !['/send', '/plan', '/rest'].includes(at)) return say(404);
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), text = await req.text(); let m; try { m = text.length < 8000 && JSON.parse(text); } catch {}
    if (!token || token.length > 5000) return say(400);
    if (at === '/plan') { if (!Array.isArray(m?.list) || m.list.length > 20 || !m.list.every(fine)) return say(400); try { return say(await post.plan(token, m.list, m.gone === true)); } catch { return say(502); } }
    if (at === '/rest') { if (!(m?.at === 0 || Number.isInteger(m?.at) && m.at > Date.now() && m.at < Date.now() + 9e5 && typeof m.e === 'string' && m.e.length < 2000)) return say(400); try { return say(await post.rest(token, m)); } catch { return say(502); } }
    if (!valid(m)) return say(400);
    try { return say(await post.send(token, m)); } catch { return say(502); }
  }
};

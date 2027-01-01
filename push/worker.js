/* Phone notifications between friends.
   It holds no lifts and no Firebase key. Each request carries the sender's own sign-in, and this reads the friend's
   share page with it, so firestore.rules decides: if you aren't friends, the read is refused and nothing is sent.
   The signing key is made here on first use and never leaves Cloudflare. */
import { DurableObject } from 'cloudflare:workers';

const KINDS = ['cheer', 'nudge', 'with', 'checkin', 'test'], UID = /^[A-Za-z0-9]{6,128}$/, DAY = /^\d{4}-\d\d-\d\d$/;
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
  async read(token, uid, field) {
    const r = await fetch(`${this.env.FIRESTORE || 'https://firestore.googleapis.com'}/v1/projects/${this.env.PROJECT}/databases/(default)/documents/share/${uid}?mask.fieldPaths=${field}`, { headers: { Authorization: 'Bearer ' + token } });
    return r.ok ? plain({ mapValue: await r.json() }) : null;
  }
  async send(token, { to, k, d, g }) {
    let me; try { me = JSON.parse(new TextDecoder().decode(un64(token.split('.')[1]))).sub; } catch {} if (!UID.test(me || '')) return 401;
    if (k === 'test' ? to !== me : to === me) return 400;
    /* Firestore checks the sign-in is real before answering, so after this the sender is who the token says. */
    const from = await this.read(token, me, 'name'); if (!from?.name) return 401;
    const extra = (await this.read(token, to, 'days.extra'))?.days?.extra; if (!extra) return 403;
    if (!Array.isArray(extra.push) || (Array.isArray(extra.mute) && extra.mute.includes(k))) return 204;
    if (!this.once([me, to, k, k === 'test' ? Math.floor(Date.now() / 2e4) : d].join('|'))) return 204;
    const body = JSON.stringify({ k, n: from.name, ...(k === 'checkin' && /^[a-z0-9-]{1,40}$/.test(g || '') ? { g } : {}) });
    const got = await Promise.all(extra.push.slice(0, 4).map(s => this.post(s, body, k).catch(() => false)));
    return got.some(Boolean) ? 200 : 204;
  }
  async post(s, body, k) {
    const u = new URL(s.e); if (!(u.protocol === 'https:' && HOSTS.test(u.hostname) && !u.port) && !(this.env.TEST_PUSH && u.origin === this.env.TEST_PUSH)) return false;
    const head = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1e3) + 12 * 3600, sub: 'https://github.com/JayChenYJ/rack-atlas' })));
    const jwt = head + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, this.priv, te.encode(head)));
    const r = await fetch(u, { method: 'POST', redirect: 'manual', body: await seal(s, body), headers: { Authorization: `vapid t=${jwt}, k=${this.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: k === 'checkin' ? '7200' : '86400', Urgency: 'high' } });
    return r.ok;
  }
}

const valid = m => m && UID.test(m.to) && KINDS.includes(m.k) && (m.k === 'test' || DAY.test(m.d) && Math.abs(Date.now() - Date.parse(m.d)) < 9 * 864e5);
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }, say = (s, b) => new Response(b ?? null, { status: s, headers: cors }), at = new URL(req.url).pathname;
    if (req.method === 'OPTIONS') return say(204);
    const post = env.POST.get(env.POST.idFromName('one'));
    if (req.method === 'GET' && at === '/key') return say(200, await post.key());
    if (req.method === 'GET') return say(200, 'Rack Atlas notifications are running.');
    if (req.method !== 'POST' || at !== '/send') return say(404);
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''), text = await req.text(); let m; try { m = text.length < 1000 && JSON.parse(text); } catch {}
    if (!token || token.length > 5000 || !valid(m)) return say(400);
    try { return say(await post.send(token, m)); } catch { return say(502); }
  }
};

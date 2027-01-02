{
/* ---------- basics ---------- */
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const VER = document.documentElement.dataset.version ? '?v=' + document.documentElement.dataset.version : '';
const pad = n => String(n).padStart(2, '0');
const dayOf = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const niceDay = s => parseDay(s).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' });
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const LB = 2.2046226;

/* id: [name, muscle, equipment, rep low, rep high, kg to add] */
const BASE = {
  bench: ['Bench press', 'Chest', 'barbell', 5, 8, 2.5], incline: ['Incline bench press', 'Chest', 'barbell', 6, 10, 2.5],
  dbbench: ['Dumbbell bench press', 'Chest', 'dumbbell', 8, 12, 2], chestpress: ['Chest press machine', 'Chest', 'machine', 8, 12, 5], fly: ['Cable fly', 'Chest', 'cable', 10, 15, 2.5], pecdeck: ['Pec deck', 'Chest', 'machine', 10, 15, 5], pushup: ['Push-up', 'Chest', 'body', 8, 20, 2.5],
  squat: ['Back squat', 'Legs', 'barbell', 5, 8, 2.5], front: ['Front squat', 'Legs', 'barbell', 5, 8, 2.5], legpress: ['Leg press', 'Legs', 'machine', 8, 12, 10], hack: ['Hack squat', 'Legs', 'machine', 8, 12, 5],
  rdl: ['Romanian deadlift', 'Legs', 'barbell', 6, 10, 5], legext: ['Leg extension', 'Legs', 'machine', 10, 15, 5], legcurl: ['Leg curl', 'Legs', 'machine', 10, 15, 5], hip: ['Hip thrust', 'Legs', 'barbell', 8, 12, 5], calf: ['Calf raise', 'Legs', 'machine', 10, 15, 5],
  pendulum: ['Pendulum squat', 'Legs', 'machine', 8, 12, 5], beltsquat: ['Belt squat', 'Legs', 'machine', 8, 12, 5], smithsquat: ['Smith machine squat', 'Legs', 'machine', 8, 12, 5], split: ['Bulgarian split squat', 'Legs', 'dumbbell', 8, 12, 2], lunge: ['Walking lunge', 'Legs', 'dumbbell', 8, 12, 2], glutedrive: ['Hip thrust machine', 'Legs', 'machine', 8, 12, 5], abduct: ['Hip abduction', 'Legs', 'machine', 12, 20, 5],
  deadlift: ['Deadlift', 'Back', 'barbell', 3, 6, 5], row: ['Barbell row', 'Back', 'barbell', 6, 10, 2.5], pulldown: ['Lat pulldown', 'Back', 'cable', 8, 12, 5], cablerow: ['Seated cable row', 'Back', 'cable', 8, 12, 5], pullup: ['Pull-up', 'Back', 'body', 5, 10, 2.5], dbrow: ['Dumbbell row', 'Back', 'dumbbell', 8, 12, 2], tbar: ['T-bar row', 'Back', 'machine', 8, 12, 5], machrow: ['Chest-supported row machine', 'Back', 'machine', 8, 12, 5], backext: ['Back extension', 'Back', 'body', 10, 15, 2.5],
  ohp: ['Overhead press', 'Shoulders', 'barbell', 5, 8, 2.5], dbpress: ['Dumbbell shoulder press', 'Shoulders', 'dumbbell', 8, 12, 2], lateral: ['Lateral raise', 'Shoulders', 'dumbbell', 12, 20, 1], facepull: ['Face pull', 'Shoulders', 'cable', 12, 20, 2.5], machpress: ['Shoulder press machine', 'Shoulders', 'machine', 8, 12, 5], reardelt: ['Rear delt fly', 'Shoulders', 'machine', 12, 20, 2.5],
  curl: ['Barbell curl', 'Arms', 'barbell', 8, 12, 2.5], dbcurl: ['Dumbbell curl', 'Arms', 'dumbbell', 8, 12, 1], pushdown: ['Triceps pushdown', 'Arms', 'cable', 10, 15, 2.5], hammer: ['Hammer curl', 'Arms', 'dumbbell', 8, 12, 1], preacher: ['Preacher curl', 'Arms', 'machine', 8, 12, 2.5], overtri: ['Overhead triceps extension', 'Arms', 'cable', 10, 15, 2.5], dip: ['Dip', 'Arms', 'body', 6, 12, 2.5], crunch: ['Cable crunch', 'Core', 'cable', 10, 15, 5], legraise: ['Hanging leg raise', 'Core', 'body', 8, 15, 2.5],
  incdb: ['Incline dumbbell press', 'Chest', 'dumbbell', 8, 12, 2], incmach: ['Incline chest press machine', 'Chest', 'machine', 8, 12, 5], smithbench: ['Smith machine bench press', 'Chest', 'machine', 8, 12, 5], decline: ['Decline bench press', 'Chest', 'barbell', 6, 10, 2.5], dbfly: ['Dumbbell fly', 'Chest', 'dumbbell', 10, 15, 2],
  chinup: ['Chin-up', 'Back', 'body', 5, 10, 2.5], closepull: ['Close-grip lat pulldown', 'Back', 'cable', 8, 12, 5], straightarm: ['Straight-arm pulldown', 'Back', 'cable', 10, 15, 2.5], onecable: ['Single-arm cable row', 'Back', 'cable', 8, 12, 2.5], pullover: ['Pullover machine', 'Back', 'machine', 8, 12, 5], rackpull: ['Rack pull', 'Back', 'barbell', 3, 6, 5], sumo: ['Sumo deadlift', 'Back', 'barbell', 3, 6, 5], shrug: ['Dumbbell shrug', 'Back', 'dumbbell', 10, 15, 2],
  goblet: ['Goblet squat', 'Legs', 'dumbbell', 8, 12, 2], dbrdl: ['Dumbbell Romanian deadlift', 'Legs', 'dumbbell', 8, 12, 2], stepup: ['Step-up', 'Legs', 'dumbbell', 8, 12, 2], smithlunge: ['Smith machine split squat', 'Legs', 'machine', 8, 12, 5], seatcurl: ['Seated leg curl', 'Legs', 'machine', 10, 15, 5], lyingcurl: ['Lying leg curl', 'Legs', 'machine', 10, 15, 5], seatcalf: ['Seated calf raise', 'Legs', 'machine', 10, 15, 5], adduct: ['Hip adduction', 'Legs', 'machine', 12, 20, 5], kickmach: ['Glute kickback machine', 'Legs', 'machine', 10, 15, 5], cablekick: ['Cable glute kickback', 'Legs', 'cable', 10, 15, 2.5],
  arnold: ['Arnold press', 'Shoulders', 'dumbbell', 8, 12, 2], smithohp: ['Smith machine shoulder press', 'Shoulders', 'machine', 8, 12, 5], cablelat: ['Cable lateral raise', 'Shoulders', 'cable', 12, 20, 1.25], machlat: ['Lateral raise machine', 'Shoulders', 'machine', 12, 20, 2.5], frontraise: ['Front raise', 'Shoulders', 'dumbbell', 10, 15, 1], dbrear: ['Dumbbell rear delt fly', 'Shoulders', 'dumbbell', 12, 20, 1], upright: ['Upright row', 'Shoulders', 'cable', 10, 15, 2.5],
  ezcurl: ['EZ-bar curl', 'Arms', 'barbell', 8, 12, 2.5, 10], cablecurl: ['Cable curl', 'Arms', 'cable', 10, 15, 2.5], inccurl: ['Incline dumbbell curl', 'Arms', 'dumbbell', 8, 12, 1], conc: ['Concentration curl', 'Arms', 'dumbbell', 8, 12, 1], machcurl: ['Biceps curl machine', 'Arms', 'machine', 8, 12, 2.5], closebench: ['Close-grip bench press', 'Arms', 'barbell', 6, 10, 2.5], skull: ['Skull crusher', 'Arms', 'barbell', 8, 12, 2.5, 10], dbtri: ['Dumbbell triceps extension', 'Arms', 'dumbbell', 8, 12, 1], machtri: ['Triceps extension machine', 'Arms', 'machine', 10, 15, 2.5], machdip: ['Seated dip machine', 'Arms', 'machine', 8, 12, 5],
  crunchmach: ['Ab crunch machine', 'Core', 'machine', 10, 15, 5], torso: ['Torso rotation machine', 'Core', 'machine', 10, 15, 5], woodchop: ['Cable woodchop', 'Core', 'cable', 10, 15, 2.5], situp: ['Decline sit-up', 'Core', 'body', 10, 20, 2.5], kneeraise: ['Captain’s chair knee raise', 'Core', 'body', 10, 20, 2.5], abwheel: ['Ab wheel rollout', 'Core', 'body', 8, 15, 2.5]
};
/* Timed ones. A hold is logged in seconds, set by set; cardio as one stretch of time, with distance and incline or level if you like. */
for (const [k, n, m, t = 'hold'] of [['plank', 'Plank', 'Core'], ['sideplank', 'Side plank', 'Core'], ['hollow', 'Hollow hold', 'Core'], ['lsit', 'L-sit', 'Core'], ['carry', 'Farmer’s carry', 'Core'], ['superman', 'Superman hold', 'Back'], ['deadhang', 'Dead hang', 'Back'], ['wallsit', 'Wall sit', 'Legs'],
  ['incwalk', 'Incline walk (treadmill)', 'Cardio', 'cardio'], ['treadrun', 'Treadmill run', 'Cardio', 'cardio'], ['bike', 'Stationary bike', 'Cardio', 'cardio'], ['airbike', 'Air bike', 'Cardio', 'cardio'], ['elliptical', 'Elliptical', 'Cardio', 'cardio'], ['stairs', 'Stair climber', 'Cardio', 'cardio'], ['rower', 'Rowing machine', 'Cardio', 'cardio'], ['skierg', 'Ski erg', 'Cardio', 'cardio'], ['ropejump', 'Jump rope', 'Cardio', 'cardio'], ['battle', 'Battle ropes', 'Cardio', 'cardio'], ['hiit', 'HIIT or circuit', 'Cardio', 'cardio'], ['outrun', 'Outdoor run', 'Cardio', 'cardio']]) BASE[k] = [n, m, t, 1, 1, 2.5];
const INCLINE = ['incwalk', 'treadrun'], NOLEVEL = ['ropejump', 'battle', 'hiit', 'outrun'];
const MUSCLES = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'], GROUPS = [...MUSCLES, 'Cardio'];

/* ---------- saved data ---------- */
/* docs.profile = {unit,home,fav{},visits{'gym|day':ms},gyms{id:{}},goals{},rules{},custom{},caps{'gym|exercise':kg, the heaviest that machine goes}}
   docs['m-YYYY-MM'] = {sets:{id:{t,d,g,x,w(kg),r,e,n,p}|null}} ; null marks a deleted set, p is shared by the sets of one superset
   routines{id:{n,x[],l[]}} ; l[i]=1 joins exercise i to the one before it as a superset */
let docs = {}, real = {}, col = null, mode = 'wait', ready = false, demo = false, busy = false, stuck = false;
let pend = LS.get('aft-pending') || [];
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(o[k] && typeof o[k] === 'object' ? o[k] : {}, b[k]) : b[k]; return o; };
const overlay = () => { docs = { ...real }; for (const p of pend) docs[p.id] = merge(docs[p.id] || {}, p.data); refresh(); };
const put = (id, data) => {
  if (demo) { docs = { ...docs, [id]: merge(docs[id] || {}, data) }; refresh(); return; }
  pend.push({ id, data }); LS.set('aft-pending', pend); overlay(); flush(); showStatus();
};
/* Where lifts live. 'db': an account, either Claude's own store or the standalone site's sign-in (window.rackCloud).
   'local': this browser only, for example people who open the claude.ai link from outside, who may not write to its store.
   gen changes whenever that place changes, so a slow write that finishes late can't touch the new queue. */
let moving = false, gen = 0, user = null;
const cloud = window.rackCloud || null;
/* Signed in last time, and not confirmed yet. Until it is, pages say they're loading rather than act as if you were new. */
let waiting = !!cloud?.been; $('navf').hidden = !cloud?.on; $('fbk').hidden = !cloud?.push;
const unsaved = () => LS.get('aft-unsaved') || 0;
const goLocal = () => { gen++; mode = 'local'; real = LS.get('aft-local') || {}; ready = true; stuck = false; busy = false; showStatus(); overlay(); flush(); };
const flush = async () => {
  if (busy || demo || !pend.length || !ready) return;
  busy = true; const my = gen;
  while (pend.length) {
    const p = pend[0];
    if (mode === 'local') {
      /* Read it back first: the app may be open in another tab that has saved since. */
      const held = LS.get('aft-local'), base = held && Object.keys(held).length ? held : real; real = { ...base, [p.id]: merge(base[p.id] || {}, p.data) };
      if (!LS.set('aft-local', real)) { stuck = 'full'; busy = false; showStatus(); return; }
      LS.set('aft-unsaved', unsaved() + 1); navigator.storage?.persist?.().catch?.(() => {}); }
    else {
      let ok = false;
      for (let i = 0; i < 2 && !ok; i++) {
        try { real[p.id] ? await col.doc(p.id).update(p.data) : await col.doc(p.id).set(p.data); ok = true; }
        catch (e) { if (my !== gen) return; if (e?.code === 'invalid_argument' && !Object.keys(real).length) { goLocal(); return; } if (i || e?.code !== 'unavailable') { stuck = e?.code || 'error'; break; } await new Promise(r => setTimeout(r, 800 + Math.random() * 600)); }
        if (my !== gen) return;
      }
      if (!ok) { busy = false; showStatus(); return; }
      real = { ...real, [p.id]: merge(real[p.id] || {}, p.data) };
    }
    pend.shift(); LS.set('aft-pending', pend); stuck = false;
  }
  busy = false; if (moving && mode === 'db') { moving = false; LS.set('aft-local', {}); LS.set('aft-unsaved', 0); toast('Your earlier lifts are now in your account.'); } showStatus(); overlay(); shareSoon();
};
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const showStatus = () => {
  const s = $('status'); let t = '', b = '';
  if (demo) { t = 'Sample lifts, made up so you can look around. Nothing here is saved.'; b = '<button data-act="demo-off">Leave the sample</button>'; }
  else if (mode !== 'local' && pend.length && navigator.onLine === false) t = `You’re offline. ${plural(pend.length, 'change')} kept on this device, and sent when you’re back online.`;
  else if (stuck === 'full') { t = 'This browser isn’t letting the app save, so new sets will be lost when you close it. Private browsing or full storage can cause this.'; b = '<button data-act="safe">Back up now</button>'; }
  else if (stuck === 'late') t = 'Your saved lifts can’t be reached yet. Anything you log is kept on this device and sent once they can.';
  else if (stuck) { t = pend.length ? plural(pend.length, 'change') + ' not saved to your account yet, only on this device.' : 'The connection to your account was lost.'; b = '<button data-act="retry">Try again</button>'; }
  else if (mode === 'local' && unsaved() && view !== 'log' && !(view === 'progress' && tab === 'set')) { t = 'Your lifts are only in this browser, so clearing it would lose them.'; b = `<button data-act="safe">${cloud?.on ? 'Sign in to keep them' : 'Back them up'}</button>`; }
  else if (F.on && !F.me && view !== 'log' && view !== 'friends') { t = 'Pick a username so friends can find you.'; b = '<button data-act="gofriends">Pick one</button>'; }
  s.innerHTML = esc(t) + b; s.hidden = !t;
};
const attach = (c, late) => {
  const my = ++gen; mode = 'db'; col = c; ready = false; busy = false; stuck = false;
  return c.onSnapshot(snap => {
    if (my !== gen) return;
    const next = {}; snap.docs.forEach(d => { next[d.id] = d.data(); });
    if (snap.metadata.fromCache && ready) return;
    real = next;
    if (!snap.metadata.fromCache && !ready) { ready = true; clearTimeout(late); if (stuck === 'late') stuck = false;
      /* Lifts logged here before the account could be reached move into it once. */
      const old = LS.get('aft-local') || {}; if (Object.keys(old).length) { pend = [...Object.keys(old).map(id => ({ id, data: old[id] })), ...pend]; moving = true; }
      flush(); }
    if (!demo) overlay(); showStatus(); shareSoon();
  }, e => { if (my !== gen) return; clearTimeout(late); if (e?.code === 'invalid_argument') { goLocal(); return; } stuck = ready ? e?.code || 'error' : 'late'; showStatus(); });
};
const lateTimer = () => setTimeout(() => { if (!ready) { stuck = 'late'; showStatus(); } }, 10000);
const connect = async () => {
  /* Show what this browser already holds at once: hearing about an account can take a minute. */
  real = LS.get('aft-local') || {}; if (pend.length || Object.keys(real).length) overlay();
  if (cloud) {
    let off = null;
    cloud.onUser(u => { off?.(); off = null; waiting = false; meet(u); const was = user; user = u; if (!u && cloud.been) setTimeout(() => { if (!user && !window.rackBusy()) location.reload(); }, 2500); if (was && !u) { pend = []; LS.set('aft-pending', pend); LS.set('aft-local', {}); LS.set('aft-unsaved', 0); }
      if (u) off = attach(cloud.col(u.uid), lateTimer()); else goLocal(); if (!demo) refresh(); });
    return;
  }
  let db = null, uid = null, may = null; const late = lateTimer();
  try { if (window.claude?.use) { [db, uid] = await Promise.all([window.claude.use('db'), window.claude.use('user').then(async u => { if (!u) return null; try { may = await u.can?.('data.write'); } catch {} return u.id(); })]); } } catch {}
  if (!db || !uid || may === false) { clearTimeout(late); goLocal(); return; }
  attach(db.collection('data/users/' + uid), late);
};

/* ---------- backup and restore ---------- */
const packed = async () => {
  const j = JSON.stringify({ app: 'rack-atlas', v: 1, at: new Date().toISOString(), docs });
  if (!self.CompressionStream) return j;
  const b = new Uint8Array(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192));
  return 'RACK1.' + btoa(t) + '.END';
};
const unpack = async txt => {
  const t = txt.replace(/\s+/g, ''), m = t.match(/RACK1\.([A-Za-z0-9+/=]+)\.END/);
  if (!m && t.includes('RACK1.')) throw 'This backup is cut off. Copy all of it, from RACK1 to END.';
  let o; try { o = JSON.parse(m ? await new Response(new Blob([Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : txt.slice(txt.indexOf('{'))); } catch { throw 'That isn’t a Rack Atlas backup.'; }
  if (o?.app !== 'rack-atlas' || !o.docs || typeof o.docs !== 'object') throw 'That isn’t a Rack Atlas backup.';
  return o;
};
const isObj = v => v && typeof v === 'object' && !Array.isArray(v), str = (v, n) => String(v ?? '').slice(0, n);
/* Keep only the shapes this app writes, so a damaged or edited backup can't break the page. */
const cleaned = d => {
  const out = {};
  for (const k in d) {
    if (/^m-\d{4}-\d\d$/.test(k) && isObj(d[k]?.sets)) { const q = {}; for (const id in d[k].sets) { const s = d[k].sets[id]; if (/^[\w-]{1,80}$/.test(id) && isObj(s) && /^\d{4}-\d\d-\d\d$/.test(s.d) && isFinite(s.w) && s.w >= 0 && s.r >= 1) q[id] = { t: +s.t || 0, d: s.d, g: str(s.g, 40), x: str(s.x, 60), w: +s.w, r: Math.round(+s.r), e: /^(W|[6-9]|10)$/.test(s.e) ? String(s.e) : '', n: str(s.n, 120), ...(typeof s.p === 'string' && /^[\w-]{1,40}$/.test(s.p) ? { p: s.p } : {}), ...(+s.s > 0 && s.s < 9e4 ? { s: Math.round(s.s) } : {}), ...Object.fromEntries(['km', 'inc', 'lv'].filter(i => +s[i] > 0 && s[i] < 1000).map(i => [i, +s[i]])) }; } if (Object.keys(q).length) out[k] = { sets: q }; }
    if (k === 'profile' && isObj(d[k])) {
      const p = d[k], o = out.profile = {}, map = (key, f) => { if (!isObj(p[key])) return; const q = {}; for (const i in p[key]) { const v = f(p[key][i]); if (v !== undefined) q[i] = v; } if (Object.keys(q).length) o[key] = q; }, n = v => isFinite(v) && v !== null ? +v : undefined;
      if (p.unit === 'lb' || p.unit === 'kg') o.unit = p.unit; if (typeof p.home === 'string') o.home = str(p.home, 40);
      for (const key of ['fav', 'visits', 'goals', 'bw']) map(key, n); map('caps', n); map('hide', v => v ? true : undefined); map('with', v => typeof v === 'boolean' ? v : undefined); map('plans', v => isObj(v) && n(v.at) ? { g: str(v.g, 40), at: +v.at, w: str(v.w, 40), ...(v.p ? { p: 1 } : {}) } : undefined); map('going', v => isObj(v) && n(v.at) ? { g: str(v.g, 40), at: +v.at, ...(v.p ? { p: 1 } : {}) } : v === 0 ? 0 : undefined); map('mute', v => v ? true : undefined); map('cheer', n); map('done', n); map('nudge', v => DAY.test(v) ? v : undefined); if (Number.isInteger(p.aim) && p.aim >= 0 && p.aim <= 7) o.aim = p.aim; map('rests', n); map('iv', v => Array.isArray(v) && v.length === 3 && v.every(i => Number.isInteger(i) && i >= 0 && i <= 7200) ? v : undefined); map('setup', v => str(v, 80));
      map('rules', v => { if (!isObj(v)) return; const q = {}; for (const i of ['lo', 'hi', 'inc', 'bar']) if (+v[i] > 0) q[i] = +v[i]; return q; });
      map('gyms', v => { if (!isObj(v)) return; const q = {}; for (const i of ['sqft', 'racks', 'platforms', 'db']) if (n(v[i]) !== undefined) q[i] = +v[i]; for (const i of ['rating', 'crowd', 'note']) if (v[i]) q[i] = str(v[i], 300); return q; });
      map('custom', v => Array.isArray(v) && typeof v[0] === 'string' && GROUPS.includes(v[1]) ? [str(v[0], 40), v[1], str(v[2], 12), +v[3] || 8, +v[4] || 12, +v[5] || 2.5] : undefined);
      map('routines', v => isObj(v) && Array.isArray(v.x) ? { n: str(v.n, 30), x: v.x.map(x => str(x, 60)).slice(0, 40), ...(Array.isArray(v.l) ? { l: v.l.map(i => i ? 1 : 0).slice(0, 40) } : {}) } : undefined);
    }
  }
  return out;
};
/* What the backup has and this account lacks. What is already here always wins. */
const gap = (cur, bak) => { const o = {}; for (const k in bak) { const c = cur?.[k]; if (c == null) o[k] = bak[k]; else if (isObj(c) && isObj(bak[k])) { const q = gap(c, bak[k]); if (q) o[k] = q; } } return Object.keys(o).length ? o : null; };
const restore = async txt => {
  if (demo) { toast('Leave the sample first.'); return; }
  if (!ready) { toast('Wait until your saved lifts have loaded.'); return; }
  let o; try { o = cleaned((await unpack(txt)).docs); } catch (e) { toast(typeof e === 'string' ? e : 'That backup couldn’t be read.'); return; }
  let n = 0, any = false; for (const k in o) { const q = gap(docs[k], o[k]); if (!q) continue; any = true; n += Object.keys(q.sets || {}).length; put(k, q); }
  toast(!any ? 'Everything in that backup is already here.' : n ? `${plural(n, 'set')} restored` : 'Notes and settings restored'); document.activeElement?.blur(); px = null; progress();
};
/* Google refuses to sign people in inside other apps' built-in browsers. */
const INAPP = /FBAN|FBAV|Instagram|Line\/|MicroMessenger|TikTok|; wv\)/i.test(navigator.userAgent);
const authForm = fresh => { const g = cloud.google && !INAPP ? `<button class="${fresh ? 'go wide' : 'ghost'}" type="button" data-act="google">Continue with Google</button>` : '', b = (k, t, main) => `<button class="${main ? fresh && g ? '' : 'go' : 'ghost'}" name="${k}" value="${k}">${t}</button>`;
  return `<form id="auth" class="form">${fresh && g ? g + '<p class="quiet or">or use your email</p>' : ''}<label>Email<input id="a-mail" type="email" autocomplete="username" required></label><label>Password<input id="a-pass" type="password" autocomplete="${fresh ? 'new' : 'current'}-password" minlength="8" required></label><p id="a-err" role="alert"></p><div class="btns">${fresh ? b('up', 'Create account', 1) + b('in', 'I have an account') : b('in', 'Sign in', 1) + b('up', 'Create account')}</div><div class="btns">${fresh ? '' : g}<button class="ghost" type="button" data-act="forgot">Forgot password</button></div>${INAPP && cloud.google ? '<p class="quiet">To use Google, open this page in Safari or Chrome.</p>' : ''}</form>`; };
/* How to keep the app one tap away. Hidden once it is opened from there, and inside Claude. */
let installer = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (view === 'progress') refresh(); });
const ADDHOME = () => !cloud?.on || matchMedia('(display-mode: standalone)').matches || navigator.standalone ? '' : `<details id="addhome"><summary>Put Rack Atlas on your Home Screen</summary>${installer ? '<p class="quiet">It opens full screen like any other app, and always uses the latest version.</p><button class="ghost" data-act="install">Add it now</button>' : /iPhone|iPad/.test(navigator.userAgent) ? '<p class="quiet">In Safari, tap Share, then Add to Home Screen. Sign in once more the first time you open it from there.</p>' : '<p class="quiet">On iPhone: in Safari, tap Share, then Add to Home Screen, and sign in once more when you first open it. On Android: in Chrome, tap the menu, then Add to Home screen.</p>'}</details>`;
/* Copies of your lifts, in and out. */
const DATA = () => `<section class="save" id="data"><h2>Backup and import</h2>${`<div class="btns"><button class="${mode === 'local' && !cloud?.on ? 'go' : 'ghost'}" data-act="backup">${cloud ? 'Download a backup' : 'Copy a backup'}</button><button class="ghost" data-act="csv">Copy sets for a spreadsheet</button></div>
    <div id="b-box" hidden><p class="quiet" style="margin-top:14px">Paste this somewhere you’ll keep, like your notes app or a message to yourself.</p><textarea id="b-out" readonly aria-label="Your backup"></textarea></div>
    <details id="res"><summary>Restore a backup</summary><p class="quiet">It adds what’s missing here and never overwrites what you already have. Sets you deleted since that backup come back.</p><textarea id="b-in" rows="4" aria-label="Paste your backup" placeholder="Paste your backup here"></textarea><div class="btns"><button data-act="restore">Restore</button><label class="filebtn">or choose the file<input id="b-file" type="file" accept=".json,.txt,application/json,text/plain"></label></div></details>`}${IMPORT()}</section>`;
const SAVE = () => {
  const n = sets.length;
  let h = 'Your lifts are saved to your account', t = 'Open Rack Atlas on any device where you’re signed in to Claude and they’ll be there. App updates never touch them.';
  if (cloud && user) { t = `Signed in as ${esc(user.email || 'you')}. Sign in on any phone or computer to see the same lifts.`; }
  else if (mode === 'local') { h = cloud?.on ? 'Keep your lifts for good' : 'Your lifts are only in this browser'; t = cloud?.on ? 'Sign in and your lifts are saved to your own account, on every device. Anything you’ve already logged here moves in with you.' : 'App updates keep them. Clearing your browser, or changing phones, would lose them, so take a backup now and then.' + (unsaved() ? ' <b>You have changes since your last backup.</b>' : n ? ' Your last backup is up to date.' : ''); }
  else if (!ready) { h = 'Looking for your saved lifts'; t = 'Anything you log now is kept on this device until they load.'; }
  const auth = !cloud?.on ? '' : user ? `<div class="btns"><button class="ghost" data-act="signout">Sign out</button></div><details id="del"><summary>Delete my account</summary><p class="quiet">This removes your sign-in, every lift saved to it, your username and your friends. It can’t be undone, so download a backup first.</p><button class="ghost" data-act="erase">Delete account and lifts</button></details>`
    : authForm();
  return `<section class="save" id="safe"><h2>${h}</h2><p>${t}</p>${auth}</section>`;
};

/* ---------- derived ---------- */
let gyms = [], byId = {}, info = {}, P = {}, sets = [], byEx = {}, visits = {}, EX = {};
const e1 = (w, r) => r === 1 ? w : w * (1 + Math.min(r, 15) / 30);
const unit = () => P.unit === 'lb' ? 'lb' : 'kg';
const show = kg => { const v = unit() === 'lb' ? kg * LB : kg; return +(Math.round(v * (unit() === 'lb' ? 2 : 4)) / (unit() === 'lb' ? 2 : 4)).toFixed(2); };
const wt = kg => show(kg) + ' ' + unit();
const isHold = x => EX[x]?.[2] === 'hold', isCardio = x => EX[x]?.[2] === 'cardio', timed = x => isHold(x) || isCardio(x), cardio = s => s.s > 0 && (s.c || isCardio(s.x));
const mmss = s => Math.floor(s / 60) + ':' + pad(s % 60), span = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, q = s % 60; return q && s < 3600 ? mmss(s) + ' min' : [h ? h + ' h' : '', m || !h ? m + ' min' : ''].filter(Boolean).join(' '); };
const kgs = l => l.reduce((n, s) => n + (s.s ? 0 : s.w * s.r), 0), aerobic = l => l.reduce((n, s) => n + (cardio(s) ? s.s : 0), 0), strength = l => l.filter(s => !cardio(s)).length;
/* "5 sets, 1,200 kg, 30 min cardio", leaving out whatever there was none of. */
const tally = (l, word = 'set') => [strength(l) || !l.length ? plural(strength(l), word) : '', kgs(l) ? Math.round(show(kgs(l))).toLocaleString() + ' ' + unit() : '', aerobic(l) ? span(aerobic(l)) + ' cardio' : ''].filter(Boolean);
const lift = s => s.s > 0 ? cardio(s) ? [span(s.s), s.km ? +s.km.toFixed(2) + ' km' : '', s.inc ? s.inc + '% incline' : '', s.lv ? 'level ' + s.lv : ''].filter(Boolean).join(', ') : mmss(s.s) + (s.w ? ' with ' + wt(s.w) : '') : (s.w ? wt(s.w) + ' × ' + s.r : s.r + (s.r === 1 ? ' rep' : ' reps'));
const rank = (a, b) => a.s > 0 || b.s > 0 ? ((a.s || 0) - (b.s || 0)) || ((a.km || 0) - (b.km || 0)) || (a.w - b.w) : (e1(a.w, a.r) - e1(b.w, b.r)) || (a.w - b.w) || (a.r - b.r);
/* Free weights and bodyweight are the same everywhere. Machines and cables aren't: stacks, pulleys and levers differ between
   outlets, so everything about them (bests, targets, charts, goals, comparing with friends) is kept per outlet. */
const spot = x => ['machine', 'cable'].includes(EX[x]?.[2]);
const setsOf = (x, g) => (byEx[x] || []).filter(s => !spot(x) || s.g === g);
/* Where a machine has been used, latest first. */
const placesOf = x => [...new Set((byEx[x] || []).map(s => s.g).reverse())];
const gymName = g => byId[g]?.name || 'Unknown outlet';
const derive = () => {
  P = docs.profile || {};
  EX = {}; for (const k in BASE) EX[k] = BASE[k]; for (const k in P.custom || {}) if (P.custom[k]) EX[k] = P.custom[k];
  sets = [];
  for (const k in docs) if (k.startsWith('m-')) for (const id in docs[k].sets || {}) { const s = docs[k].sets[id]; if (s && s.d && isFinite(s.w) && isFinite(s.r)) sets.push({ ...s, id, doc: k }); }
  sets.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.t - b.t);
  byEx = {}; visits = {};
  const best = {}, heavy = {}, most = {}, seen = {};
  for (const s of sets) {
    (visits[s.g] ||= new Set()).add(s.d);
    if (s.e === 'W') continue;
    const l = byEx[s.x] ||= []; l.push(s);
    if (s.s > 0) { const past = l.slice(0, -1).filter(q => q.s > 0), most = (f, q = past) => Math.max(0, ...q.map(f)); s.pb = !past.length ? '' : s.w > most(q => q.w) ? 'Heaviest hold yet' : s.s > most(q => q.s, past.filter(q => q.w >= s.w)) ? 'Longest yet' : s.km > most(q => q.km || 0) && past.some(q => q.km) ? 'Furthest yet' : ''; continue; }
    /* A machine or cable is only compared with itself, at the same outlet. */
    const v = s.w ? e1(s.w, s.r) : s.r / 1000, at = spot(s.x), k = at ? s.x + '|' + s.g : s.x;
    s.pb = seen[k] ? (s.w > heavy[k] ? at ? 'Heaviest here' : 'Heaviest yet' : v > best[k] + 1e-6 ? at ? 'Best estimated max here' : 'Best estimated max' : s.w && s.w === heavy[k] && s.r > most[k] ? at ? 'Rep record here' : 'Rep record' : '') : ''; seen[k] = true;
    if (!(s.w <= heavy[k])) most[k] = s.r; else if (s.w === heavy[k]) most[k] = Math.max(most[k], s.r);
    best[k] = Math.max(best[k] || 0, v); heavy[k] = Math.max(heavy[k] || 0, s.w);
  }
  for (const k in P.visits || {}) if (P.visits[k]) { const [g, d] = k.split('|'); (visits[g] ||= new Set()).add(d); }
  /* If you made up an exercise that later joined the list, yours stays and the new one steps aside. */
  const own = new Set(Object.entries(P.custom || {}).filter(e => e[1]).map(e => e[1][0].toLowerCase())); if (own.size) for (const k in BASE) if (!P.custom[k] && !byEx[k] && own.has(BASE[k][0].toLowerCase())) delete EX[k];
};
const lastBw = () => { const k = Object.keys(P.bw || {}).filter(d => P.bw[d]).sort(); return k.length ? { d: k[k.length - 1], v: P.bw[k[k.length - 1]], first: P.bw[k[0]], n: k.length } : null; };
const rule = x => { const b = EX[x] || ['', '', 'machine', 8, 12, 2.5], r = P.rules?.[x] || {}; return { lo: r.lo || b[3], hi: r.hi || b[4], inc: r.inc || b[5] }; };
const top = l => l.reduce((a, b) => rank(b, a) > 0 ? b : a);
const sessions = (x, g) => { const m = new Map(); for (const s of g === undefined ? byEx[x] || [] : setsOf(x, g)) { const k = s.d + '|' + s.g; m.has(k) ? m.get(k).push(s) : m.set(k, [s]); } return [...m.values()]; };
/* The heaviest a machine, cable or dumbbell rack goes at one outlet, once you have marked it. */
const capOf = (x, g) => +P.caps?.[g + '|' + x] || null;
const capped = x => ['machine', 'cable', 'dumbbell'].includes(EX[x]?.[2]);
const atCap = s => { const k = capped(s.x) && capOf(s.x, s.g); return !!k && Math.abs(s.w - k) < .06; };
/* Double progression, preferring the last session at the same outlet because machines differ. */
/* Stuck: four sessions since the weight last came down, and none of the last three beat the first of them. More weight, more
   reps on the best set or more reps in total at the same weight all count as better. Without the "since" part, the lighter
   sessions of a rebuild look like more failures and the target would fall every time. */
const plateau = l => {
  const m = l.map(s => { const w = Math.max(...s.map(i => i.w)), at = s.filter(i => i.w === w).map(i => i.r); return { w, v: Math.max(...s.map(i => i.w * (1 + i.r / 30))), n: at.reduce((a, b) => a + b, 0) }; });
  let i = m.length - 1; while (i > 0 && m[i].w > m[i - 1].w * .96) i--; const f = m.slice(i).slice(-4);
  return f.length === 4 && f[3].w > 0 && !f.slice(1).some(s => s.v > f[0].v + .01 || (s.w === f[0].w && s.n > f[0].n));
};
const target = (x, g) => {
  const today = dayOf(), all = sessions(x).filter(l => l[0].d < today); if (!all.length) return null;
  if (timed(x)) { const last = all[all.length - 1].filter(s => s.s > 0), t = last.length && top(last); if (!t) return null; if (isCardio(x)) return { ...t, last, why: '' };
    const even = last.every(s => s.s >= t.s * .9), long = t.s >= 120; return { last, x, w: t.w, r: 1, s: even && !long ? t.s + 5 : t.s, why: !even ? 'Get every hold up to your longest from last time.' : long ? 'Past two minutes, adding weight or a harder version does more than holding longer.' : 'Five seconds longer than last time.' }; }
  const local = spot(x), use = local ? all.filter(l => l[0].g === g) : all, R = rule(x), cap = capped(x) ? capOf(x, g) : null;
  if (!use.length) { const last = all[all.length - 1], t = top(last), w = Math.round(t.w * .8 / R.inc) * R.inc || t.w; return { last, elsewhere: true, w: cap ? Math.min(cap, w) : w, r: R.hi, why: `You haven’t used this one here yet. You did ${lift(t)} at ${byId[t.g]?.name || 'another outlet'}, but machines differ, so start lighter and find your weight.` }; }
  const last = use[use.length - 1];
  const w = Math.max(...last.map(s => s.w)), work = last.filter(s => s.w === w), low = Math.min(...work.map(s => s.r));
  const lighter = Math.round(w * .9 / R.inc) * R.inc, weeks = Math.floor((parseDay(today) - parseDay(all[all.length - 1][0].d)) / 6048e5);
  const base = { last, w };
  if (weeks >= 4 && lighter > 0 && lighter < w) return { ...base, w: cap ? Math.min(cap, lighter) : lighter, r: R.hi, why: `It’s been ${weeks} weeks, so start about 10% lighter and build back up.` };
  if (cap && w > cap + .06) return { ...base, w: cap, r: R.hi, why: 'This one tops out at ' + wt(cap) + ', lighter than last time, so go for reps.' };
  if (cap && w > cap - .06) return { ...base, w: cap, r: low + 1, why: 'That’s the max weight here, so add a rep instead.' + (low >= 20 ? ' Past 20 reps, try slower reps, one side at a time or a harder exercise.' : '') };
  if (low >= R.hi) return { ...base, w: cap ? Math.min(cap, w + R.inc) : w + R.inc, r: R.lo, why: 'You hit ' + R.hi + ' reps on every top set, so go up' + (cap && w + R.inc >= cap ? ' to the max weight here.' : '.') };
  if (plateau(use) && lighter > 0 && lighter < w) return { ...base, stall: true, w: lighter, r: R.hi, why: 'No gain over your last three sessions, so drop about 10% and rebuild.' };
  return { ...base, r: Math.max(R.lo, Math.min(R.hi, low + 1)), why: 'Same weight, one more rep than last time.' };
};
const km = (a, b) => { const k = Math.PI / 180, x = (b.lng - a.lng) * k * Math.cos((a.lat + b.lat) / 2 * k), y = (b.lat - a.lat) * k; return 6371 * Math.hypot(x, y); };
const dist = d => d < 1 ? Math.round(d * 100) * 10 + ' m' : d.toFixed(1) + ' km';
/* Figures people sent from the gym, each checked before it is shown to everyone. Kept here too, for when there's no signal. */
let FACTS = (f => f && typeof f === 'object' && !Array.isArray(f) ? f : {})(LS.get('aft-facts')), factsAt = 0;
const fact = (g, k) => { const a = FACTS[g.id]?.[k]; return Array.isArray(a) && a[0] > 0 && a[1] > 0 ? { v: a[0], by: 'Member’s count, ' + monthOf(dayOf(new Date(a[1]))) } : null; };
const sizeOf = g => { const m = +P.gyms?.[g.id]?.sqft; return m ? { v: m, by: 'Your figure' } : pubSize(g); };
const pubSize = g => fact(g, 'sqft') || (g.sqft ? { v: g.sqft, by: g.sizeSrc || 'Published figure', u: g.sizeUrl } : null);
const mapsUrl = g => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Anytime Fitness ' + g.name + ' ' + g.addr);
const ext = u => /^https:\/\//.test(u || '') ? esc(u) : '';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17.1l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z" stroke-linejoin="round"/></svg>';
const star = g => `<button class="star" data-act="fav" data-id="${esc(g.id)}" aria-pressed="${!!P.fav?.[g.id]}" aria-label="Favourite ${esc(g.name)}">${STAR}</button>`;
const nVisits = id => visits[id]?.size || 0;

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const sgNow = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); return { d: DAYS.indexOf(p.weekday), m: +p.hour * 60 + +p.minute }; };
const clock = m => { const h = Math.floor(m / 60) % 24, n = m % 60; return (h % 12 || 12) + (n ? ':' + pad(n) : '') + (h < 12 ? 'am' : 'pm'); };
const staff = g => {
  if (!g.hours) return { on: false, t: '' };
  const { d, m } = sgNow(), t = g.hours[d];
  if (Array.isArray(t) && m >= t[0] && m < t[1]) return { on: true, t: 'Staffed until ' + clock(t[1]) };
  for (let i = 0; i < 8; i++) { const h = g.hours[(d + i) % 7]; if (Array.isArray(h) && (i || m < h[0])) return { on: false, t: 'Staffed from ' + clock(h[0]) + (i === 0 ? '' : i === 1 ? ' tomorrow' : ' ' + DAYS[(d + i) % 7]) }; }
  return { on: false, t: '' };
};
const TAGS = { racks: 'Squat racks', platform: 'Deadlift platform', smith: 'Smith machine', glute: 'Glute machine', hack: 'Hack or pendulum squat', plate: 'Plate loaded', stairs: 'Stair climber', ski: 'SkiErg', row: 'Rower', hyrox: 'HYROX', classes: 'Classes', shower: 'Showers', recovery: 'Recovery area', parking: 'Parking', scan: 'Body scan' };
/* Your own count wins, then a checked one from a member, then the official page, then a visitor's review. */
const racksOf = g => { const m = +P.gyms?.[g.id]?.racks; return m ? { v: m, by: 'Your count' } : pubRacks(g); };
const pubRacks = g => fact(g, 'racks') || (g.rk?.n ? { v: g.rk.n, by: g.rk.o ? /instagram/.test(g.rk.u) ? 'Official Instagram' : 'Official page' : 'Visitor report' + (g.rk.d ? ', ' + monthOf(g.rk.d) : ''), u: g.rk.u } : null);
const platsOf = g => +P.gyms?.[g.id]?.platforms || (fact(g, 'platforms')?.v ?? g.rk?.p ?? null);
const dbOf = g => P.gyms?.[g.id]?.db || fact(g, 'db')?.v || g.rk?.db;
/* Your figures that differ from what everyone else sees, and so are worth sending. */
const BELIEVE = { sqft: [300, 60000], racks: [1, 60], platforms: [1, 40], db: [10, 150] };
const tosend = g => { const my = P.gyms?.[g.id] || {}, pub = { sqft: pubSize(g)?.v, racks: pubRacks(g)?.v, platforms: fact(g, 'platforms')?.v ?? g.rk?.p, db: fact(g, 'db')?.v || g.rk?.db }, o = {}; for (const k in BELIEVE) { const v = k === 'db' ? Math.round(my[k] * 2) / 2 : Math.round(my[k]); if (v >= BELIEVE[k][0] && v <= BELIEVE[k][1] && v !== pub[k]) o[k] = v; } return o; };
const FIGS = { sqft: v => `${v.toLocaleString()} sq ft`, racks: v => plural(v, 'rack'), platforms: v => plural(v, 'platform'), db: v => `dumbbells up to ${v} kg` };
const shareBox = g => {
  if (!cloud?.push || demo || g.gone) return ''; const f = tosend(g), l = Object.keys(f); if (!l.length) return '';
  const sent = LS.get('aft-sent')?.[g.id] === JSON.stringify(f), t = l.map(k => FIGS[k](f[k])).join(', ');
  return sent ? `<p class="quiet"><b>Sent: ${esc(t)}.</b> Once it’s checked, everyone will see it.</p>` : `<button class="go" data-act="tellall" data-id="${esc(g.id)}">Share my figures with everyone</button><p class="quiet" style="margin-top:10px">Sends ${esc(t)}${F.me ? `, with your username so it can be checked` : ''}. Your rating and other notes stay private.</p>`;
};
const getFacts = async () => { if (!cloud?.push || document.hidden || Date.now() - factsAt < 18e5) return; factsAt = Date.now(); try { const f = await cloud.facts(); if (JSON.stringify(f) !== JSON.stringify(FACTS)) { FACTS = f; LS.set('aft-facts', f); if (['outlets', 'gym', 'compare'].includes(view)) refresh(); } } catch { factsAt = 0; } };
const mrt = g => g.mrt ? `${g.mrt[0]} ${g.mrt[2] || 'MRT'}, ${dist(g.mrt[1] / 1000)}` : '';

/* The newly opened and refreshed lists cover the past 12 months, counted from today. Older dates still show on the outlet's own page. */
const pastYear = d => { const t = new Date(); return !!d && d >= dayOf(new Date(t.getFullYear() - 1, t.getMonth(), t.getDate())); };
const isNew = g => g.opened && Date.now() - parseDay(g.opened) < 120 * 864e5;
/* When an outlet was refreshed: its reopening day if known, else the day it was announced. */
const redone = g => g.re || (g.post?.k === 'refresh' ? g.post.d : '');
const monthOf = d => parseDay(d).toLocaleDateString('en-SG', { month: 'short', year: 'numeric' });
/* Where a size sits among every outlet whose size is known. */
const sizeRank = g => { const l = gyms.map(o => sizeOf(o)?.v).filter(Boolean), v = sizeOf(g).v, n = l.filter(x => x > v).length + 1, o = n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'; return n === 1 ? `Largest of ${l.length} known` : `${n}${o} largest of ${l.length} known`; };

/* ---------- map ---------- */
const COS = Math.cos(1.35 * Math.PI / 180), X = lng => (lng - 103.6) * 1000 * COS, Y = lat => (1.475 - lat) * 1000;
const HOME = { x: 0, y: 0, w: 495, h: 268 };
let V = { ...HOME }, here = null, hereName = '', labels = [], sel = null, geo = '', shown = [], limit = 30;
const setView = v => {
  const w = Math.min(HOME.w, Math.max(28, v.w)), h = w * HOME.h / HOME.w;
  V = { w, h, x: Math.min(HOME.w - w, Math.max(0, v.x)), y: Math.min(HOME.h - h, Math.max(0, v.y)) };
  $('map').classList.toggle('in', w < HOME.w - 1); drawPins();
};
const zoomBy = (f, cx = V.x + V.w / 2, cy = V.y + V.h / 2) => setView({ w: V.w * f, x: cx - (cx - V.x) * f, y: cy - (cy - V.y) * f });
const scale = () => { const b = $('map').getBoundingClientRect(); return Math.max(V.w / (b.width || 700), V.h / (b.height || 400)); };
const drawPins = () => {
  const m = $('map'); m.setAttribute('viewBox', [V.x, V.y, V.w, V.h].join(' '));
  const px = scale(), r = (V.w > 300 ? (m.clientWidth < 600 ? 3.3 : 4.6) : 7) * px, on = new Set(shown.map(g => g.id));
  $('labels').innerHTML = V.w < 240 ? labels.map(l => `<text x="${X(l.c[0]).toFixed(1)}" y="${Y(l.c[1]).toFixed(1)}" font-size="${(13 * px).toFixed(2)}" text-anchor="middle">${esc(l.n)}</text>`).join('') : '';
  $('pins').innerHTML = gyms.filter(g => g.lat).sort((a, b) => (nVisits(a.id) > 0) - (nVisits(b.id) > 0) || (a.id === sel) - (b.id === sel)).map(g => `<circle cx="${X(g.lng).toFixed(2)}" cy="${Y(g.lat).toFixed(2)}" r="${(g.id === sel ? r * 1.8 : r).toFixed(2)}" stroke-width="${(1.3 * px).toFixed(2)}" class="${on.has(g.id) ? '' : 'off '}${nVisits(g.id) ? 'been ' : ''}${g.id === sel ? 'sel' : ''}"><title>${esc(g.name)}</title></circle>`).join('') +
    (here ? `<circle class="here" cx="${X(here.lng)}" cy="${Y(here.lat)}" r="${9 * px}" stroke-width="${3 * px}"/><circle class="here" cx="${X(here.lng)}" cy="${Y(here.lat)}" r="${2 * px}" stroke-width="${3 * px}"/>` : '');
};
const mapSetup = () => {
  const m = $('map');
  m.innerHTML = `<g>${geo}</g><g id="labels"></g><g id="pins"></g>`;
  const at = e => { const b = m.getBoundingClientRect(), s = scale(); return { x: V.x + V.w / 2 + (e.clientX - b.left - b.width / 2) * s, y: V.y + V.h / 2 + (e.clientY - b.top - b.height / 2) * s }; };
  const pts = new Map(); let moved = 0, gap = 0;
  m.addEventListener('pointerdown', e => { pts.set(e.pointerId, e); if (pts.size === 1) moved = 0; gap = 0; });
  m.addEventListener('pointermove', e => {
    const o = pts.get(e.pointerId); if (!o) return;
    pts.set(e.pointerId, e); const s = scale();
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (gap) { const c = at({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }); zoomBy(gap / d, c.x, c.y); } gap = d; moved = 99; return; }
    moved += Math.hypot(e.clientX - o.clientX, e.clientY - o.clientY);
    if (V.w < HOME.w - 1 && moved > 5) setView({ w: V.w, x: V.x - (e.clientX - o.clientX) * s, y: V.y - (e.clientY - o.clientY) * s });
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) m.addEventListener(t, e => pts.delete(e.pointerId));
  m.addEventListener('click', e => {
    if (moved > 5) return;
    const p = at(e), s = scale(); let hit = null, bd = 16 * s;
    for (const g of shown) if (g.lat) { const d = Math.hypot(X(g.lng) - p.x, Y(g.lat) - p.y); if (d < bd) { bd = d; hit = g; } }
    if (hit) sel = hit.id; else { sel = null; here = { lng: p.x / (1000 * COS) + 103.6, lat: 1.475 - p.y / 1000 }; hereName = ''; $('near').value = ''; if (code) { code = codeNote = ''; $('q').value = ''; } $('sort').value = 'near'; limit = 30; }
    outlets();
  });
  m.addEventListener('dblclick', e => { const p = at(e); zoomBy(.5, p.x, p.y); });
  $('zin').onclick = () => zoomBy(.55); $('zout').onclick = () => zoomBy(1.8);
};
const fit = l => {
  const a = l.filter(g => g.lat); if (!a.length || a.length === gyms.length) return setView(HOME);
  const xs = a.map(g => X(g.lng)), ys = a.map(g => Y(g.lat)), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.max(60, (x1 - x0) * 1.3, (y1 - y0) * 1.3 * HOME.w / HOME.h); setView({ w, x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - w * HOME.h / HOME.w / 2 });
};

/* ---------- outlets ---------- */
const want = new Set();
/* Postal code search. The file loads the first time six digits are typed, and the lookup never leaves the browser. */
let PC = null, pcLoad = null, code = '', codeNote = '';
const codeIn = t => (t.match(/(?:^|[^\d#-])(\d{6})(?!\d)/) || [])[1] || '';
/* Where this phone is, asked for only on a tap. It sorts the list here and is never saved or sent. */
let hereNote = '', locating = false;
const locateMe = () => {
  if (locating) return; locating = true; const label = $('locate').lastElementChild, done = t => { locating = false; $('locate').disabled = false; outlets(); if (t) $('locmsg').textContent = t; $('locmsg').hidden = !t; };
  $('locate').disabled = true; label.textContent = 'Finding you…'; $('locmsg').hidden = true;
  navigator.geolocation.getCurrentPosition(p => {
    const at = { lat: p.coords.latitude, lng: p.coords.longitude }, off = p.coords.accuracy;
    if (!(at.lat > 1.13 && at.lat < 1.5 && at.lng > 103.55 && at.lng < 104.15)) { done('You don’t seem to be in Singapore right now. Type a postal code or choose a station instead.'); return; }
    code = codeNote = ''; $('q').value = ''; $('near').value = ''; here = at; hereName = 'you'; hereNote = off > 500 ? ` Your phone is only sure to within ${dist(off / 1000)}.` : ''; $('sort').value = 'near'; sel = null; limit = 10; done(''); fit([here, ...shown.slice(0, 10)]);
  }, e => done(e.code === 1 ? 'Location is blocked for Rack Atlas. Allow it in your phone or browser settings, or type a postal code.' : 'Your location couldn’t be found. Try again, or type a postal code.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
};
const dropCode = () => { if (!code) return; code = codeNote = ''; here = null; hereName = ''; if ($('sort').value === 'near') $('sort').value = 'name'; setView(HOME); };
const locate = c => {
  let lo = 0, hi = PC.length; while (lo < hi) { const m = (lo + hi) >> 1; PC[m][0] < c ? lo = m + 1 : hi = m; }
  if (PC[lo]?.[0] === c) return { at: PC[lo], note: '' };
  const l = PC.slice(Math.max(0, lo - 4), lo + 4).filter(a => a[0].slice(0, 2) === c.slice(0, 2)).sort((a, b) => Math.abs(a[0] - c) - Math.abs(b[0] - c));
  if (!l.length) return null;
  return { at: l[0], note: l[0][0].slice(0, 4) === c.slice(0, 4) ? ` ${c} isn’t in the public data, so this measures from its neighbour ${l[0][0]}. Distances are approximate.` : ` ${c} isn’t in the public data, so its position is a rough guess and could be 1 to 2 km off. Tap your spot on the map for a better result.` };
};
const useCode = async c => {
  if (!PC) { try { PC = await (pcLoad ||= fetch('postal.json' + VER).then(q => { if (!q.ok) throw 0; return q.json(); })); } catch { pcLoad = null; if (codeIn($('q').value) === c) $('found').textContent = 'Postal codes couldn’t be loaded. Choose a station or tap the map instead.'; return; } }
  if (codeIn($('q').value) !== c) return;
  const f = locate(c); if (!f) { dropCode(); outlets(); $('found').textContent = `${c} doesn’t look like a Singapore postal code.`; return; }
  code = c; codeNote = f.note; here = { lat: f.at[1], lng: f.at[2] }; hereName = c; $('near').value = ''; $('sort').value = 'near'; sel = null; limit = 10; outlets(); fit([here, ...shown.slice(0, 10)]);
};
const filtered = () => {
  const words = (codeIn($('q').value) ? $('q').value.replace(/(?:singapore|\bs)?\s*\(?\b[sS]?\d{6}\)?/i, ' ') : $('q').value).toLowerCase().split(/\s+/).filter(Boolean), r = $('region').value, s = $('show').value, o = $('sort').value;
  const l = gyms.filter(g => { const t = (g.name + ' ' + g.addr + ' ' + (g.area || '') + ' ' + (g.region || '') + ' ' + (g.postal || '') + ' ' + (g.mrt?.[0] || '') + ' ' + (g.kit || []).join(' ') + ' ' + (g.post?.t || '') + ' ' + (g.tags || []).map(t => TAGS[t]).join(' ')).toLowerCase();
    return words.every(w => t.includes(w)) && [...want].every(k => k === 'now' ? staff(g).on : g.tags?.includes(k) || (k === 'racks' && racksOf(g)) || (k === 'platform' && platsOf(g))) && (!r || g.region === r) && (s === 'all' || (s === 'fav' && P.fav?.[g.id]) || (s === 'been' && nVisits(g.id)) || (s === 'new' && !nVisits(g.id)) || (s === 'size' && sizeOf(g)) || (s === 'fresh' && pastYear(g.opened)) || (s === 'redone' && pastYear(redone(g))) || (s === 'soon' && g.soon)); });
  const by = { name: (a, b) => a.name.localeCompare(b.name), size: (a, b) => (sizeOf(b)?.v || 0) - (sizeOf(a)?.v || 0) || a.name.localeCompare(b.name), visits: (a, b) => nVisits(b.id) - nVisits(a.id) || a.name.localeCompare(b.name),
    fresh: (a, b) => { const f = $('show').value === 'redone' ? redone : g => g.opened || ''; return f(b).localeCompare(f(a)) || a.name.localeCompare(b.name); },
    racks: (a, b) => (racksOf(b)?.v || 0) - (racksOf(a)?.v || 0) || a.name.localeCompare(b.name), mrt: (a, b) => a.mrt[1] - b.mrt[1],
    near: (a, b) => here ? (a.lat ? km(here, a) : 1e3) - (b.lat ? km(here, b) : 1e3) : a.name.localeCompare(b.name) };
  return l.sort(by[o]);
};
const outlets = () => {
  if (!gyms.length) return;
  const mine = here && hereName === 'you'; $('v-outlets').classList.toggle('searching', !!($('q').value.trim() || $('near').value.trim() || mine)); $('locate').setAttribute('aria-pressed', !!mine); $('locate').lastElementChild.textContent = mine ? 'Using your location' : 'Use my location';
  shown = filtered(); drawPins();
  const been = gyms.filter(g => nVisits(g.id)).length, n0 = gyms.filter(g => !g.soon && !g.unsure).length;
  $('count').textContent = n0 + ' gyms, all 24 hours';
  $('mapsub').textContent = (been ? `You have trained at ${been}, highlighted on the map.` : 'Find one that has what you need, then log your lifts there.');
  const by = $('sort').value; $('found').textContent = shown.length ? ((code || mine) && shown.length > limit ? `${limit} of ${shown.length} outlets` : shown.length + (shown.length === 1 ? ' outlet' : ' outlets')) + (by === 'near' ? here ? `, nearest to ${hereName ? hereName : 'your pin'} first (straight line).${code ? codeNote : mine ? hereNote : ''}` : '. Use your location, type a postal code, choose a station or tap the map to set a starting point.' : by === 'racks' ? ', most reported racks first' : by === 'fresh' ? $('show').value === 'redone' ? ' from the past year, latest refresh first' : $('show').value === 'fresh' ? ' from the past year, newest first' : ', newest first where the opening date is known' : '') : 'No outlet matches. Clear a filter or change the search.';
  $('list').innerHTML = shown.slice(0, limit).map((g, rankNo) => { const z = sizeOf(g), n = nVisits(g.id), my = P.gyms?.[g.id] || {}, st = staff(g), k = racksOf(g), pl = platsOf(g);
    const bits = [here && g.lat && by === 'near' ? `<b>${dist(km(here, g))} away</b>` : '', z ? `<b>${z.v.toLocaleString()} sq ft</b>` : '', k ? `<b>${k.v} ${k.v == 1 ? 'rack' : 'racks'}</b>` : '', pl ? `<b>${pl} ${pl == 1 ? 'platform' : 'platforms'}</b>` : '', esc(mrt(g)), st.t ? `<i class="${st.on ? 'on' : ''}">${st.t}</i>` : '', n ? `<span class="been-tag">${n} ${n === 1 ? 'visit' : 'visits'}</span>` : '', isNew(g) || (g.opened && $('show').value === 'fresh') ? `<span class="flag">New, ${monthOf(g.opened)}</span>` : '', redone(g) && ($('show').value === 'redone' || Date.now() - parseDay(redone(g)) < 120 * 864e5) ? `<span class="flag">Refreshed, ${monthOf(redone(g))}</span>` : '', g.soon ? '<span class="flag">Coming soon</span>' : '', g.unsure ? '<span class="flag">Check it’s open</span>' : ''].filter(Boolean);
    return `<li><h3>${here && by === 'near' ? `<span class="nth">${rankNo + 1}</span> ` : ''}<a href="#outlet-${esc(g.id)}">${esc(g.name)}</a></h3>${star(g)}<a class="addr" href="${esc(mapsUrl(g))}" target="_blank" rel="noopener">${esc(g.addr)}</a><div class="meta">${bits.map(b => b[0] === '<' ? b : `<span>${b}</span>`).join('')}</div></li>`; }).join('');
  $('more').hidden = shown.length <= limit; $('cmp').hidden = gyms.filter(g => P.fav?.[g.id]).length < 2;
  const on = [...want].length || $('q').value || $('region').value || $('show').value !== 'all' || here; $('clear').hidden = !on;
  const g = byId[sel], k = $('peek'); k.hidden = !g;
  if (g) { const z = sizeOf(g); k.innerHTML = `<a href="#outlet-${esc(g.id)}">${esc(g.name)}</a><p>${esc(g.addr)}<br>${esc(mrt(g))}${z ? '<br>' + z.v.toLocaleString() + ' sq ft' : ''}</p>`; }
};
const compare = () => {
  const l = gyms.filter(g => P.fav?.[g.id]), c = (h, f) => `<tr><th class="name">${h}</th>${l.map(g => `<td>${f(g) || '<span class="quiet">Unknown</span>'}</td>`).join('')}</tr>`, yes = k => g => g.tags?.includes(k) ? 'Listed' : 'Not listed';
  $('v-compare').innerHTML = `<div class="band"><p><a href="#outlets">All outlets</a></p><h1 style="margin:10px 0 22px">Your favourites, side by side</h1>${l.length ? `<div class="scroll"><table class="cmp"><thead><tr><th class="name">Outlet</th>${l.map(g => `<th><a href="#outlet-${esc(g.id)}">${esc(g.name)}</a></th>`).join('')}</tr></thead><tbody>${
    c('Floor size', g => { const z = sizeOf(g); return z && `<b>${z.v.toLocaleString()}</b> sq ft`; })}${c('Racks', g => racksOf(g) && `<b>${esc(racksOf(g).v)}</b>`)}${c('Platforms', g => platsOf(g) != null && `<b>${esc(platsOf(g))}</b>`)}${c('Heaviest dumbbell', g => { const v = dbOf(g); return v && `<b>${esc(v)}</b> kg`; })}${c('Nearest station', g => `${esc(g.mrt[0])} ${g.mrt[2] || 'MRT'}, ${dist(g.mrt[1] / 1000)}`)}${c('Staff', g => staff(g).t)}${['smith', 'glute', 'hack', 'shower', 'parking', 'classes'].map(k => c(TAGS[k], yes(k))).join('')}${c('Your rating', g => P.gyms?.[g.id]?.rating && esc(P.gyms[g.id].rating) + ' of 5')}${c('Peak crowd', g => esc(P.gyms?.[g.id]?.crowd || ''))}${c('Your visits', g => String(nVisits(g.id)))}</tbody></table></div><p class="quiet" style="margin-top:14px">“Not listed” means the official page doesn’t mention it, not that the gym lacks it.</p>` : '<p>Star two or more outlets to compare them here.</p>'}</div>`;
};

/* ---------- one outlet ---------- */
let gymId = null;
const NOTES = [['sqft', 'Floor size (sq ft)', 'numeric'], ['racks', 'Squat and power racks', 'numeric'], ['platforms', 'Deadlift platforms', 'numeric'], ['db', 'Heaviest dumbbell (kg)', 'decimal']];
/* Friends whose shared workouts include this outlet, most recent first. */
const palsAt = g => demo || !F.me ? [] : pals().map(l => { const d = F.seen[other(l)]?.days || {}; return { id: other(l), n: nameOf(l), ds: Object.keys(d).filter(k => d[k].g === g).sort().reverse() }; }).filter(o => o.ds.length).sort((a, b) => b.ds[0].localeCompare(a.ds[0]) || b.ds.length - a.ds.length);
const gymPage = () => {
  const g = byId[gymId], v = $('v-gym');
  if (!g) { v.innerHTML = '<div class="band"><h1>Outlet not found</h1><p><a href="#outlets">Back to all outlets</a></p></div>'; return; }
  if (v.contains(document.activeElement) && document.activeElement.matches('input,select')) return;
  const z = sizeOf(g), my = P.gyms?.[g.id] || {}, n = nVisits(g.id), last = n ? [...visits[g.id]].sort().pop() : '';
  const mine = sets.filter(s => s.g === g.id && s.e !== 'W'), xs = [...new Set(mine.map(s => s.x))];
  const pbs = xs.map(x => { const a = top(mine.filter(s => s.x === x)), b = top(byEx[x]); return { x, a, b, at: spot(x), l: mine.filter(s => s.x === x).pop() }; }).sort((p, q) => q.a.w - p.a.w);
  const free = pbs.filter(p => !p.at && !timed(p.x)), clockd = pbs.filter(p => timed(p.x)), kit = pbs.filter(p => p.at), held = free.filter(p => p.b.id === p.a.id).length;
  const row = (p, end) => `<tr><td><a href="#exercise" data-act="see" data-id="${esc(p.x + '|' + g.id)}">${esc(EX[p.x]?.[0] || p.x)}</a><small>Last ${niceDay(p.l.d)}</small></td><td><b>${lift(p.a)}</b></td>${end}</tr>`;
  const near = g.lat ? gyms.filter(o => o.id !== g.id && o.lat && !o.soon && !o.unsure).map(o => [km(g, o), o]).sort((a, b) => a[0] - b[0]).slice(0, 4) : [];
  const today = n && visits[g.id].has(dayOf()), st = staff(g), k = racksOf(g), pl = platsOf(g), dbm = dbOf(g), has = t => g.tags?.includes(t), src = o => ext(o.u) ? `<a href="${ext(o.u)}" target="_blank" rel="noopener">${esc(o.by)}</a>` : esc(o.by);
  v.innerHTML = `<div class="hero"><a class="back" href="#outlets">All outlets</a><h1>${esc(g.name)}</h1>
    <a class="addr" href="${esc(mapsUrl(g))}" target="_blank" rel="noopener">${esc(g.addr)}</a>
    <div class="btns"${g.gone ? ' hidden' : ''}><button class="btn go" data-act="train" data-id="${esc(g.id)}">Log a set here</button><a href="${esc(mapsUrl(g))}" target="_blank" rel="noopener">Google Maps</a>
    <button data-act="visit" data-id="${esc(g.id)}" ${today ? 'disabled' : ''}>${today ? 'Checked in today' : 'Check in'}</button>
    <button data-act="fav" data-id="${esc(g.id)}" aria-pressed="${!!P.fav?.[g.id]}">${P.fav?.[g.id] ? 'Remove favourite' : 'Add favourite'}</button>
    <button data-act="home" data-id="${esc(g.id)}">${P.home === g.id ? 'Home outlet' : 'Set as home'}</button>${F.me && !demo && !g.soon && pals().length ? `<button data-act="planat" data-id="${esc(g.id)}">Plan a session</button>` : ''}</div>
    <p class="links">${g.phone ? `<a href="tel:${esc(g.phone.replace(/[^+\d]/g, ''))}">${esc(g.phone)}</a>` : g.wa ? `<a href="https://wa.me/65${esc(g.wa)}" target="_blank" rel="noopener">WhatsApp ${esc(g.wa.slice(0, 4) + ' ' + g.wa.slice(4))}</a>` : ''}${ext(g.url) ? `<a href="${ext(g.url)}" target="_blank" rel="noopener">Official page</a>` : ''}${g.ig ? `<a href="https://www.instagram.com/${esc(g.ig)}/" target="_blank" rel="noopener">${g.igMain ? 'Instagram (main account)' : 'Instagram'}</a>` : ''}${ext(g.fb) ? `<a href="${ext(g.fb)}" target="_blank" rel="noopener">Facebook</a>` : ''}${g.email ? `<a href="mailto:${esc(g.email)}">${esc(g.email)}</a>` : ''}</p></div>
  ${g.gone ? '<div class="notice">' + (g.shut ? 'This outlet closed on ' + niceDay(g.shut) : 'This outlet has closed') + '. Anything you logged here is kept.</div>' : g.unsure ? `<div class="notice">The official site no longer marks this outlet as open. ${esc(g.unsureNote || '')} Call or message before you go.</div>` : ''}${g.soon ? '<div class="notice">Coming soon. The official page doesn’t show this outlet as open yet.</div>' : ''}
  <div class="band pale"><dl class="stats"><div><dt>Floor size</dt><dd>${z ? z.v.toLocaleString() : 'Unknown'}<small>${z ? 'sq ft. ' + src(z) + '. ' + sizeRank(g) : 'Not published. <button class="inl" data-act="note" data-id="sqft">Add the size</button>'}</small></dd></div>
    <div><dt>Squat racks</dt><dd>${k ? esc(k.v) : has('racks') ? 'Yes' : 'Unknown'}<small>${k ? src(k) + (pl != null ? `. ${esc(pl)} ${pl == 1 ? 'platform' : 'platforms'}` : '') : has('racks') ? pl != null ? `Listed officially, no rack count. ${esc(pl)} ${pl == 1 ? 'platform' : 'platforms'}` : 'Listed officially, no count given' : 'Not listed. <button class="inl" data-act="note" data-id="racks">Add your count</button>'}${dbm ? `<br>Dumbbells to ${esc(dbm)} kg` : ''}</small></dd></div>
    <div><dt>Nearest station</dt><dd>${dist(g.mrt[1] / 1000)}<small>${esc(g.mrt[0])} ${g.mrt[2] || 'MRT'}, straight line to the closest exit</small></dd></div>
    <div><dt>Visits</dt><dd>${n}<small>${last ? 'Last on ' + niceDay(last) : 'You haven’t been yet'}</small></dd></div>
    <div><dt>Volume lifted here</dt><dd>${Math.round(show(kgs(mine))).toLocaleString()}<small>${unit()} in ${plural(strength(mine), 'working set')}${aerobic(mine) ? `, plus ${span(aerobic(mine))} of cardio` : ''}</small></dd></div>
    <div><dt>Bests set here</dt><dd>${held}<small>of your free weight and bodyweight bests</small></dd></div></dl>
    ${g.approx ? '<p class="quiet" style="margin-top:22px">Its map pin is approximate. The Google Maps link uses the address.</p>' : ''}</div>
  ${(l => l.length ? `<div class="band" id="g-pals"><h2>Friends who train here</h2><ul class="pals">${l.slice(0, SHOWN).map(o => `<li><div><h3><a href="#friend-${esc(o.id)}">@${esc(o.n)}</a></h3><p class="quiet">${o.ds.length > 1 ? `${plural(o.ds.length, 'workout')} lately, last ` : 'Last here '}${esc((w => /^\d/.test(w) && !w.endsWith('ago') ? 'on ' + w : w.toLowerCase())(when(o.ds[0])))}</p></div></li>`).join('')}</ul>${l.length > SHOWN ? `<p class="quiet">And ${plural(l.length - SHOWN, 'more friend')}.</p>` : ''}</div>` : '')(palsAt(g.id))}
  ${g.post ? `<div class="band post"><h2>${(g.post.k === 'new' ? 'Opened ' : 'Refreshed ') + monthOf(redone(g) || g.opened || g.post.d)}</h2><p>${esc(g.post.t)}</p>${g.post.f ? `<p><b>Food nearby:</b> ${esc(g.post.f)}.</p>` : ''}<p class="quiet">From ${g.post.own ? `<a href="https://www.instagram.com/${esc(g.ig)}/" target="_blank" rel="noopener">the club’s Instagram</a>` : '<a href="https://www.instagram.com/afsingapore_/" target="_blank" rel="noopener">the official Instagram</a>'}, ${niceDay(g.post.d)}${g.post.club ? `, and <a href="https://www.instagram.com/${esc(g.ig)}/" target="_blank" rel="noopener">the club’s own posts</a>, ${esc(g.post.club)}` : ''}.</p></div>` : ''}
  <div class="band two facts"${g.gone ? ' hidden' : ''}><div><h2>Staffed hours</h2><p class="lead">${st.t ? `<i class="${st.on ? 'on' : ''}">${st.t}</i>. ` : ''}Members can train any time.</p>${g.hours ? `<table><tbody>${[1, 2, 3, 4, 5, 6, 0].map(d => `<tr class="${d === sgNow().d ? 'now' : ''}"><td>${DAYS[d]}</td><td>${Array.isArray(g.hours[d]) ? clock(g.hours[d][0]) + ' to ' + clock(g.hours[d][1]) : 'Unstaffed'}</td></tr>`).join('')}</tbody></table>` : '<p class="quiet">The official page lists no staffed hours.</p>'}${g.hoursNote ? `<p class="quiet" style="margin-top:12px">Their note: ${esc(g.hoursNote)}</p>` : ''}</div>
    <div><h2>Equipment and facilities</h2>${g.tags?.length ? `<ul class="tags">${g.tags.map(t => `<li>${TAGS[t]}</li>`).join('')}</ul>` : ''}${g.kit?.length ? `<p style="margin-top:14px"><b>This outlet also names:</b> ${esc(g.kit.join(', '))}.</p>` : ''}${g.noShower ? '<p style="margin-top:14px"><b>Showers:</b> a visitor review says there are none, so check first.</p>' : ''}<p class="quiet" style="margin-top:14px">${g.tags?.length ? 'From the official page, which often repeats a standard list' + (g.post ? ', and the club’s Instagram post' : '') + '. ' : 'The official page lists no equipment yet. '}${g.rk && !g.rk.o && !fact(g, 'racks') ? `Rack and platform counts are from <a href="${ext(g.rk.u)}" target="_blank" rel="noopener">a visitor’s report</a>${g.rk.d ? ' from ' + monthOf(g.rk.d) : ''}${g.post?.k === 'refresh' ? ', possibly from before the refresh.' : ' and may have changed.'} ` : ''}Your own notes below take priority.</p></div></div>
  <div class="band two"><div><h2>Your notes on this gym</h2><p class="quiet" style="margin-bottom:14px">Type what you find. It saves by itself and replaces the figures at the top of this page, for you only${cloud?.push ? ' unless you share them' : ''}.</p><div class="form" data-notes="${esc(g.id)}"><div class="row">${NOTES.map(([k, l, m]) => `<label>${l}<input id="n-${k}" data-k="${k}" inputmode="${m}" value="${esc(my[k] || '')}"></label>`).join('')}</div>
      <div class="row"><label>Your rating<select id="n-rating" data-k="rating">${['', '5', '4', '3', '2', '1'].map(o => `<option value="${o}" ${String(my.rating || '') === o ? 'selected' : ''}>${o ? o + ' out of 5' : 'Not rated'}</option>`).join('')}</select></label>
      <label>Peak crowd<select id="n-crowd" data-k="crowd">${['', 'Quiet', 'Manageable', 'Packed'].map(o => `<option ${(my.crowd || '') === o ? 'selected' : ''} value="${o}">${o || 'Not noted'}</option>`).join('')}</select></label></div>
      <label>Anything to remember<input id="n-note" data-k="note" maxlength="300" value="${esc(my.note || '')}" placeholder="Shower pressure, parking, which cable is smooth"></label></div><div id="g-send" style="margin-top:18px">${shareBox(g)}</div></div>
    <div><h2>Your bests at ${esc(g.name)}</h2>${pbs.length ? (kit.length ? `<h3>Machines and cables</h3><table class="bst"><thead><tr><th>Exercise</th><th>Best here</th><th>Max weight</th></tr></thead><tbody>${kit.map(p => row(p, `<td>${capOf(p.x, g.id) ? wt(capOf(p.x, g.id)) : '<span class="quiet">Not marked</span>'}</td>`)).join('')}</tbody></table><p class="quiet" style="margin:12px 0 26px">These belong to this outlet’s machines, so they don’t count anywhere else.</p>` : '') + [['Free weights and bodyweight', free], ['Cardio and holds', clockd]].map(([t, l]) => l.length ? `<h3>${t}</h3><table class="bst${l === clockd ? ' air' : ''}" style="margin-bottom:26px"><thead><tr><th>Exercise</th><th>Best here</th><th>Best anywhere</th></tr></thead><tbody>${l.map(p => row(p, `<td>${p.b.id === p.a.id ? '<span class="pb">Set here</span>' : lift(p.b) + `<small>${esc(gymName(p.b.g))}</small>`}</td>`)).join('')}</tbody></table>` : '').join('')
      : `<div class="empty"><h3>Nothing lifted here yet</h3><p>Log one set and this becomes your record board for this outlet and its machines.</p>${g.gone ? '' : `<button class="go" data-act="train" data-id="${esc(g.id)}">Log a set here</button>`}</div>`}
    ${near.length ? `<h2 style="margin-top:36px">Nearest alternatives</h2><table><tbody>${near.map(([d, o]) => `<tr><td><a href="#outlet-${esc(o.id)}">${esc(o.name)}</a></td><td style="text-align:end">${dist(d)}</td></tr>`).join('')}</tbody></table>` : ''}</div></div>`;
};

/* ---------- log ---------- */
let D = { gym: '', ex: 'bench', w: '', r: '', e: '', n: '', d: '', edit: null, dirty: false, day: '', ...(LS.get('aft-draft') || {}) }, filled = '';
const keep = () => { LS.set('aft-draft', D); };
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n >= 0 ? n : null; };
const PL = { kg: [[25, '#d3222f', 1], [20, '#1f5fd0', 1], [15, '#ffd60a', .9], [10, '#2b9348', .75], [5, '#ffffff', .55], [2.5, '#17131d', .44], [1.25, '#9aa0a6', .35]], lb: [[45, '#1f5fd0', 1], [35, '#ffd60a', .88], [25, '#2b9348', .75], [10, '#ffffff', .55], [5, '#d3222f', .44], [2.5, '#9aa0a6', .35]] };
const barOf = x => { const b = P.rules?.[x]?.bar || EX[x]?.[6] || 20; return unit() === 'kg' ? b : { 20: 45, 15: 35, 10: 25 }[b] || 45; };
const drawBar = () => {
  const x = EX[D.ex], is = x?.[2] === 'barbell', u = unit(), bw = barOf(D.ex), w = num(D.w);
  const b = $('bar'); b.style.display = is ? '' : 'none'; b.toggleAttribute('hidden', !is);
  if (!is) { $('plates').textContent = ''; return; }
  let left = Math.max(0, ((w || bw) - bw) / 2), use = []; for (const p of PL[u]) while (left + 1e-6 >= p[0] && use.length < 14) { use.push(p); left -= p[0]; }
  const th = Math.min(26, 230 / Math.max(1, use.length)); let g = '';
  const side = m => { let s = ''; use.forEach((p, i) => { const h = 170 * p[2], pw = Math.max(9, th * (p[0] >= 10 ? 1 : .75)), px = 262 - i * th - pw; s += `<rect x="${px}" y="${95 - h / 2}" width="${pw - 2}" height="${h}" rx="4" fill="${p[1]}" stroke="#00000040"/><rect x="${px}" y="${95 - h / 2 + 5}" width="3" height="${h - 10}" fill="#ffffff55"/>`; }); return `<g${m ? ' transform="translate(900 0) scale(-1 1)"' : ''}><rect x="8" y="85" width="258" height="20" rx="3" fill="#b9bcc4"/><rect x="8" y="85" width="258" height="6" rx="3" fill="#e6e8ec"/><rect x="264" y="76" width="14" height="38" rx="3" fill="#d5d8de"/>${s}</g>`; };
  g = `<rect x="270" y="90" width="360" height="10" fill="#c9ccd3"/><rect x="270" y="90" width="360" height="3" fill="#f2f3f6"/><rect x="330" y="90" width="90" height="10" fill="#8f939c"/><rect x="480" y="90" width="90" height="10" fill="#8f939c"/>` + side(0) + side(1);
  b.innerHTML = g;
  $('plates').textContent = w == null || w === bw ? `Empty ${bw} ${u} bar` : w < bw ? `Lighter than the ${bw} ${u} bar` : `Each side of a ${bw} ${u} bar: ${use.map(p => p[0]).join(' + ') || 'no plates'}${left > .01 ? `, ${+(left * 2).toFixed(2)} ${u} short of the target` : ''}`;
  const inc = u === 'kg' ? 2.5 : 5, ups = w > bw * 2 ? [[bw, 8], ...[[.5, 5], [.7, 3], [.85, 1]].map(([f, n]) => [Math.max(bw, Math.round(w * f / inc) * inc), n])].filter((a, i, l) => !i || a[0] > l[i - 1][0]) : [];
  if (ups.length && !sets.some(s => s.d === dayOf() && s.x === D.ex && s.e !== 'W')) $('plates').textContent += '. Warm up: ' + ups.map(a => a[0] + '×' + a[1]).join(', ') + '.';
};
const drawMax = () => {
  const b = $('maxbtn'), k = capOf(D.ex, D.gym), w = num(D.w), on = !!k && w === show(k); b.hidden = !capped(D.ex); if (b.hidden) { $('wplus').disabled = false; return; }
  b.textContent = on ? 'At max' : k ? 'Max ' + show(k) : 'Set as max'; b.setAttribute('aria-pressed', on);
  b.setAttribute('aria-label', on ? 'This is the max weight here. Tap to unmark it' : k ? `Use the max weight here, ${wt(k)}` : 'Mark this as the max weight here');
  $('wplus').disabled = !!k && w != null && w >= show(k);
};
const formOf = s => s.s > 0 ? isCardio(s.x) ? { w: s.km ? String(s.km) : '', r: String(+(s.s / 60).toFixed(2)), lv: String(s.inc || s.lv || '') } : { w: s.w ? String(show(s.w)) : '', r: String(s.s), lv: '' } : { w: String(show(s.w)), r: String(s.r), lv: '' };
/* The same two boxes hold weight and reps, added weight and seconds, or distance and minutes. */
const shape = () => {
  const c = isCardio(D.ex), h = isHold(D.ex), f = $('setform'), dial = c && !NOLEVEL.includes(D.ex); f.classList.toggle('timed', c || h); f.classList.toggle('cardio', c);
  $('f-wl').textContent = c ? 'Distance (km)' : (h || EX[D.ex][2] === 'body' ? 'Added weight (' : 'Weight (') + unit() + ')'; $('f-rl').textContent = c ? 'Minutes' : h ? 'Seconds' : 'Reps'; $('f-w').placeholder = c || h ? 'Optional' : ''; $('f-r').inputMode = c ? 'decimal' : 'numeric';
  for (const [k, t] of [['w-', c ? 'Shorter distance' : 'Less weight'], ['w+', c ? 'Longer distance' : 'More weight'], ['r-', c || h ? 'Less time' : 'Fewer reps'], ['r+', c || h ? 'More time' : 'More reps']]) f.querySelector(`[data-step="${k}"]`).setAttribute('aria-label', t);
  $('lvrow').hidden = !dial; $('f-lvl').textContent = INCLINE.includes(D.ex) ? 'Incline (%)' : 'Level'; $('tune').hidden = c || h; $('ss-row').hidden ||= c; pace();
};
const pace = () => { const km = num(D.w), m = num(D.r), on = isCardio(D.ex) && km > 0 && m > 0, s = on && Math.round(m * 60 / km); $('pace').textContent = on ? `Average ${(km / m * 60).toFixed(1)} km/h, ${mmss(s)} per km.` : ''; };
const setInputs = () => { drawMax(); pace();  for (const [k, i] of [['w', 'f-w'], ['r', 'f-r'], ['e', 'f-e'], ['n', 'f-n'], ['d', 'f-d'], ['lv', 'f-lv']]) if ($(i) !== document.activeElement) $(i).value = D[k] ?? ''; };
const fill = () => { const t = target(D.ex, D.gym), now = sets.filter(s => s.x === D.ex && s.d === dayOf() && s.g === D.gym && s.e !== 'W').pop(); D.lv = ''; if (timed(D.ex)) Object.assign(D, now?.s ? formOf(now) : t ? formOf({ ...t, x: D.ex }) : { w: '', r: isHold(D.ex) ? '60' : '30' }); else if (now) { D.w = String(show(now.w)); D.r = String(now.r); } else if (t) { D.w = String(show(t.w)); D.r = String(t.r); } else { D.w = EX[D.ex]?.[2] === 'barbell' ? String(barOf(D.ex)) : ''; D.r = String(rule(D.ex).lo); } D.dirty = false; D.day = dayOf(); keep(); };
const options = () => {
  const gs = $('f-gym'), xs = $('f-ex');
  if (document.activeElement !== gs) { const fav = gyms.filter(g => P.fav?.[g.id] || P.home === g.id || nVisits(g.id)), o = g => `<option value="${esc(g.id)}">${esc(g.name)}</option>`; gs.innerHTML = '<option value="">Choose an outlet</option>' + (fav.length ? `<optgroup label="Yours">${fav.map(o).join('')}</optgroup>` : '') + `<optgroup label="All outlets">${gyms.filter(g => !fav.includes(g)).map(o).join('')}</optgroup>` + (byId[D.gym] && byId[D.gym].gone ? `<optgroup label="Closed">${o(byId[D.gym])}</optgroup>` : ''); gs.value = byId[D.gym] ? D.gym : ''; }
  if (document.activeElement !== xs) { const rec = [...new Set(sets.slice(-80).reverse().map(s => s.x))].filter(k => EX[k]).slice(0, 6); xs.innerHTML = (rec.length ? `<optgroup label="Recent">${rec.map(k => `<option value="${esc(k)}">${esc(EX[k][0])}</option>`).join('')}</optgroup>` : '') + GROUPS.map(m => `<optgroup label="${m}">${Object.keys(EX).filter(k => EX[k][1] === m).map(k => `<option value="${esc(k)}">${esc(EX[k][0])}</option>`).join('')}</optgroup>`).join(''); xs.value = D.ex; }
};
/* ---------- type to find ----------
   A tap on one of the long lists opens this instead. The list underneath still holds the choice, and a keyboard or
   screen reader can use it directly. */
const ALSO = { Chest: 'pec pecs', Back: 'lats lat', Legs: 'leg quad quads', Shoulders: 'shoulder delt delts', Arms: 'arm', Core: 'abs ab stomach', Cardio: 'minutes distance hiit interval' }, ALIAS = { incwalk: 'treadmill walk walking 12-3-30', treadrun: 'running jog', outrun: 'running jog', bike: 'cycling spin', airbike: 'assault cycling', stairs: 'stairmaster step mill', rower: 'row erg', ropejump: 'skipping rope', hiit: 'burpees tabata class', carry: 'farmers walk', elliptical: 'cross trainer', ohp: 'ohp military', rdl: 'rdl hamstring', dbrdl: 'rdl hamstring', legcurl: 'hamstring', seatcurl: 'hamstring', lyingcurl: 'hamstring', hip: 'glute', glutedrive: 'glute', abduct: 'glute abductor', adduct: 'adductor inner thigh', split: 'glute', lunge: 'glute', legext: 'quad', pulldown: 'pull down', pushdown: 'push down rope', pullup: 'pull up', chinup: 'chin up', pushup: 'push up', situp: 'sit up', stepup: 'step up', pecdeck: 'fly machine butterfly', overtri: 'rope', skull: 'skullcrusher', ezcurl: 'ez bar', backext: 'hyperextension lower back' };
const armOf = (k, n) => /curl|preacher/i.test(n) ? 'bicep biceps' : /tricep|dip|skull|close/i.test(n) ? 'tricep triceps' : '';
let FD = null;
const findOpen = id => {
  const el = $(id), gym = /gym/.test(id), last = {}, near = {}; if (!gym) for (const s of sets) if (s.e !== 'W') { last[s.x] = s; if (s.g === D.gym && id !== 'p-ex') near[s.x] = s; }
  const ago = k => { const s = spot(k) && near[k] || last[k]; return !s ? '' : `${id === 'p-ex' || !spot(k) ? 'Last' : near[k] ? 'Last here' : `Last at ${gymName(s.g)}:`} ${lift(s)}, ${niceDay(s.d)}`; };
  FD = { id, gym, l: [...el.options].filter(o => o.value).map(o => { const k = o.value, g = gym && byId[k], x = !gym && (EX[k] || [o.textContent, '', '']), h = o.parentNode.label || '';
    return { k, h, m: x ? x[1] : '', n: o.textContent, s: g ? [g.addr, mrt(g)].filter(Boolean).join('. ') : ago(k), t: (o.textContent + ' ' + (g ? `${g.addr} ${g.area || ''} ${g.postal || ''} ${g.mrt?.[0] || ''}` : `${x[1]} ${x[2] === 'body' ? 'bodyweight' : x[2] === 'hold' ? 'hold time timer' : x[2]} ${ALSO[x[1]] || ''} ${ALIAS[k] || ''} ${x[1] === 'Arms' ? armOf(k, x[0]) : ''}`)).toLowerCase() }; }) };
  showFind(gym ? 'Choose an outlet' : id === 'ss-add' ? 'Superset with' : 'Choose an exercise', gym ? 'Type a name, street or MRT' : 'Type a name, muscle or machine');
};
const showFind = (t, hint) => { $('fd-t').textContent = t; $('fd-q').placeholder = hint; $('fd-q').value = ''; findList(); $('finder').showModal(); $('fd-list').scrollTop = 0; $('fd-q').focus(); };
const findPals = (id = 'pals') => { const td = dayOf(); FD = { id, l: palRows().filter(o => id === 'pals' || P.with?.[td + '|' + o.id] !== true).map(o => ({ k: o.id, h: '', n: '@' + o.name, s: o.gone ? 'Not sharing at the moment' : gist(o, o.id), t: o.name })) }; showFind(id === 'pals' ? 'Your friends' : 'Who’s with you?', 'Type a username'); };
const findList = () => {
  const q = $('fd-q').value.trim(), w = q.toLowerCase().split(/[\s-]+/).filter(Boolean), cur = $(FD.id)?.value, seen = new Set(), at = i => { const n = i.n.toLowerCase(); return n.startsWith(w[0]) ? 2 : n.includes(' ' + w[0]) ? 1 : 0; };
  const l = w.length ? FD.l.filter(i => w.every(x => i.t.includes(x)) && !seen.has(i.k) && seen.add(i.k)).sort((a, b) => at(b) - at(a)) : FD.l; let h = '';
  $('fd-list').innerHTML = l.map(i => (!w.length && i.h !== h ? `<h3>${esc(h = i.h)}</h3>` : '') + `<button type="button" data-act="found" data-id="${esc(i.k)}"${i.k === cur ? ' aria-current="true"' : ''}><b>${esc(i.n)}</b>${w.length && i.m ? `<small>${esc([i.m, i.s].filter(Boolean).join('. '))}</small>` : i.s ? `<small>${esc(i.s)}</small>` : ''}</button>`).join('')
    + (w.length && !l.length ? `<p>${['pals', 'with'].includes(FD.id) ? 'No friend matches that.' : FD.gym ? 'No outlet matches that.' : 'No exercise matches that.'}</p>` : '') + (w.length && !FD.gym && !['p-ex', 'pals', 'with'].includes(FD.id) && !l.some(i => i.n.toLowerCase() === q.toLowerCase()) ? `<button type="button" class="own" data-act="findnew"><b>Add “${esc(q)}” as your own exercise</b></button>` : '');
};
$('fd-q').addEventListener('input', () => { findList(); $('fd-list').scrollTop = 0; });
$('fd-q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (e.target.value.trim()) $('fd-list').querySelector('[data-act=found]')?.click(); } });
$('finder').addEventListener('click', e => { if (e.target === $('finder')) $('finder').close(); });
addEventListener('hashchange', () => $('finder').close());
/* ---------- supersets ----------
   D.ss = {id, d, x[]} while one is running. Finishing an exercise moves on to the next one with no rest;
   the rest starts once every exercise has caught up, which is the end of a round. */
const name = x => EX[x]?.[0] || x;
const SS = () => D.ss?.d === dayOf() && D.ss.x.filter(x => EX[x]).length > 1 ? { ...D.ss, x: D.ss.x.filter(x => EX[x]) } : null;
const ssCount = S => Object.fromEntries(S.x.map(x => [x, sets.filter(s => s.p === S.id && s.x === x && s.e !== 'W').length]));
/* Where to go after logging x: the next exercise that is behind it, or null when the round is done. */
const ssNext = (S, x, n) => { const i = S.x.indexOf(x); for (let k = 1; k < S.x.length; k++) { const y = S.x[(i + k) % S.x.length]; if (n[y] < n[x]) return y; } return null; };
const openSS = x => { D.ss = { id: newId(), d: dayOf(), x }; };
const moveTo = x => { D.ex = x; D.dirty = false; D.edit = null; };
/* Picking an exercise outside the superset ends it. A routine's own supersets start when you reach them. */
const enter = (x, auto) => {
  const S = SS(), due = () => { const n = ssCount(D.ss), m = Math.min(...D.ss.x.map(y => n[y])); return D.ss.x.find(y => n[y] === m); }; if (S?.x.includes(x)) { moveTo(auto ? due() : x); return; }
  const run = P.run?.d === dayOf() && P.run.x ? P.run : null, g = run && groups(run).find(l => l.length > 1 && l.includes(x));
  if (g) { const past = sets.filter(s => s.d === dayOf() && s.p && sets.every(q => q.p !== s.p || g.includes(q.x))).pop(); openSS(g); if (past) D.ss.id = past.p; } else { if (S) toast('Superset ended'); D.ss = null; }
  moveTo(auto && g ? due() : x);
};
const groups = o => { const g = []; o.x.forEach((x, i) => { if (!EX[x]) return; if (o.l?.[i] && g.length) g[g.length - 1].push(x); else g.push([x]); }); return g; };
/* The next block of a running routine that still has an exercise without a set. */
const nextUp = () => { const run = P.run?.d === dayOf() && P.run.x ? P.run : null, g = run && groups(run).find(g => !g.includes(D.ex) && g.some(x => !sets.some(s => s.d === dayOf() && s.x === x && s.e !== 'W'))); return g ? `<p><button type="button" class="inl" data-act="pick" data-id="${esc(g[0])}">Next up: ${g.map(x => esc(name(x))).join(' + ')}</button></p>` : ''; };
const superset = () => {
  const S = D.edit ? null : SS(), el = $('superset'), pick = $('ss-add');
  $('ss-row').hidden = !!D.edit || (S && S.x.length > 4);
  if (document.activeElement !== pick) { pick.innerHTML = `<option value="">${S ? 'Add another exercise to it' : 'Superset with…'}</option>` + $('f-ex').innerHTML; pick.value = ''; for (const o of [...pick.options]) if (o.value && (o.value === D.ex || S?.x.includes(o.value))) o.remove(); }
  $('v-log').classList.toggle('insuper', !!S); el.hidden = !S; if (!S) return;
  const n = ssCount(S), after = { ...n, [D.ex]: n[D.ex] + 1 }, nx = ssNext(S, D.ex, after);
  el.innerHTML = `<div class="rhead"><h2>Superset, round ${n[D.ex] + 1}</h2><button type="button" class="inl" data-act="ssend">End</button></div><div class="chips">${S.x.map(x => `<button type="button" data-act="sspick" data-id="${esc(x)}" aria-pressed="${x === D.ex}">${esc(name(x))}${n[x] ? ` <b>${n[x]}</b>` : ''}</button>`).join('')}</div><p class="quiet">${D.e === 'W' ? 'Warm-ups don’t count towards the round.' : nx ? `After this set: straight to ${esc(name(nx))}, no rest.` : `After this set: rest ${mmss(+$('restlen').value)}, then ${esc(name(S.x[0]))}.`}</p>`;
};
const timedText = (t, b) => { const c = isCardio(D.ex), was = t ? `Last time (${niceDay(t.last[0].d)}${t.last[0].g !== D.gym ? ', ' + esc(gymName(t.last[0].g)) : ''}): ${t.last.map(s => lift(s)).join(c ? '; ' : ', ')}.${b ? ` Longest: ${c ? span(b.s) : lift(b)}.` : ''}` : '';
  return c ? was || 'Log how long you go for. Distance' + (NOLEVEL.includes(D.ex) ? ' is optional.' : ` and ${INCLINE.includes(D.ex) ? 'incline' : 'level'} are optional.`) : t ? `Aim for <b>${lift(t)}</b>. ${esc(t.why)}<br>${was}` : b ? `Longest so far: ${lift(b)}.` : 'Time your holds below and each round is logged for you, or type the seconds in yourself.'; };
const logPage = () => {
  if (!EX[D.ex]) D.ex = 'bench';
  if (!byId[D.gym] || (byId[D.gym].gone && !D.edit)) D.gym = usual();
  options();
  const key = D.ex + D.gym + demo + ready + dayOf(); if (!D.edit && filled !== key) { if (!D.dirty || D.day !== dayOf()) fill(); filled = key; }
  $('f-u').value = unit(); 
  syncRest(); setInputs(); drawBar(); superset(); shape(); ivBox();
  $('logtitle').textContent = D.edit ? 'Edit this set' : EX[D.ex][0];
  if (D.d && D.d !== dayOf()) $('backdate').open = true;
  $('save').textContent = D.edit ? 'Save changes' : D.d && D.d !== dayOf() ? 'Log for ' + parseDay(D.d).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' }) : isCardio(D.ex) ? 'Log cardio' : D.e === 'W' && !isHold(D.ex) ? 'Log warm-up' : 'Log set'; $('cancel').hidden = !D.edit;
  const t = target(D.ex, D.gym), mineAt = setsOf(D.ex, D.gym), b = mineAt.length && top(mineAt), at = spot(D.ex);
  $('target').innerHTML = timed(D.ex) ? timedText(t, b) : t?.elsewhere ? `Start around <b>${lift(t)}</b>. ${esc(t.why)}` : t ? `Aim for <b>${lift(t)}</b>. ${esc(t.why)}<br>Last time<span class="lx"> (${niceDay(t.last[0].d)}${t.last[0].g !== D.gym ? ', ' + esc(byId[t.last[0].g]?.name || 'another outlet') : ''}${t.last[0].p ? ', in a superset' : ''})</span>: ${t.last.map(s => (s.w ? show(s.w) + '×' : '') + s.r).join(', ')}.${b ? `<span class="lx"> ${at ? 'Your best here' : 'Best ever'}: ${lift(b)}.</span>` : ''}` : b ? `Best so far: ${lift(b)}. Your first overload target appears after today.` : 'Your first set of this sets the baseline. Next session you get a target to beat.';
  if ($('f-s') !== document.activeElement) $('f-s').value = P.setup?.[D.gym + '|' + D.ex] || ''; $('t-bar').value = barOf(D.ex); $('t-barl').hidden = EX[D.ex][2] !== 'barbell'; routines();
  /* Mid-workout the form matters most, so what the set-by-set table already says steps aside on a phone. */
  $('v-log').classList.toggle('live', sets.some(s => s.d === dayOf()));
  const su = P.setup?.[D.gym + '|' + D.ex]; if (su) $('target').innerHTML += `<br>Your setup here: <b>${esc(su)}</b>`;
  const R = rule(D.ex); for (const k of ['lo', 'hi', 'inc']) if ($('t-' + k) !== document.activeElement) $('t-' + k).value = R[k];
  const mineNow = sets.filter(s => s.x === D.ex && s.d === dayOf() && s.e !== 'W'), old = t && !t.elsewhere && !isCardio(D.ex) ? t.last : [];
  $('versus').innerHTML = old.length && !D.edit ? `<h2>Set by set</h2><table><thead><tr><th>Set</th><th>${niceDay(old[0].d)}</th><th>Today</th></tr></thead><tbody>${Array.from({ length: Math.max(old.length, mineNow.length) }, (_, i) => { const a = old[i], b = mineNow[i], d = a && b ? rank(b, a) : 0; return `<tr><td>${i + 1}</td><td>${a ? lift(a) : ''}</td><td>${b ? `<b>${lift(b)}</b>${a ? ` <small class="${d > 0 ? 'up' : ''}">${d > 0 ? 'Better' : d < 0 ? 'Below' : 'Matched'}</small>` : ''}` : '<span class="quiet">To do</span>'}</td></tr>`; }).join('')}</tbody></table>` : '';
  crew();
  const now = sets.filter(s => s.d === dayOf()), xs = [...new Set(now.map(s => s.x))], work = now.filter(s => s.e !== 'W');
  $('today').innerHTML = now.length ? `<h2>Today: ${tally(work, 'working set').join(', ')}</h2>` + (finished() && work.length ? finCard(work) : work.length ? '<button class="ghost" data-act="finish">Finish workout</button>' : '') + todayGroups(now, !finished())
    : `<div class="empty"><h3>Nothing logged today</h3><p>Pick your outlet and exercise, then log each set as you finish it. The rest timer starts by itself, and in a superset it waits until the round is done.</p>${sets.length || demo ? '' : '<button class="ghost" data-act="demo">Look around with sample lifts</button>'}</div>`;
};
/* The day whose workout is marked finished. Kept, so closing the app doesn't undo it. */
let fin = LS.get('aft-fin') || ''; const done = d => { fin = d; LS.set('aft-fin', d); }, finished = () => fin === dayOf();
let paused = null;
const finish = work => {
  const xs = [...new Set(work.map(s => s.x))], ts = work.map(s => s.t).filter(Boolean), mins = Math.round((Math.max(...ts) - Math.min(...ts)) / 6e4);
  const rows = xs.map(x => { const all = work.filter(s => s.x === x), g = all[all.length - 1].g, l = spot(x) ? all.filter(s => s.g === g) : all, past = setsOf(x, g).filter(s => s.d < dayOf()), d = past.map(s => s.d).sort().pop(), a = d ? top(past.filter(s => s.d === d)) : null, b = top(l), c = a ? rank(b, a) : 0; return { x, n: all.length, b, t: !a ? spot(x) && byEx[x].some(s => s.d < dayOf()) ? 'First time here' : 'First time' : cardio(b) ? `Last time ${lift(a)}` : c > 0 ? `Up from ${lift(a)}` : c < 0 ? `Down from ${lift(a)}` : 'Same as last time' }; });
  return { rows, pbs: work.filter(s => s.pb).length, mins: mins > 4 && mins < 300 ? mins : 0, vol: Math.round(show(kgs(work))), n: strength(work), air: aerobic(work), at: [...new Set(work.map(s => byId[s.g]?.name).filter(Boolean))].join(', ') };
};
/* Today's planned session, finished from the same card as the workout. */
const meet1 = () => F.me && !demo ? meetups().find(s => begun(s) && dayAt(s) === dayOf()) : null;
const finMeet = () => { const s = meet1(), d = !s && F.me ? meetups().find(s => ended(s) > 0 && dayAt(s) === dayOf()) : null; return s ? `<div class="ask"><p><b>Your session, ${esc(slot(s.at).toLowerCase())}</b></p>${wrapUp(s)}</div>` : d ? `<p><b>Session finished.</b> ${esc(doneText(d))}</p>` : ''; };
const finCard = work => { const f = finish(work); return `<div class="empty fin"><h3>Workout done${f.at ? ' at ' + esc(f.at) : ''}</h3><p>${[f.n ? `<b>${f.n}</b> ${f.n === 1 ? 'set' : 'sets'}` : '', f.vol ? `<b>${f.vol.toLocaleString()}</b> ${unit()} lifted` : '', f.air ? `<b>${span(f.air)}</b> of cardio` : ''].filter(Boolean).join(', ')}${f.mins ? `, <b>${f.mins}</b> minutes from first to last` : ''}${f.pbs ? `, <b>${f.pbs}</b> personal ${f.pbs === 1 ? 'best' : 'bests'}` : ''}.</p><p><b>${demo ? 'This is the sample, so nothing is saved.' : pend.length ? 'Your sets are kept on this device and still being sent to your account.' : 'Every set is already saved.'}</b>${demo || meet1() ? '' : ' There’s nothing else to press, so you can close the app.'}</p>${demo ? '' : finMeet()}<table><tbody>${f.rows.map(q => `<tr><td>${esc(EX[q.x]?.[0] || q.x)}${isCardio(q.x) && q.n === 1 ? '' : `<small>${q.n} ${q.n === 1 ? 'set' : 'sets'}</small>`}</td><td><b>${lift(q.b)}</b><small>${q.t}</small></td></tr>`).join('')}</tbody></table>${(g => g && !g.gone && !demo && cloud?.push && !racksOf(g) ? `<p class="quiet" style="margin-top:14px">Nobody has counted the racks at ${esc(g.name)} yet. <button class="inl" data-act="racksee" data-id="${esc(g.id)}">Add a count</button></p>` : '')(byId[work[work.length - 1]?.g])}<div class="btns"><button class="ghost" data-act="share">Copy summary to share</button>${F.me && pals().length && !demo && !meet1() ? '<button class="ghost" data-act="gofriends">Who trained with you?</button>' : ''}<button class="ghost" data-act="finish">Not done, keep logging</button></div></div>`; };
const partners = s => s.p ? [...new Set(sets.filter(q => q.p === s.p && q.x !== s.x).map(q => name(q.x)))].join(', ') : '';
const setRow = (s, full, nth) => `<div class="set${s.e === 'W' ? ' w' : ''}"><span>${nth ? `<i class="no">${nth}</i>` : ''}<b>${lift(s)}</b> ${full === true ? esc(name(s.x)) + ' ' : ''}${s.pb ? `<span class="pb">${s.pb}</span>` : ''}<small class="quiet"> ${s.e === 'W' ? 'warm-up' : s.e ? 'RPE ' + esc(s.e) : ''}${atCap(s) ? ' max weight' : ''}${s.n ? ' ' + esc(s.n) : ''}${full !== true && partners(s) ? ' superset with ' + esc(partners(s)) : ''}</small></span><button data-act="edit" data-id="${esc(s.id)}">Edit</button><button data-act="del" data-id="${esc(s.id)}">Delete</button></div>`;
const exGroup = (x, l, nth) => `<div class="exg"><div><h3>${esc(EX[x]?.[0] || x)}</h3><span class="quiet">${esc([...new Set(l.map(s => byId[s.g]?.name || 'Unknown outlet'))].join(', '))}</span></div>${l.map(s => setRow(s, false, nth?.(s))).join('')}</div>`;
/* One block per superset, in the order you did it, then one per exercise. */
/* While you train, the exercise you're on comes first and its newest set is on top, so there's nothing to scroll past. Sets are numbered
   there, as they count down. A finished workout reads from first to last. */
const todayGroups = (now, live) => {
  const out = [], seen = {};
  for (const s of now) { const mixed = s.p && now.some(q => q.p === s.p && q.x !== s.x), k = mixed ? 'p' + s.p : 'x' + s.x; if (!seen[k]) out.push(seen[k] = { p: mixed, x: s.x, l: [] }); seen[k].l.push(s); }
  const no = {}; /* Within its group, so in a superset the number is the round. */ for (const o of out) { const c = {}; for (const s of o.l) no[s.id] = s.e === 'W' ? 'W' : c[s.x] = (c[s.x] || 0) + 1; }
  const nth = live ? s => no[s.id] : null; if (live) { const last = o => Math.max(...o.l.map(s => s.t || 0)), here = o => o.l.some(s => s.x === D.ex); out.sort((a, b) => here(b) - here(a) || last(b) - last(a)); for (const o of out) { o.xs = [...new Set(o.l.map(s => s.x))]; o.l.reverse(); } }
  return out.map(o => { if (!o.p) return exGroup(o.x, o.l, nth); const xs = o.xs || [...new Set(o.l.map(s => s.x))], n = Math.max(...xs.map(x => o.l.filter(s => s.x === x && s.e !== 'W').length)); return `<div class="exg"><div><h3>${xs.map(x => esc(name(x))).join(' + ')}</h3><span class="quiet">Superset, ${plural(n, 'round')}</span></div>${o.l.map(s => setRow(s, true, nth?.(s))).join('')}</div>`; }).join('');
};

const PRESET = { push: ['Push', ['bench', 'ohp', 'incline', 'lateral', 'pushdown']], pull: ['Pull', ['deadlift', 'pulldown', 'cablerow', 'facepull', 'dbcurl']], legs: ['Legs', ['squat', 'rdl', 'legpress', 'legcurl', 'calf']], upper: ['Upper', ['bench', 'row', 'dbpress', 'pulldown', 'lateral', 'curl']], lower: ['Lower', ['squat', 'rdl', 'legext', 'legcurl', 'calf']], full: ['Full body', ['squat', 'bench', 'row', 'ohp', 'crunch']], pairs: ['Upper supersets', ['bench', 'row', 'dbpress', 'pulldown', 'dbcurl', 'pushdown'], [0, 1, 0, 1, 0, 1]] };
let RD = [], RL = [], XE = null;
/* A training day as a routine to repeat, by default the last one. */
const lastDay = (d = sets.map(s => s.d).filter(d => d < dayOf()).pop()) => { if (!d) return null; const l = sets.filter(s => s.d === d && s.e !== 'W' && EX[s.x]), x = [], j = []; for (const s of l) if (!x.includes(s.x)) { const mates = s.p ? l.filter(q => q.p === s.p).map(q => q.x) : []; let at = x.length; mates.forEach(m => { const i = x.indexOf(m); if (i >= 0) at = i + 1; }); while (at < x.length && j[at] && mates.includes(x[at])) at++; const link = at > 0 && mates.includes(x[at - 1]) ? 1 : 0; x.splice(at, 0, s.x); j.splice(at, 0, link); } return x.length ? { d, n: 'Repeat ' + parseDay(d).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' }), x, l: j } : null; };
const routines = () => {
  const run = P.run?.d === dayOf() && P.run.x ? P.run : null, now = sets.filter(s => s.d === dayOf() && s.e !== 'W'), own = Object.entries(P.routines || {}).filter(e => e[1]);
  const band = $('routine').parentElement; band.hidden = !run && !!SS(); $('v-log').classList.toggle('inrun', !!run);
  if (run) {
    const gs = groups(run), cnt = x => now.filter(s => s.x === x).length;
    $('routine').innerHTML = `<div class="rhead"><h2>${esc(run.n)}</h2></div><div class="chips">${gs.map(g => { const n = Math.min(...g.map(cnt)); return `<button data-act="pick" data-id="${esc(g.find(x => cnt(x) === n))}" aria-pressed="${g.includes(D.ex)}">${g.map(x => esc(name(x))).join(' + ')}${n ? ` <b>${n}</b>` : ''}</button>`; }).join('')}<button class="end" data-act="endrun">End routine</button></div>`;
    /* The row is redrawn after every set, so bring the current exercise back into view. */
    const row = $('routine').querySelector('.chips'), on = row.querySelector('[aria-pressed=true]'); if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - 16;
    $('nextup').innerHTML = nextUp() || (gs.every(g => g.every(cnt)) ? '<p class="quiet">Every exercise in this routine has at least one set.</p>' : '');
  }
  else { $('nextup').innerHTML = ''; const chips = `<div class="chips">${lastDay() ? `<button data-act="run" data-id="last">${lastDay().n}</button>` : ''}${own.map(([id, o]) => `<button data-act="run" data-id="${esc(id)}">${esc(o.n)}</button>`).join('')}${Object.entries(PRESET).map(([id, o]) => `<button data-act="run" data-id="${id}">${o[0]}</button>`).join('')}</div>`; /* Once you've started, this is out of the way: one line in place of a band of buttons. */
    $('routine').innerHTML = sets.some(s => s.d === dayOf()) ? `<details class="rfold"><summary>Start a routine</summary>${chips}</details>` : `<div class="rhead"><h2>Start a routine</h2><span class="quiet">or just pick an exercise below</span></div>${chips}`; }
  $('r-list').innerHTML = RD.map((x, i) => `<li${RL[i] ? ' class="link"' : ''}><span>${esc(name(x))}${RL[i] ? '<small>Superset with the one above</small>' : ''}</span><span>${i ? `<button type="button" data-act="rlink" data-id="${i}">${RL[i] ? 'Split' : 'Superset with above'}</button>` : ''}<button type="button" data-act="rdel" data-id="${i}">Remove</button></span></li>`).join('');
  const mine = Object.entries(P.custom || {}).filter(e => e[1]); $('x-own').innerHTML = mine.length ? '<p class="quiet">Your exercises</p>' + mine.map(([k, v]) => { const n = sets.filter(s => s.x === k).length; return `<li><span>${esc(v[0])}<small>${n ? plural(n, 'set') + ' logged' : 'No sets yet'}</small></span><span><button type="button" data-act="xedit" data-id="${esc(k)}">Edit</button>${n ? '' : `<button type="button" data-act="xdel" data-id="${esc(k)}">Delete</button>`}</span></li>`; }).join('') : ''; $('x-add').textContent = XE ? 'Save changes' : 'Add exercise'; $('x-stop').hidden = !XE;
  $('r-own').innerHTML = own.length ? '<p class="quiet">Your routines</p>' + own.map(([id, o]) => `<li><span>${esc(o.n)}<small>${groups(o).map(g => g.map(x => esc(name(x))).join(' + ')).join(', ')}</small></span><button type="button" data-act="rkill" data-id="${esc(id)}">Delete</button></li>`).join('') : '';
  if (document.activeElement !== $('r-ex')) { const was = $('r-ex').value; $('r-ex').innerHTML = $('f-ex').innerHTML; if (EX[was]) $('r-ex').value = was; }
};

let restEnd = 0, restTick = 0, audio = null, awake = null;
/* Keeps the screen on while resting, where the browser allows it, so the end is seen and heard. */
const stayOn = async on => { try { if (!on) { const w = awake; awake = null; await w?.release(); } else if (!awake) { awake = await navigator.wakeLock.request('screen'); if (!restTick && !IV) stayOn(false); } } catch {} };
/* Each exercise remembers its own rest. A superset uses its first exercise's. */
/* ---------- interval timer ---------- */
/* Everything is worked out from the clock, so it stays right through a reload, a screen lock or a slow phone. */
let IV = null, ivT = 0, ivBeep = 0;
const WORK = { hold: [15, 20, 30, 40, 45, 60, 75, 90, 120, 150, 180, 240, 300, 0], cardio: [15, 20, 30, 40, 45, 60, 90, 120, 180, 240, 300, 600, 900, 1200, 1800, 2400, 2700, 3600, 5400, 0] }, REST = [0, 10, 15, 20, 30, 40, 45, 60, 90, 120, 180, 240], ROUNDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30];
const ivSet = () => P.iv?.[D.ex] || (isHold(D.ex) ? [60, 30, 5] : D.ex === 'hiit' ? [40, 20, 10] : [1800, 60, 1]);
const ivBox = () => {
  const el = $('iv'), on = timed(D.ex) && !SS() && !D.edit; el.hidden = !on; document.querySelector('.rest').hidden = on; if (!on || el.contains(document.activeElement)) return;
  const [w, r, n] = ivSet(), opt = (l, v, t) => [...new Set([...l, v])].sort((a, b) => (a || 1e9) - (b || 1e9)).map(i => `<option value="${i}" ${i === v ? 'selected' : ''}>${t(i)}</option>`).join(''), all = w * n + r * (n - 1);
  el.innerHTML = IV ? `<p>${esc(name(IV.x))} timer is running.</p><button type="button" class="go" data-act="ivopen">Open timer</button>` : `<h2>Timer</h2><div class="ivrow"><label>${isHold(D.ex) ? 'Hold' : 'Go for'}<select id="iv-w">${opt(WORK[EX[D.ex][2]], w, i => i ? mmss(i) : 'No limit')}</select></label><label>Rest<select id="iv-r" ${n === 1 ? 'disabled' : ''}>${[...REST].map(i => `<option value="${i}" ${i === r ? 'selected' : ''}>${i ? mmss(i) : 'None'}</option>`).join('')}</select></label><label>Rounds<select id="iv-n">${opt(ROUNDS, n, i => i)}</select></label></div><button type="button" class="go" data-act="ivgo">Start timer</button><p class="ivsum">${w ? `${mmss(all)} in all. ` : ''}${isHold(D.ex) ? 'Each round is logged for you.' : 'Your time is logged for you.'}</p>`;
};
const ivSave = () => LS.set('aft-iv', IV), ivEl = (at = Date.now()) => ((IV.held || at) - IV.t0) / 1000;
const beep = (f, len, at = 0) => { try { if (audio.state !== 'running') audio.resume(); const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; g.gain.setValueAtTime(.25, t); g.gain.setTargetAtTime(0, t + len * .7, len * .15); o.frequency.value = f; o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len); } catch {} };
const ivCue = ph => { if (ph === 'work') beep(1040, .5); else if (ph === 'rest') { beep(620, .18); beep(620, .18, .25); } else [0, .25, .5].forEach((a, i) => beep(780 + i * 180, .22, a)); try { navigator.vibrate?.(ph === 'work' ? 400 : [150, 100, 150]); } catch {} };
const ivPhase = (ph, t0) => { IV.ph = ph; IV.t0 = t0; IV.len = ph === 'work' ? IV.wk : ph === 'rest' ? IV.rs : 10; ivBeep = 0; };
/* What this phase came to, then whatever is next. False once it was the last. */
const ivNext = (sec, at) => {
  if (IV.ph === 'work' && sec >= 3) IV.done.push(Math.round(sec)); if (IV.ph !== 'ready') IV.all += sec;
  if (IV.ph === 'work') { if (IV.i >= IV.n) return false; if (IV.rs) { ivPhase('rest', at); return true; } }
  if (IV.ph !== 'ready') IV.i++; ivPhase('work', at); return true;
};
const ivTick = () => {
  if (!IV) return; let moved = false;
  while (!IV.held && IV.len && ivEl() >= IV.len) { const at = IV.t0 + IV.len * 1000; moved = true; if (!ivNext(IV.len, at)) { ivCue('end'); ivEnd(at); return; } }
  if (moved) { ivCue(IV.ph); ivSave(); ivDraw(); }
  const el = Math.max(0, ivEl()), left = IV.len ? Math.ceil(IV.len - el) : Math.floor(el), t = mmss(left);
  if (IV.len && !IV.held && left <= 3 && left !== ivBeep) { ivBeep = left; beep(880, .09); }
  if ($('iv-t').textContent !== t) { $('iv-t').textContent = t; $('mini').textContent = `${{ ready: 'Ready', work: 'Go', rest: 'Rest' }[IV.ph]} ${t}`; }
  $('iv-bar').style.transform = `scaleX(${IV.len ? Math.min(1, el / IV.len) : 0})`;
};
const ivDraw = () => {
  const d = $('ivd'), hold = isHold(IV.x), next = IV.ph === 'rest' || IV.ph === 'ready' ? `Next: ${IV.wk ? mmss(IV.wk) : 'no limit'}` : IV.i >= IV.n ? IV.n > 1 ? 'Last round' : '' : IV.rs ? `Then rest ${mmss(IV.rs)}` : 'Then straight into the next round';
  d.dataset.ph = IV.held ? 'held' : IV.ph; $('iv-x').textContent = name(IV.x); $('iv-ph').textContent = IV.held ? 'Paused' : { ready: 'Get ready', work: hold ? 'Hold' : 'Go', rest: 'Rest' }[IV.ph];
  $('iv-i').textContent = IV.n > 1 ? `Round ${IV.ph === 'rest' ? IV.i + 1 : IV.i} of ${IV.n}` : ''; $('iv-nx').textContent = next; $('iv-dots').innerHTML = IV.n > 1 ? Array.from({ length: IV.n }, (_, i) => `<i class="${i < IV.i - (IV.ph === 'rest' ? 0 : 1) ? 'on' : i === IV.i - (IV.ph === 'rest' ? 0 : 1) && IV.ph === 'work' ? 'now' : ''}"></i>`).join('') : '';
  $('iv-p').textContent = IV.held ? 'Resume' : 'Pause'; $('iv-s').textContent = IV.ph === 'work' ? IV.n > 1 && IV.i < IV.n ? 'End round' : '' : IV.ph === 'rest' ? 'Skip rest' : 'Start now'; $('iv-s').hidden = !$('iv-s').textContent; $('iv-f').textContent = IV.done.length || IV.ph === 'work' ? 'Finish and log' : 'Cancel';
};
const ivRun = () => { clearInterval(ivT); ivT = setInterval(ivTick, 100); $('mini').hidden = false; $('mini').setAttribute('aria-label', 'Open the timer'); stayOn(true); ivDraw(); ivTick(); if (IV && !$('ivd').open) $('ivd').showModal(); };
const ivStart = () => {
  if (!byId[D.gym]) { $('err').textContent = 'Choose an outlet first.'; $('err').scrollIntoView({ block: 'center' }); return; }
  try { audio ||= new AudioContext(); audio.resume(); } catch {} stopRest(); document.activeElement?.blur(); const [wk, rs, n] = ivSet(), kg = isHold(D.ex) ? num(D.w) || 0 : 0;
  IV = { x: D.ex, g: D.gym, w: +(unit() === 'lb' ? kg / LB : kg).toFixed(3), lv: isCardio(D.ex) && !NOLEVEL.includes(D.ex) ? num(D.lv ?? '') || 0 : 0, wk, rs, n, i: 1, done: [], all: 0, held: 0 }; ivPhase('ready', Date.now()); ivSave(); ivRun(); ivBox();
};
/* Holds are logged round by round. Cardio is one entry for the whole stretch, with the rounds in its note. */
const ivEnd = at => {
  const v = IV, day = dayOf(new Date(at)), k = 'm-' + day.slice(0, 7), base = { d: day, g: v.g, x: v.x, r: 1, e: '', n: '' }, ids = {}; IV = null; clearInterval(ivT); ivSave(); $('mini').hidden = true; $('mini').setAttribute('aria-label', 'Rest timer, open the log'); stayOn(false); if ($('ivd').open) $('ivd').close();
  if (v.done.length) { if (isCardio(v.x)) { const n = v.done.length, full = v.wk && v.done.every(s => s === v.wk); ids[newId()] = { ...base, t: at, w: 0, s: Math.round(v.all), ...(v.lv ? { [INCLINE.includes(v.x) ? 'inc' : 'lv']: v.lv } : {}), ...(n > 1 ? { n: `${n} rounds${full ? ' of ' + mmss(v.wk) : ''}${v.rs ? ', ' + mmss(v.rs) + ' rest' : ''}` } : {}) }; } else v.done.forEach((s, i) => { ids[newId()] = { ...base, t: at - (v.done.length - i) * 1000, w: v.w, s }; });
    put(k, { sets: ids }); }
  if (day === dayOf()) done(''); D.dirty = false; filled = ''; keep(); if (view === 'log') logPage();
  if (!v.done.length) { toast('Timer stopped. Nothing logged.'); return; }
  const l = Object.keys(ids).map(i => sets.find(s => s.id === i)).filter(Boolean), pb = l.find(s => s.pb), c = isCardio(v.x), same = l.every(s => s.s === l[0]?.s);
  toast(`${pb ? pb.pb + ': ' : 'Logged '}${l.length > 1 ? same ? `${l.length} × ${lift(l[0])}` : `${l.length} holds` : l[0] ? lift(l[0]) : ''}${c ? '. Tap Edit to add distance' : ''}`, !!pb, () => { put(k, { sets: Object.fromEntries(Object.keys(ids).map(i => [i, null])) }); filled = ''; if (view === 'log') logPage(); });
};
const ivHold = () => { const now = Date.now(); if (IV.held) { IV.t0 += now - IV.held; IV.held = 0; } else IV.held = now; try { audio?.resume(); } catch {} ivSave(); ivDraw(); ivTick(); };
/* Skipping or finishing while paused counts only up to the pause. */
const ivSkip = () => { const now = Date.now(), sec = ivEl(); IV.held = 0; if (!ivNext(sec, now)) { ivEnd(now); return; } ivCue(IV.ph); ivSave(); ivDraw(); ivTick(); };
const ivFinish = () => { const sec = ivEl(); if (IV.ph === 'work') { if (sec >= 3) IV.done.push(Math.round(sec)); IV.all += sec; } ivEnd(Date.now()); };
const ivBack = () => { const v = LS.get('aft-iv'); if (!isObj(v) || !EX[v.x] || !byId[v.g] || !Array.isArray(v.done) || Date.now() - (v.held || v.t0) > 12 * 36e5) { if (v) LS.set('aft-iv', null); return; } IV = v; ivBeep = 0; ivRun(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && IV) { awake = null; stayOn(true); ivTick(); } });

const restKey = () => SS()?.x[0] || D.ex;
const syncRest = () => { const v = String(P.rests?.[restKey()] || LS.get('aft-rest') || 90); if ($('restlen').value !== v && document.activeElement !== $('restlen')) $('restlen').value = v; if (!$('restlen').value) $('restlen').value = '90'; if (!restTick) $('clock').textContent = mmss(+$('restlen').value); };

const tick = () => { const l = Math.ceil((restEnd - Date.now()) / 1000); if (l <= 0) { stopRest(); const S = SS(); toast('Rest over. ' + (S ? `Round ${ssCount(S)[D.ex] + 1}, ${name(D.ex)}.` : 'Next set.')); try { navigator.vibrate?.([200, 100, 200]); } catch {} try { const o = audio.createOscillator(), g = audio.createGain(); g.gain.value = .15; o.frequency.value = 880; o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .35); } catch {} return; } $('clock').textContent = mmss(l); $('mini').textContent = 'Rest ' + mmss(l); };
const stopRest = () => { clearInterval(restTick); restTick = 0; LS.set('aft-restend', 0); document.querySelector('.rest').classList.remove('on'); stayOn(false); $('more30').hidden = $('mini').hidden = true; $('restlen').hidden = false; $('restgo').textContent = 'Start rest'; $('clock').textContent = mmss(+$('restlen').value); };
const startRest = at => { clearInterval(restTick); try { audio ||= new AudioContext(); audio.resume(); } catch {} restEnd = at || Date.now() + $('restlen').value * 1000; LS.set('aft-restend', restEnd); document.querySelector('.rest').classList.add('on'); $('more30').hidden = $('mini').hidden = false; $('restlen').hidden = true; $('restgo').textContent = 'Stop rest'; restTick = setInterval(tick, 250); stayOn(true); tick(); };

/* ---------- progress ---------- */
const IMPORT = () => `<details id="imp"><summary>Import from Strong, Hevy or a CSV</summary><p class="quiet">Export your history there, open the file and paste everything here. Importing the same rows twice adds nothing.</p><textarea id="i-csv" rows="5" aria-label="CSV text"></textarea><div class="row"><label>Outlet, if the file has none<span class="fs"><select id="i-gym"><option value="">Leave blank</option>${gyms.map(g => `<option value="${esc(g.id)}" ${g.id === P.home ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}</select><button type="button" class="fsb" data-act="find" data-id="i-gym" tabindex="-1" aria-hidden="true"></button></span></label><label>Weights in the file<select id="i-u"><option>kg</option><option>lb</option></select></label></div><button data-act="import">Import</button></details>`;
const calendar = () => {
  const n = {}; for (const s of sets) if (s.e !== 'W') n[s.d] = (n[s.d] || 0) + 1; for (const g in visits) for (const d of visits[g]) n[d] ||= 1;
  const W = 26, t = new Date(), mon = new Date(t.getFullYear(), t.getMonth(), t.getDate() - (t.getDay() + 6) % 7 - (W - 1) * 7), today = dayOf(); let h = '', wk = [];
  for (let i = 0; i < W * 7; i++) { const d = dayOf(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i)), c = n[d] || 0; if (i % 7 === 0) wk.push(0); if (c) wk[wk.length - 1]++; h += d > today ? '<i class="f"></i>' : `<i ${c ? `data-cal="${d}" ` : ''}class="l${c ? Math.min(3, Math.ceil(c / 6)) : 0}" title="${niceDay(d)}: ${c} ${c === 1 ? 'set' : 'sets'}"></i>`; }
  /* Counted from every day on record, not just the weeks drawn. */
  const on = new Set(Object.keys(n).filter(d => d <= today).map(d => { const x = parseDay(d); return dayOf(new Date(x.getFullYear(), x.getMonth(), x.getDate() - (x.getDay() + 6) % 7)); })); let k = on.has(dayOf(monday())) ? 0 : 1, run = 0; while (on.has(dayOf(monday(k)))) { run++; k++; }
  const month = Object.keys(n).filter(d => d.slice(0, 7) === today.slice(0, 7)).length;
  return { h, t: `${month} training ${month === 1 ? 'day' : 'days'} this month${run > 1 && !P.aim ? `, ${run} weeks in a row` : ''}` };
};
/* Reads this page's own CSV and exports from Strong and Hevy, comma or semicolon separated. */
const parseCsv = (txt, gym, u) => {
  const sep = (txt.split('\n')[0].match(/;/g) || []).length > (txt.split('\n')[0].match(/,/g) || []).length ? ';' : ',', rows = [[]]; let c = '', q = false;
  for (let i = 0; i < txt.length; i++) { const k = txt[i]; if (q) { if (k === '"') { if (txt[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += k; } else if (k === '"') q = true; else if (k === sep) { rows[rows.length - 1].push(c); c = ''; } else if (k === '\n') { rows[rows.length - 1].push(c); c = ''; rows.push([]); } else if (k !== '\r') c += k; }
  rows[rows.length - 1].push(c);
  const H = rows.shift().map(h => h.trim().toLowerCase()), at = (...l) => { for (const n of l) { const i = H.findIndex(h => h === n || h.startsWith(n + ' (')); if (i >= 0) return i; } return -1; };
  const I = { d: at('date', 'start_time'), x: at('exercise', 'exercise name', 'exercise_title'), w: at('weight_kg', 'weight_lbs', 'weight'), r: at('reps'), g: at('outlet'), k: at('effort', 'set_type', 'rpe'), n: at('note', 'notes', 'exercise_notes'), wu: at('weight unit'), p: at('superset', 'superset_id'), s: at('seconds', 'duration_seconds'), km: at('distance_km', 'distance_miles', 'distance_meters', 'distance'), ku: at('distance unit'), inc: at('incline'), lv: at('level'), o: at('set order') };
  if (I.d < 0 || I.x < 0 || I.r < 0) return null;
  const lbs = H[I.w]?.includes('lb') || (u === 'lb' && !H[I.w]?.includes('kg')), norm = t => t.toLowerCase().replace(/[^a-z]+/g, ' ').trim(), flip = t => { const m = t.match(/^(.*?)\s*\((.*?)\)\s*$/); return m ? [m[1], m[2] + ' ' + m[1], m[1] + ' ' + m[2]] : [t]; };
  const names = {}; for (const k in EX) names[norm(EX[k][0])] = k; const ALIAS = { 'bench press barbell': 'bench', 'squat barbell': 'squat', 'deadlift barbell': 'deadlift', 'overhead press barbell': 'ohp', 'lat pulldown cable': 'pulldown', 'pull up': 'pullup', 'bent over row barbell': 'row', 'bench press dumbbell': 'dbbench', 'shoulder press dumbbell': 'dbpress', 'lateral raise dumbbell': 'lateral', 'bicep curl dumbbell': 'dbcurl', 'bicep curl barbell': 'curl', 'triceps pushdown cable': 'pushdown', 'romanian deadlift barbell': 'rdl', 'leg press machine': 'legpress', 'leg extension machine': 'legext', 'incline bench press barbell': 'incline', 'chest dip': 'dip' };
  const out = {}, custom = {}, seen = {}; let n = 0, bad = 0;
  for (const a of rows) {
    if (a.length < 3) continue; const f = i => (i < 0 ? '' : (a[i] || '').trim().replace(/^'(?=[=+\-@])/, '')), nm = f(I.x), raw = f(I.d);
    const iso = raw.match(/^(\d{4})-(\d\d)-(\d\d)/), D2 = iso ? null : new Date(raw), d = iso ? iso[0] : isNaN(D2) ? '' : dayOf(D2), sec = Math.round(+f(I.s)) || 0, r0 = +f(I.r), rr = r0 >= 1 ? r0 : sec > 0 && sec < 6e4 ? 1 : 0, w0 = f(I.w) === '' ? 0 : num(f(I.w));
    if (/rest/i.test(f(I.o))) continue;
    if (!nm || !d || !(rr >= 1) || w0 == null || w0 > 1500) { bad++; continue; }
    /* Your own name for it first, so importing the same file again lands on the same exercise. */
    let x = names[norm(nm)] || null; for (const v of flip(nm)) x ||= names[norm(v)] || null; x ||= ALIAS[norm(nm)] || null;
    if (!x) { let h = 0; for (const ch of norm(nm)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; x = 'ci' + h.toString(36); names[norm(nm)] = x; const air = /run|walk|cycl|bike|rowing|ellip|stair|tread|swim|climb|cardio|hiit|jump rope|skipping/i.test(nm), t = !(r0 >= 1) ? air ? 'cardio' : 'hold' : /barbell/i.test(nm) ? 'barbell' : /dumbbell/i.test(nm) ? 'dumbbell' : /cable/i.test(nm) ? 'cable' : 'machine', m = t === 'cardio' ? 'Cardio' : t === 'hold' ? 'Core' : /curl|tricep|bicep|skull/i.test(nm) && !/leg/i.test(nm) ? 'Arms' : /squat|leg|calf|glute|lunge|hip/i.test(nm) ? 'Legs' : /row|pull|lat|back|deadlift/i.test(nm) ? 'Back' : /shoulder|raise|delt|overhead/i.test(nm) ? 'Shoulders' : /crunch|plank|ab|core/i.test(nm) ? 'Core' : 'Chest'; custom[x] = [nm.slice(0, 40), m, t, 8, 12, 2.5]; }
    const kind = (custom[x] || EX[x])?.[2], T = sec > 0 && (kind === 'hold' || kind === 'cardio'), unitK = H[I.km]?.includes('mile') || /^mi/i.test(f(I.ku)) ? 1.609344 : H[I.km]?.includes('meter') || /^m$|^meter/i.test(f(I.ku)) ? .001 : 1, km = T && kind === 'cardio' ? +((num(f(I.km)) || 0) * unitK).toFixed(3) : 0; if (!T && !(r0 >= 1)) { bad++; continue; }
    const w = +((/lb/i.test(f(I.wu)) || (lbs && I.wu < 0) ? w0 / LB : w0)).toFixed(3), on = f(I.g), g = Object.values(byId).find(o => o.name.toLowerCase() === on.toLowerCase() || o.id === on)?.id || gym, key = [d, x, w, rr, ...(T ? [sec] : [])].join('_'); seen[key] = (seen[key] || 0) + 1;
    const e = f(I.k), id = ('i' + key + '_' + seen[key]).replace(/\./g, 'p'); (out['m-' + d.slice(0, 7)] ||= {})[id] = { t: +parseDay(d) + n, d, g, x, w, r: Math.round(rr), e: /warm|^w$/i.test(e) ? 'W' : /^([6-9]|10)$/.test(e) ? e : '', n: f(I.n).slice(0, 120), ...(T ? { s: sec, ...(km > 0 && km < 1000 ? { km } : {}), ...(num(f(I.inc)) ? { inc: num(f(I.inc)) } : {}), ...(num(f(I.lv)) ? { lv: num(f(I.lv)) } : {}) } : {}), ...(f(I.p) ? { p: (/^\d{1,3}$/.test(f(I.p)) ? d + '_' : '') + f(I.p).replace(/[^\w-]/g, '').slice(0, 28) } : {}) }; n++;
  }
  return { out, custom, n, bad };
};
/* Whole workouts, newest first. Tapping a calendar square opens that day. */
let dayN = 5; const openDays = new Set();
const dayCard = (d, l) => {
  const work = l.filter(s => s.e !== 'W'), at = [...new Set(l.map(s => byId[s.g]?.name).filter(Boolean))].join(', '), pbs = work.filter(s => s.pb).length, ts = l.map(s => s.t).filter(Boolean), mins = Math.round((Math.max(...ts) - Math.min(...ts)) / 6e4), live = l.some(s => dayOf(new Date(s.t)) === s.d);
  const ppl = user && F.me ? Object.keys(P.with || {}).filter(k => k.startsWith(d + '|') && together(k.slice(11), d)).map(k => k.slice(11)) : [];
  return `<details class="day" id="day-${d}" data-day="${d}" ${openDays.has(d) ? 'open' : ''}><summary><b>${parseDay(d).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</b>${pbs ? ` <span class="pb">${plural(pbs, 'PB')}</span>` : ''}<small>${[at + withText(names(ppl)), ...tally(work), live && mins > 4 && mins < 300 ? mins + ' min' : '', F.me && P.hide?.[d] ? 'hidden from friends' : ''].filter(Boolean).map(esc).join(', ')}</small></summary>${openDays.has(d) ? todayGroups(l) + '<div class="btns dayb">' + (work.length ? `<button class="ghost" data-act="run" data-id="day:${d}">Repeat this workout</button>` : '') + (F.me ? `<button class="ghost" data-act="hideday" data-id="${d}">${P.hide?.[d] ? 'Show to friends' : 'Hide from friends'}</button>` : '') + '</div>' : ''}</details>`;
};
const workouts = () => {
  const m = new Map(); for (const s of sets) m.has(s.d) ? m.get(s.d).push(s) : m.set(s.d, [s]);
  const days = [...m.keys()].sort().reverse(); while (dayN < days.length && [...openDays].some(d => days.indexOf(d) >= dayN)) dayN += 10;
  return `<h2>Workouts</h2>${days.slice(0, dayN).map(d => dayCard(d, m.get(d))).join('')}${days.length > dayN ? '<button class="ghost" data-act="days">Show older workouts</button>' : ''}`;
};
let tab = 'all', px = null, pg = '', bg = '', allBests = false, histN = 5, range = 0, progN = -1;
/* One list for what counts everywhere, and one outlet at a time for its machines. */
const bests = used => {
  const free = used.filter(k => !spot(k) && !timed(k)), long = used.filter(timed), kit = used.filter(spot), gs = [...new Set(sets.filter(s => s.e !== 'W' && spot(s.x)).map(s => s.g).reverse())]; if (!gs.includes(bg)) bg = gs.includes(D.gym) ? D.gym : gs[0];
  const mine = kit.filter(k => setsOf(k, bg).length), cap = l => allBests ? l : l.slice(0, 8), stall = (k, g) => target(k, g)?.stall ? '<small class="stall">No gain in 3 sessions</small>' : '', link = (k, g) => `<a href="#exercise" data-act="see" data-id="${esc(k + (g === undefined ? '' : '|' + g))}">${esc(EX[k]?.[0] || k)}</a>`;
  return (free.length ? `<h2>Free weight and bodyweight bests</h2><table class="bst"><thead><tr><th>Exercise</th><th>Best set</th><th>Where</th></tr></thead><tbody>${cap(free).map(k => { const t = top(byEx[k]); return `<tr><td>${link(k)}</td><td><b>${lift(t)}</b>${stall(k, t.g)}</td><td>${esc(gymName(t.g))}<small>${niceDay(t.d)}</small></td></tr>`; }).join('')}</tbody></table>` : '')
    + (kit.length ? `<h2${free.length ? ' style="margin-top:36px"' : ''}>Machine and cable bests</h2><p class="quiet" style="margin-bottom:12px">Machines differ between outlets, so each outlet has its own.</p><label class="pick">Outlet<select id="p-bg">${gs.map(g => `<option value="${esc(g)}" ${g === bg ? 'selected' : ''}>${esc(gymName(g))}</option>`).join('')}</select></label><table class="bst" id="kit"><thead><tr><th>Exercise</th><th>Best set</th><th>When</th></tr></thead><tbody>${cap(mine).map(k => { const t = top(setsOf(k, bg)); return `<tr><td>${link(k, bg)}</td><td><b>${lift(t)}</b>${stall(k, bg)}</td><td>${niceDay(t.d)}</td></tr>`; }).join('')}</tbody></table>` : '')
    + (long.length ? `<h2${free.length || kit.length ? ' style="margin-top:36px"' : ''}>Cardio and holds</h2><table class="bst air" id="long"><thead><tr><th>Exercise</th><th>Longest</th><th>Where</th></tr></thead><tbody>${cap(long).map(k => { const t = top(byEx[k]); return `<tr><td>${link(k)}</td><td><b>${lift(t)}</b></td><td>${esc(gymName(t.g))}<small>${niceDay(t.d)}</small></td></tr>`; }).join('')}</tbody></table>` : '')
    + (Math.max(free.length, mine.length, long.length) > 8 ? `<button class="ghost" style="margin-top:14px" data-act="allbests">${allBests ? 'Show fewer' : 'Show all bests'}</button>` : '');
};
const goalKey = () => spot(px) ? px + '|' + pg : px, goalOf = () => P.goals?.[goalKey()] ?? P.goals?.[px];
const seg = () => `<nav class="seg" aria-label="Me">${[['me', 'all', 'Overview'], ['bests', 'bests', 'Bests'], ['settings', 'set', 'Settings']].map(([h, k, t]) => `<a href="#${h}" ${k === tab || k === 'bests' && tab === 'one' ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
/* Monday to Sunday, against your own target. */
const weekBox = () => { const days = Object.fromEntries([...myDays()].map(d => [d, 1])), o = { days, aim: P.aim || 0, run: mine7() }; return `<h2 class="sub">This week</h2><div id="fr-me"><div class="wkb">${dots(o)}<small>${aimText(o, week().filter(d => days[d]).length)}</small></div>${cheersMe()}<div class="aim"><label for="fr-aim">Your weekly target</label><select id="fr-aim"><option value="0">None</option>${[1, 2, 3, 4, 5, 6, 7].map(n => `<option value="${n}" ${P.aim === n ? 'selected' : ''}>${plural(n, 'day')}</option>`).join('')}</select></div></div>`; };
const settings = () => {
  const opt = (l, v) => l.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join(''), theme = LS.get('aft-theme');
  return `<div class="band">${seg()}<h1>Settings</h1><div style="margin-top:24px">${SAVE()}</div></div>
  <div class="band" style="padding-top:0"><h2>Preferences</h2><div class="form prefs"><label>Home outlet<span class="fs"><select id="me-gym">${gymOptions(P.home).replace('Choose your outlet', 'None')}</select><button type="button" class="fsb" data-act="find" data-id="me-gym" tabindex="-1" aria-hidden="true"></button></span></label><div class="row"><label>Units<select id="me-u">${opt([['kg', 'kg'], ['lb', 'lb']], unit())}</select></label><label>Appearance<select id="me-t">${opt([['', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']], theme || '')}</select></label></div></div></div>
  <div class="band pale folds">${!user || !cloud?.on ? '' : F.me ? alertsBox() + PRIV() : F.on ? '<div class="fold"><h2>Friends</h2><p class="quiet">Pick a username to train with friends.</p><div class="btns"><button class="go" data-act="gofriends">Pick a username</button></div></div>' : ''}${(h => h ? `<div class="fold">${h}</div>` : '')(ADDHOME())}<div class="fold">${DATA()}</div></div>`;
};
const PRIV = () => `<details class="fold" id="fo-priv"><summary>Username, privacy and what friends see</summary>${CAN}<details id="chname"><summary>Change your username</summary>${nameForm('New username', 'Change username')}</details><label class="check"><input type="checkbox" id="f-hid" ${F.hid ? '' : 'checked'}>Let people find me by username</label><p class="quiet">When this is off, only your invite link can add you. Friends you have stay.</p><details id="fo-link"><summary>Get a new invite link</summary><p class="quiet">Anyone who opens your link can become your friend. If it reached someone it shouldn’t have, get a new one and the old one stops working.</p><button class="ghost" data-act="newlink">Get a new link</button></details></details>`;
const progress = () => {
  const v = $('v-progress'), f = document.activeElement; if (v.contains(f) && f.matches('input:not([type=checkbox]),textarea,select')) return;
  if (v.dataset.tab === tab && (v.querySelector('#b-in')?.value || v.querySelector('#i-csv')?.value || v.querySelector('#f-name')?.value || v.querySelector('#a-mail')?.value && !user)) { if (Object.keys(byEx).length === progN) return; } progN = Object.keys(byEx).length; v.dataset.tab = tab;
  if (tab === 'set') { redraw(v, settings()); return; }
  const used = Object.keys(byEx).sort((a, b) => byEx[b].length - byEx[a].length), title = F.me ? '@' + esc(F.me.name) : 'Me';
  if (!used.length && (waiting || user && !ready && !stuck)) { v.innerHTML = `<div class="band">${seg()}<h1>${title}</h1><p class="quiet" style="margin-top:16px">Loading your lifts…</p></div>`; return; }
  if (!used.length) { v.innerHTML = `<div class="band">${seg()}<h1>${title}</h1>${tab === 'all' && user ? weekBox() : ''}<div class="empty" style="margin-top:24px"><h3>Your progress starts with one set</h3><p>Once you log, this is where you’ll find your calendar, your workouts, and your best at every exercise with a chart of how it grew.</p><div class="btns"><button class="go" data-act="golog">Log your first set</button>${cloud?.on && !user ? '<button class="ghost" data-act="safe">Sign in</button>' : ''}<button class="ghost" data-act="demo">Look around with sample lifts</button></div></div></div>`; return; }
  if (!byEx[px]) px = used[0];
  const at = spot(px), places = at ? placesOf(px) : []; if (at && !places.includes(pg)) pg = places[0];
  const all = setsOf(px, pg), b = top(all), ss = sessions(px, pg), first = top(ss[0]), T = all.some(s => s.s), C = T && isCardio(px), body = T || !all.some(s => s.w), val = s => T ? C ? +((s.s || 0) / 60).toFixed(1) : s.s || 0 : body ? s.r : e1(s.w, s.r);
  const goal = goalOf(), hv = all.reduce((a, s) => s.w > a.w || (s.w === a.w && s.r > a.r) ? s : a), gain = val(b) - val(first);
  /* The last seven days against the seven before. */
  const ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return dayOf(d); }, w0 = ago(6), w1 = ago(13), wkNow = sets.filter(s => s.d >= w0 && s.e !== 'W'), wkOld = sets.filter(s => s.d >= w1 && s.d < w0 && s.e !== 'W');
  const per = l => { const o = {}; for (const s of l) { const m = EX[s.x]?.[1] || 'Other'; o[m] = (o[m] || 0) + 1; } return o; }, vol = per(wkNow), old = per(wkOld), nd = l => new Set(l.map(s => s.d)).size, kg = l => Math.round(show(kgs(l))).toLocaleString();
  const bw = lastBw(), cal = calendar();
  const mx = Math.max(1, ...Object.values(vol)), open = gyms.filter(g => (!g.soon && !g.unsure) || nVisits(g.id)), been = gyms.filter(g => nVisits(g.id)), regs = [...new Set(gyms.map(g => g.region).filter(Boolean))].sort();
  const pick = first => `<label>${first ? 'Find an exercise' : 'Exercise'}<span class="fs"><select id="p-ex">${first ? '<option value="">Choose an exercise</option>' : ''}${used.map(k => `<option value="${esc(k)}" ${!first && k === px ? 'selected' : ''}>${esc(EX[k]?.[0] || k)}</option>`).join('')}</select><button type="button" class="fsb" data-act="find" data-id="p-ex" tabindex="-1" aria-hidden="true"></button></span></label>`;
  if (tab === 'bests') { v.innerHTML = `<div class="band">${seg()}<h1>Bests</h1><p class="quiet" style="margin:8px 0 18px">Tap an exercise for its chart and every session.</p><div class="pick">${pick(1)}</div><div style="margin-top:32px">${bests(used)}</div></div>`; return; }
  if (tab === 'all') {
    const dd = new Set(sets.map(s => s.d)), d0 = [...dd].sort()[0];
    v.innerHTML = `<div class="band">${seg()}<h1>${title}</h1><p class="quiet" style="margin-top:8px">${plural(dd.size, 'workout')} since ${parseDay(d0).toLocaleDateString('en-SG', { month: 'long', year: 'numeric' })}</p>${weekBox()}
    <h2 class="sub">Last 7 days</h2><dl class="stats" style="margin-top:16px">${[['Training days', nd(wkNow), nd(wkOld)], ['Working sets', strength(wkNow), strength(wkOld)], ['Lifted, ' + unit(), kg(wkNow), kg(wkOld)], ...(aerobic(sets) ? [['Cardio, minutes', Math.round(aerobic(wkNow) / 60), Math.round(aerobic(wkOld) / 60)]] : []), ['Personal bests', wkNow.filter(s => s.pb).length, wkOld.filter(s => s.pb).length]].map(([t, n, o]) => `<div><dt>${t}</dt><dd>${n}<small>${o} the week before</small></dd></div>`).join('')}</dl></div>
  <div class="band" style="padding-top:0"><h2>${cal.t}</h2><div class="cal" role="img" aria-label="${cal.t}. Stronger colour means more sets. The same days are listed below.">${cal.h}</div><p class="quiet" style="margin-top:10px">Each column is a week, Monday at the top. Stronger colour means more sets. Tap a day to open it below.</p><div id="days">${workouts()}</div></div>
  <div class="band pale two"><div><h2>Sets per muscle, last 7 days</h2><div class="bars">${MUSCLES.map(m => `<div><span>${m}</span><i style="width:${(vol[m] || 0) / mx * 100}%"></i><span>${plural(vol[m] || 0, 'set')}<small>${old[m] || 0} before</small></span></div>`).join('')}</div></div>
    <div><h2>Outlets visited: ${been.length} of ${open.length}</h2><div class="bars">${regs.map(r => { const a = open.filter(g => g.region === r), n = a.filter(g => nVisits(g.id)).length; return `<div><span>${esc(r)}</span><span class="trk"><i style="width:${n / a.length * 100}%"></i></span><span>${n} of ${a.length}</span></div>`; }).join('')}</div></div></div>
  <div class="band"><div><h2>Bodyweight</h2><p>${bw ? `<b class="big num">${wt(bw.v)}</b> on ${niceDay(bw.d)}${bw.n > 1 ? `, ${bw.v >= bw.first ? 'up' : 'down'} ${wt(Math.abs(bw.v - bw.first))} since you started tracking` : ''}. Each exercise’s page shows your max against it.` : 'Add your bodyweight to see how strong you are for your size.'}</p><div class="row bwrow"><label>Today (${unit()})<input id="p-bw" inputmode="decimal" placeholder="${bw ? show(bw.v) : unit() === 'lb' ? 160 : 72}"></label><button data-act="bw">Save</button></div></div></div>`;
    return;
  }
  v.innerHTML = `<div class="band">${seg()}<p><a class="back" href="#bests">All bests</a></p><h1 style="margin-top:8px">${esc(EX[px]?.[0] || px)}</h1>
    <div class="row pick" style="margin-top:18px">${pick()}${at ? `<label>Outlet<select id="p-at">${places.map(g => `<option value="${esc(g)}" ${g === pg ? 'selected' : ''}>${esc(gymName(g))}</option>`).join('')}</select></label>` : ''}<label>Period<select id="p-range"><option value="0">All time</option><option value="90">Last 90 days</option><option value="365">Last year</option></select></label></div>
    <dl class="stats" style="margin-bottom:26px"><div><dt>${T ? 'Longest' : 'Best set'}</dt><dd>${T && C ? span(b.s || 0) : lift(b)}<small>${niceDay(b.d)}, ${esc(byId[b.g]?.name || 'unknown outlet')}</small></dd></div>${body ? '' : `<div><dt>Estimated one-rep max</dt><dd>${Math.round(show(val(b)))} ${unit()}<small>${bw ? (val(b) / bw.v).toFixed(2) + '× bodyweight, ' : ''}Epley formula</small></dd></div><div><dt>Heaviest lifted</dt><dd>${wt(hv.w)}<small>for ${hv.r}, ${niceDay(hv.d)}</small></dd></div>`}${C && all.some(s => s.km) ? (f => `<div><dt>Furthest</dt><dd>${+f.km.toFixed(2)} km<small>${lift(f)}, ${niceDay(f.d)}</small></dd></div>`)(all.reduce((q, s) => (s.km || 0) > (q.km || 0) ? s : q)) : ''}<div><dt>Since your first session</dt><dd>${gain >= 0 ? '+' : '−'}${T ? C ? +Math.abs(gain).toFixed(1) + ' min' : mmss(Math.abs(gain)) : body ? Math.abs(gain) + ' reps' : Math.abs(Math.round(show(gain))) + ' ' + unit()}<small>${ss.length} ${ss.length === 1 ? 'session' : 'sessions'}</small></dd></div></dl>
    <h3>${T ? C ? 'Minutes each session' : 'Longest hold each session, seconds' : body ? 'Best reps each session' : 'Best estimated max each session, ' + unit()}</h3><div class="chart"><svg id="chart" role="img" aria-label="Line chart. The sessions are listed below."></svg><div id="tip" hidden></div></div>
    ${body ? '' : `<label class="pick" style="margin-top:14px">Goal max (${unit()})<input id="p-goal" inputmode="decimal" value="${goal ? show(goal) : ''}" placeholder="Draws a line to chase"></label>`}</div>
  ${places.length > 1 ? `<div class="band" style="padding-top:0"><h2>Your best at each outlet</h2><p class="quiet">Not a ranking. The same weight can feel different on another outlet’s machine.</p><table class="bst pick"><tbody>${places.map(g => { const t = top(setsOf(px, g)); return `<tr><td>${g === pg ? `<b>${esc(gymName(g))}</b>` : `<a href="#exercise" data-act="see" data-id="${esc(px + '|' + g)}">${esc(gymName(g))}</a>`}</td><td><b>${lift(t)}</b></td><td>${niceDay(t.d)}</td></tr>`; }).join('')}</tbody></table></div>` : ''}
  <div class="band two" style="padding-top:0"><div><h2>Sessions</h2>${ss.slice(-histN).reverse().map(l => `<div class="exg"><div><h3>${niceDay(l[0].d)}</h3><a class="quiet" href="#outlet-${esc(l[0].g)}">${esc(byId[l[0].g]?.name || 'Unknown outlet')}</a></div>${l.map(s => setRow(s)).join('')}</div>`).join('')}${ss.length > histN ? '<button class="ghost" data-act="hist">Show older sessions</button>' : ''}</div>
    ${body ? '' : `<div><h2>Best at each rep count</h2><table><thead><tr><th>Reps</th><th>Lifted</th><th>Estimated</th></tr></thead><tbody>${[1, 3, 5, 8, 10, 12].map(n => { const l = all.filter(s => s.r >= n && s.w).sort((a, q) => q.w - a.w)[0]; return `<tr><td>${n}</td><td>${l ? `<b>${wt(l.w)}</b><small>${niceDay(l.d)}</small>` : 'Not yet'}</td><td>${wt(Math.floor((n === 1 ? val(b) : val(b) / (1 + n / 30)) / 1.25) * 1.25)}</td></tr>`; }).join('')}</tbody></table></div>`}</div>`;
  $('p-range').value = range; drawChart();
};
const drawChart = () => {
  const c = $('chart'); if (!c || !byEx[px]) return;
  const tm = setsOf(px, pg).some(s => s.s), C = tm && isCardio(px), body = tm || !setsOf(px, pg).some(s => s.w), from = range ? dayOf(new Date(Date.now() - range * 864e5)) : '';
  const pt = sessions(px, pg).filter(l => l[0].d >= from).map(l => { const s = top(l); return { s, l, t: +parseDay(s.d), v: tm ? C ? +(aerobic(l) / 60).toFixed(1) : s.s || 0 : body ? s.r : show(e1(s.w, s.r)) }; });
  const W = c.clientWidth || 700, H = 300, L = 40, R = 16, T = 26, B = 28; c.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (!pt.length) { c.innerHTML = `<text x="0" y="40">No sessions in this period.</text>`; return; }
  const goal = !body && goalOf() ? show(goalOf()) : null, vs = pt.map(p => p.v).concat(goal || []);
  let lo = Math.min(...vs), hi = Math.max(...vs); const raw = Math.max((hi - lo) / 4, body ? 1 : 1.25), mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= raw); lo = Math.floor(lo / st) * st; hi = Math.max(lo + st, Math.ceil(hi / st) * st);
  const t0 = pt[0].t, t1 = pt[pt.length - 1].t, x = t => t1 === t0 ? (L + W - R) / 2 : L + 6 + (t - t0) / (t1 - t0) * (W - L - R - 12), y = v => H - B - (v - lo) / (hi - lo) * (H - T - B);
  let s = ''; for (let v = lo; v <= hi + 1e-6; v += st) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${+v.toFixed(2)}</text>`;
  if (goal) s += `<line x1="${L}" x2="${W - R}" y1="${y(goal)}" y2="${y(goal)}" stroke="var(--ink)" stroke-dasharray="6 5"/><text class="lab" x="${L + 6}" y="${y(goal) - 7}">Goal ${goal}</text>`;
  s += `<path d="${pt.map((p, i) => (i ? 'L' : 'M') + x(p.t).toFixed(1) + ' ' + y(p.v).toFixed(1)).join('')}" fill="none" stroke="var(--p)" stroke-width="2" stroke-linejoin="round"/>`;
  const best = pt.reduce((a, p) => p.v > a.v ? p : a);
  s += pt.map(p => `<circle cx="${x(p.t)}" cy="${y(p.v)}" r="${p === best ? 7 : 4}" fill="${p === best ? 'var(--y)' : 'var(--p)'}" stroke="${p === best ? 'var(--ink)' : 'var(--bg)'}" stroke-width="2"/>`).join('');
  const bx = x(best.t); s += `<text class="lab" x="${bx}" y="${goal && y(best.v) - y(goal) < 32 && y(best.v) >= y(goal) ? bx > 190 ? y(goal) - 7 : y(best.v) + 24 : y(best.v) - 13}" text-anchor="${bx > W - 70 ? 'end' : bx < 90 ? 'start' : 'middle'}">Best ${+best.v.toFixed(1)}</text>`;
  const f = t => new Date(t).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' }); s += t1 === t0 ? `<text x="${x(t0)}" y="${H - 6}" text-anchor="middle">${f(t0)}</text>` : `<text x="${L}" y="${H - 6}">${f(t0)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${f(t1)}</text>`;
  c.innerHTML = s + `<line id="cross" y1="${T}" y2="${H - B}" stroke="var(--soft)" visibility="hidden"/>`;
  c.onpointermove = c.onpointerdown = e => { const mx = e.clientX - c.getBoundingClientRect().left, p = pt.reduce((a, q) => Math.abs(x(q.t) - mx) < Math.abs(x(a.t) - mx) ? q : a), q = x(p.t), k = $('cross'); k.setAttribute('x1', q); k.setAttribute('x2', q); k.setAttribute('visibility', 'visible'); const t = $('tip'); t.hidden = false; t.style.left = Math.max(0, Math.min(W - 180, q + (q > W / 2 ? -192 : 12))) + 'px'; t.innerHTML = `<b>${lift(p.s)}</b><br>${niceDay(p.s.d)}<br>${esc(byId[p.s.g]?.name || '')}`; };
  c.onpointerleave = () => { $('tip').hidden = true; $('cross')?.setAttribute('visibility', 'hidden'); };
};

/* ---------- sample lifts, in memory only ---------- */
const sample = () => {
  const o = { profile: { unit: unit(), visits: {}, goals: { bench: 90 }, bw: { [dayOf(new Date(Date.now() - 60 * 864e5))]: 71, [dayOf()]: 73.5 } } }, gs = gyms.filter(g => g.lat), pick = [0, .21, .43, .7].map(f => gs[Math.floor(f * gs.length)].id); o.profile.home = pick[0]; o.profile.fav = { [pick[0]]: 1 };
  const plan = [[['bench', 60, 5], ['ohp', 35, 5], ['pushdown', 20, 10]], [['squat', 80, 5], ['legpress', 120, 8], ['legcurl', 35, 10]], [['deadlift', 100, 3], ['pulldown', 45, 8], ['pullup', 0, 5]]]; let n = 0;
  for (let i = 32; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i * 2 - 1); const day = dayOf(d), wk = Math.floor((32 - i) / 3), g = pick[i % 7 === 0 ? 1 : i % 9 === 0 ? 2 : i % 13 === 0 ? 3 : 0], k = 'm-' + day.slice(0, 7); (o[k] ||= { sets: {} });
    for (const [x, w, r] of plan[(32 - i) % 3]) { const R = rule(x), span = R.hi - R.lo + 1, up = Math.floor(wk / 2), rep = R.lo + (wk % 2 ? Math.min(span - 1, 3) : 1); for (let j = 0; j < 3; j++) o[k].sets['s' + n++] = { t: +d + n, d: day, g, x, w: w ? w + up * R.inc : 0, r: w ? Math.max(1, rep - (j === 2 ? 1 : 0)) : r + Math.floor(wk / 2) - (j === 2 ? 1 : 0), e: j === 2 ? '9' : '8', n: '' }; } }
  return o;
};

/* ---------- friends ---------- */
/* Needs an account. me: what friends see of you, or null before you choose a username. links: requests and friendships.
   seen: what each friend shows you. Everything in links and seen was written by other people, so it is checked before use. */
const F = { on: false, me: null, links: [], seen: {}, offs: {}, err: '', sent: '', off: null, t: 0 };
let palId = null;
const NAME = /^[a-z][a-z0-9_]{2,19}$/;
const nameOf = l => { const u = l.users.find(i => i !== user?.uid), n = F.seen[u]?.name || l.names?.[u]; return NAME.test(n) ? n : 'someone'; };
const other = l => l.users.find(i => i !== user?.uid);
const pals = () => F.links.filter(l => l.ok === true && !l.wait).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
const asks = () => F.links.filter(l => !l.ok && !l.no && l.from !== user?.uid);
const DAY = /^\d{4}-\d\d-\d\d$/;
const checked = d => {
  if (!d || !NAME.test(d.name)) return null;
  const o = { name: d.name, days: {}, bests: {} }, n = (v, m) => Number.isFinite(v) && v >= 0 && v <= m ? v : 0, e = isObj(d.days?.extra) ? d.days.extra : {}, tags = l => (Array.isArray(l) ? l : []).filter(i => /^[A-Za-z0-9]{6,128}\|\d{4}-\d\d-\d\d$/.test(i)).slice(0, 200);
  o.months = {}; for (const k of Object.keys(isObj(e.months) ? e.months : {}).slice(0, 4)) if (/^\d{4}-\d\d$/.test(k) && Number.isInteger(e.months[k]) && e.months[k] >= 0 && e.months[k] <= 31) o.months[k] = e.months[k];
  o.plans = (Array.isArray(e.plans) ? e.plans : []).filter(v => isObj(v) && /^[a-z0-9]{6,30}$/.test(v.i) && Number.isInteger(v.at) && v.at > Date.now() - KEPT && v.at < Date.now() + 15 * 864e5).slice(0, 16).map(v => ({ i: v.i, g: str(v.g, 40), at: v.at, w: str(v.w, 40) }));
  o.spots = (Array.isArray(e.spots) ? e.spots : []).filter(v => isObj(v) && Object.hasOwn(BASE, v.x) && typeof v.g === 'string' && n(v.r, 999)).slice(0, 80).map(v => ({ x: v.x, g: str(v.g, 40), w: n(v.w, 1500), r: v.r }));
  o.going = (Array.isArray(e.going) ? e.going : []).filter(k => /^[A-Za-z0-9]{6,128}\|[a-z0-9]{6,30}$/.test(k)).slice(0, 40);
  Object.assign(o, { push: Array.isArray(e.push) && e.push.length > 0, mute: Array.isArray(e.mute) ? e.mute.map(i => str(i, 10)) : [] });
  Object.assign(o, { cheers: tags(e.cheers), nudges: tags(e.nudges), aim: n(e.aim, 7), run: isObj(e.run) && DAY.test(e.run.d) ? { d: e.run.d, n: n(e.run.n, 999) } : null });
  for (const k of Object.keys(isObj(d.days) ? d.days : {}).filter(k => DAY.test(k) && k <= dayOf(new Date(Date.now() + 864e5))).sort().slice(-40)) { const v = d.days[k]; if (!isObj(v)) continue;
    o.days[k] = { g: str(v.g, 40), pb: n(v.pb, 99), w: (Array.isArray(v.w) ? v.w : []).filter(i => /^[A-Za-z0-9]{6,128}$/.test(i)).slice(0, 12), x: (Array.isArray(v.x) ? v.x : []).slice(0, 30).filter(isObj).map(x => ({ n: str(x.n, 60), s: str(x.s, 600).split(',').map(s => { const m = s.match(/^(\d{1,4}(?:\.\d{1,3})?)x(\d{1,3})$/); if (m) return { w: +m[1], r: +m[2] }; const t = s.match(/^(\d{1,5})s(?:([\d.]{1,7})k)?(?:([\d.]{1,7})i)?(?:([\d.]{1,7})l)?(?:([\d.]{1,7})w)?(c?)$/); return t && +t[1] ? { s: +t[1], r: 1, km: +t[2] || 0, inc: +t[3] || 0, lv: +t[4] || 0, w: +t[5] || 0, c: t[6] ? 1 : 0 } : null; }).filter(Boolean) })).filter(x => x.s.length) }; }
  for (const k of Object.keys(isObj(d.bests) ? d.bests : {}).slice(0, 120)) { const v = d.bests[k]; /* From before machines were kept per outlet. */ if (BASE[k] && /machine|cable/.test(BASE[k][2])) continue; if (isObj(v) && n(v.r, 999)) o.bests[k] = { n: str(v.n, 60), w: n(v.w, 1500), r: v.r, d: DAY.test(v.d) ? v.d : '', ...(n(v.s, 9e4) ? { s: Math.round(v.s), km: n(v.km, 999), c: v.c ? 1 : 0 } : {}) }; }
  return o;
};
/* What friends get: the last 30 training days and best sets. Never bodyweight, notes, effort, goals or email. */
const shareable = () => {
  const hid = d => P.hide?.[d], days = {}, by = {}, pb = {}, bests = {};
  for (const s of sets) { if (s.e === 'W' || hid(s.d)) continue; const o = by[s.d] ||= { g: s.g, x: new Map() }; o.g = s.g || o.g; if (s.pb) pb[s.d] = (pb[s.d] || 0) + 1; o.x.has(s.x) ? o.x.get(s.x).push(s) : o.x.set(s.x, [s]); }
  for (const k in P.visits || {}) if (P.visits[k]) { const [g, d] = k.split('|'); if (!hid(d)) by[d] ||= { g, x: new Map() }; }
  for (const d of Object.keys(by).sort().slice(-30)) days[d] = { g: by[d].g || '', pb: pb[d] || 0, w: Object.keys(P.with || {}).filter(k => P.with[k] === true && k.startsWith(d + '|')).map(k => k.slice(11)).sort(), x: [...by[d].x].slice(0, 30).map(([x, l]) => ({ n: EX[x]?.[0] || 'Exercise', s: l.slice(0, 25).map(s => s.s > 0 ? s.s + 's' + [['km', 'k'], ['inc', 'i'], ['lv', 'l'], ['w', 'w']].map(([f, c]) => s[f] ? +(+s[f]).toFixed(3) + c : '').join('') + (cardio(s) ? 'c' : '') : +s.w.toFixed(3) + 'x' + s.r).join(',') })) };
  const spots = []; for (const x of Object.keys(byEx)) if (spot(x)) for (const g of placesOf(x)) { const l = setsOf(x, g).filter(s => !hid(s.d)); if (l.length && g) { const t = top(l); spots.push({ x, g, w: +t.w.toFixed(3), r: t.r, l: l[l.length - 1].d }); } }
  for (const x of Object.keys(byEx).filter(x => !spot(x)).sort((a, b) => byEx[b].length - byEx[a].length).slice(0, 100)) { const l = byEx[x].filter(s => !hid(s.d)); if (!l.length) continue; const t = top(l); bests[x] = { n: EX[x]?.[0] || 'Exercise', w: +t.w.toFixed(3), r: t.r, d: t.d, ...(t.s > 0 ? { s: t.s, ...(t.km ? { km: t.km } : {}), ...(cardio(t) ? { c: 1 } : {}) } : {}) }; }
  return { days, bests, spots: spots.sort((a, b) => b.l.localeCompare(a.l) || (a.x + a.g).localeCompare(b.x + b.g)).slice(0, 80) };
};
/* Weeks in a row on target. This week counts once it is reached and doesn't break the run before then. */
const monday = (n = 0) => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate() - (t.getDay() + 6) % 7 - 7 * n); };
const runOf = (has, aim) => { if (!aim) return null; let n = 0, last = ''; for (let i = 0; i < 520; i++) { const m = monday(i), c = [...Array(7)].filter((_, j) => has(dayOf(new Date(m.getFullYear(), m.getMonth(), m.getDate() + j)))).length; if (c >= aim) { n++; last ||= dayOf(m); } else if (i) break; } return n ? { d: last, n } : null; };
const myDays = () => { const t = new Set(); for (const s of sets) if (s.e !== 'W' && !P.hide?.[s.d]) t.add(s.d); for (const k in P.visits || {}) { const d = k.split('|')[1]; if (P.visits[k] && !P.hide?.[d]) t.add(d); } return t; };
const mine7 = () => { const t = myDays(); return runOf(d => t.has(d), P.aim); };
/* Days trained per month, this one and the last. Sent as totals because the workouts friends get only go back 30 training days. */
const month = (n = 0) => { const t = new Date(); return dayOf(new Date(t.getFullYear(), t.getMonth() - n, 1)).slice(0, 7); };
const myMonths = () => { const t = [...myDays()], o = {}; for (const m of [month(1), month()]) o[m] = t.filter(d => d.startsWith(m)).length; return o; };
const inMonth = (o, m) => o.months?.[m] ?? Object.keys(o.days).filter(d => d.startsWith(m)).length;
const monthName = m => parseDay(m + '-01').toLocaleDateString('en-SG', { month: 'long' });
/* What goes out: the workouts, plus your weekly target and the cheers and nudges you gave lately. They ride inside days, which older copies of the app skip. */
const outgoing = () => { const s = shareable(), ago = n => dayOf(new Date(Date.now() - n * 864e5)); return { bests: s.bests, days: { ...s.days, extra: { spots: s.spots, aim: P.aim || 0, run: mine7(), months: myMonths(), plans: live(P.plans).filter(([, v]) => !v.p).slice(0, 16).map(([i, v]) => ({ i, g: v.g, at: v.at, w: v.w || '' })), going: live(P.going).filter(([, v]) => !v.p).map(([k]) => k), ...(devices().length ? { push: devices(), mute: Object.keys(ALERTS).filter(k => P.mute?.[k]) } : {}), cheers: Object.keys(P.cheer || {}).filter(k => P.cheer[k] && k.split('|')[1] >= ago(14)).sort(), nudges: Object.keys(P.nudge || {}).filter(k => P.nudge[k] >= ago(2)).map(k => k + '|' + P.nudge[k]).sort() } } }; };
const sig = v => JSON.stringify(v, (k, o) => isObj(o) ? Object.fromEntries(Object.keys(o).sort().map(i => [i, o[i]])) : o);
/* Sends an update a few seconds after you stop changing things, and only when what friends would see is different. */
/* Everything that changes what friends see can also change the reminders, so they go together. */
const shareNow = () => Promise.resolve(publishNow()).then(syncReminders);
const publishNow = () => {
  renew();
  clearTimeout(F.t); F.t = 0; if (!user || !F.me || F.wait || demo || mode !== 'db' || !ready) return;
  const s = outgoing(), k = sig(s); if (k === F.sent) return;
  const first = !F.sent; F.sent = k; if (first && k === sig({ days: F.me.days, bests: F.me.bests })) return;
  return cloud.friends.publish(user.uid, { name: F.me.name, at: Date.now(), ...s }).catch(() => { F.sent = ''; });
};
const shareSoon = () => { if (!F.me) return; clearTimeout(F.t); F.t = setTimeout(shareNow, 8000); };
document.addEventListener('visibilitychange', () => { if (document.hidden && F.t) shareNow(); });
const meet = u => {
  F.off?.(); F.offp?.(); F.offp = null; F.priv = null; for (const k in F.offs) F.offs[k](); clearTimeout(F.t); Object.assign(F, { on: false, me: null, links: [], seen: {}, offs: {}, err: '', sent: '', off: null, t: 0, wait: false, code: '', hid: false, renewed: false });
  if (!u || !cloud?.friends) { badge(); return; }
  const again = () => { badge(); if (view === 'log') crew(); if (view === 'gym' || view === 'friends' || view === 'friend' || view === 'progress' && ['all', 'set'].includes(tab)) refresh(); };
  /* Older rules don't know about these. Everything else carries on without them. */
  F.offp = cloud.friends.plans(u.uid, l => { const o = {}; for (const d of l) { const ids = v => (Array.isArray(v) ? v : []).filter(i => /^[A-Za-z0-9]{6,128}$/.test(i)).slice(0, 20); if (/^[a-z0-9]{6,30}$/.test(d.i) && Number.isInteger(d.at)) o[d.i] = { i: d.i, by: str(d.by, 128), to: ids(d.to), in: ids(d.in), g: str(d.g, 40), at: d.at, w: str(d.w, 40) }; if (d.by === u.uid && d.at < Date.now() - 2 * 864e5) cloud.friends.uninvite(d.i).catch(() => {}); } F.priv = o; again(); tell(); }, () => { F.priv = null; });
  F.off = cloud.friends.watch(u.uid, (me, cached) => { /* A late answer from before a name was saved can say there is none. */ if (!me && (cached || F.me)) return; const had = F.me; F.me = me; F.on = true; F.err = ''; if (me && !F.sent) shareSoon(); if (me && !had) mine(); renew(); showStatus(); if (!me && F.fresh === view) { F.fresh = false; go('friends'); return; } F.fresh = false; again(); }, l => {
    F.links = l.filter(i => Array.isArray(i.users) && i.users.includes(u.uid));
    const now = new Set(pals().map(other));
    for (const id of now) F.offs[id] ||= cloud.friends.see(id, d => { const was = F.seen[id]; F.seen[id] = checked(d); noteMove(id, was, F.seen[id]); again(); tell(); }, () => { delete F.offs[id]; });
    for (const id in F.offs) if (!now.has(id)) { F.offs[id](); delete F.offs[id]; delete F.seen[id]; }
    again();
  }, e => { F.err = e?.code || 'error'; again(); });
};
/* Your own invite code and whether you can be found, fetched once. */
const mine = async () => { const u = user?.uid, n = F.me.name; try { F.hid = !!(await cloud.friends.find(n))?.hidden; } catch {} try { const c = await cloud.friends.code(u); if (user?.uid === u) F.code = c; } catch {} if (view === 'friends' || view === 'progress') refresh(); };
const badge = () => { const n = F.me ? asks().length + claims().length + openPlans().length + toFinish().length + news().length : 0, b = $('navn'); b.hidden = !n; b.textContent = n; $('navf').setAttribute('aria-label', n ? `Friends, ${n} new` : 'Friends'); };
/* Cheers and nudges from friends. Which ones you've seen is kept on this device. */
const who = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || '';
const cheered = d => pals().map(other).filter(id => F.seen[id]?.cheers.includes(user.uid + '|' + d)).map(id => '@' + F.seen[id].name);
const trained = (from, o) => Object.keys((o || shareable()).days).some(d => d >= from);
const nudged = () => { const y = dayOf(new Date(Date.now() - 864e5)), o = []; for (const l of pals()) { const id = other(l), k = F.seen[id]?.nudges.find(k => k.startsWith(user.uid + '|') && k.split('|')[1] >= y); if (k && !trained(k.split('|')[1])) o.push({ id, d: k.split('|')[1], n: '@' + F.seen[id].name }); } return o; };
const news = all => {
  if (!user || !F.me) return []; const seen = all ? [] : LS.get('aft-cheered') || [], from = dayOf(new Date(Date.now() - 7 * 864e5)), o = nudged().map(i => ({ k: i.id + '|!' + i.d, t: `${i.n} nudged you to train` }));
  for (const l of pals()) { const id = other(l); for (const c of F.seen[id]?.cheers || []) { const [u, d] = c.split('|'); if (u === user.uid && d >= from) o.push({ k: id + '|' + d, t: `@${F.seen[id].name} cheered your workout` }); } }
  for (const [i, v] of live(P.plans)) for (const id of inIds({ o: user.uid, i, p: v.p })) if (palName(id)) o.push({ k: id + '|in|' + i, t: `${palName(id)} is joining you${byId[v.g] ? ' at ' + byId[v.g].name : ''}` });
  return o.filter(i => !seen.includes(i.k));
};
const sawNews = () => { const k = news(true).map(i => i.k), old = LS.get('aft-cheered') || []; if (k.some(i => !old.includes(i))) LS.set('aft-cheered', [...new Set([...old, ...k])].slice(-300)); badge(); };
const told = new Set();
const tell = () => { const n = news().filter(i => !told.has(i.k)); n.forEach(i => told.add(i.k)); if (n.length) toast(n.length === 1 ? n[0].t : `${n.length} new things from friends`); if (view === 'friends' && !document.hidden) sawNews(); };
/* "Cheered" shows for the rest of the day you gave it, then goes. */
const cheerDay = (id, d) => { const t = P.cheer?.[id + '|' + d]; return !t ? '' : t > 1e12 ? dayOf(new Date(t)) : '1970'; };
const cheerBtn = (id, d) => { const on = cheerDay(id, d); return on && on < dayOf() ? '' : `<button class="ghost sm" data-act="cheer" data-id="${esc(id + '|' + d)}" ${on ? 'disabled' : ''}>${on ? 'Cheered' : 'Cheer'}</button>`; };
/* The workout of theirs you could cheer. One you cheered while this page is open still counts, so the list doesn't shift under your thumb:
   a cheer can't be taken back. */
const fresh = new Set(), toCheer = o => { const d = Object.keys(o.days).sort().pop(); return !o.gone && !!d && d >= dayOf(new Date(Date.now() - 2 * 864e5)) && (!P.cheer?.[o.id + '|' + d] || fresh.has(o.id + '|' + d)); };
const lately = d => d >= dayOf(new Date(Date.now() - 7 * 864e5));
/* One friend's row gets one button: cheer a recent workout, or nudge someone who has been away three days or more. */
const palBtn = o => { if (o.me || o.gone) return ''; const d = Object.keys(o.days).sort().pop(); if (d && d >= dayOf(new Date(Date.now() - 2 * 864e5))) return cheerBtn(o.id, d); if (!d) return ''; const on = P.nudge?.[o.id] === dayOf(); return `<button class="ghost sm" data-act="nudge" data-id="${esc(o.id)}" ${on ? 'disabled' : ''}>${on ? 'Nudged today' : 'Nudge'}</button>`; };
/* The month's table. Equal days share a place. For its first week, last month's winner is named too. */
const monthTable = rows => {
  const m = month(), l = rows.filter(o => !o.gone).map(o => ({ o, n: inMonth(o, m) })).sort((a, b) => b.n - a.n || a.o.name.localeCompare(b.o.name)); if (l.length < 2) return '';
  const max = Math.max(1, l[0].n), all = l.reduce((t, i) => t + i.n, 0), me = l.find(i => i.o.me), up = l.filter(i => i.n > me.n).pop(), label = o => o.me ? 'You' : '@' + o.name;
  const was = month(1), p = rows.filter(o => !o.gone).map(o => ({ o, n: inMonth(o, was) })), best = Math.max(...p.map(i => i.n)), won = new Date().getDate() <= 7 && best ? p.filter(i => i.n === best).map(i => label(i.o)) : [];
  const say = !all ? 'Nobody has trained yet. First one in takes the lead.' : up ? `${plural(up.n - me.n, 'more day')} and you catch ${label(up.o)}.` : l.filter(i => i.n === me.n).length > 1 ? 'You share the lead.' : 'You’re in the lead.';
  return `<h2 class="sub">Most days in ${monthName(m)}</h2>${won.length ? `<p class="team">${esc(who(won))} won ${monthName(was)} with ${plural(best, 'day')}.</p>` : ''}<ol class="race">${(rowOf => l.slice(0, SHOWN).map(rowOf).join('') + (l.indexOf(me) >= SHOWN ? rowOf(me) : '') + '</ol>' + (l.length > SHOWN + (l.indexOf(me) >= SHOWN) ? `<details id="fr-race" class="rest2"><summary>Show everyone</summary><ol class="race">${l.slice(SHOWN).filter(i => i !== me).map(rowOf).join('')}</ol></details>` : ''))(i => `<li class="${i.o.me ? 'me' : ''}"><span class="pos">${l.findIndex(k => k.n === i.n) + 1}</span><span class="nm">${esc(label(i.o))}</span><b>${plural(i.n, 'day')}</b><i style="width:${Math.round(i.n / max * 100)}%"></i></li>`)}<p class="quiet">${esc(say)}${all ? ` ${plural(all, 'day')} between all of you.` : ''}</p>`;
};
const aimText = (o, n) => { const r = o.run && o.run.d >= dayOf(monday(1)) ? o.run.n : 0; return o.aim ? `${n >= o.aim ? 'Target hit, ' : ''}${n} of ${plural(o.aim, 'day')}${r > 1 ? `, ${r} weeks in a row` : ''}` : ''; };
/* Weeks in a row that both of you hit your own targets, up to this week or last. */
const bothRun = o => { const a = mine7(), b = o.aim && o.run; if (!a || !b) return 0; const end = a.d < b.d ? a.d : b.d, from = r => parseDay(r.d) - (r.n - 1) * 6048e5; return end < dayOf(monday(1)) ? 0 : Math.round((parseDay(end) - Math.max(from(a), from(b))) / 6048e5) + 1; };
const bothText = o => { const n = o.me ? 0 : bothRun(o); return n > 1 ? `<p class="both">You’ve both hit your targets ${n} weeks in a row.</p>` : ''; };
/* Trained together: both people have to say so. P.with['day|uid'] is true once you have, false if you said no. */
const said = (id, d) => !!F.seen[id]?.days[d]?.w.includes(user?.uid);
const claims = () => { const o = [], held = new Set(meetups().filter(begun).flatMap(s => asked(s).map(i => dayAt(s) + '|' + i))); for (const l of pals()) { const id = other(l); for (let i = 0; i < 3; i++) { const d = dayOf(new Date(Date.now() - i * 864e5)); if (said(id, d) && P.with?.[d + '|' + id] === undefined && !held.has(d + '|' + id)) o.push({ id, d, g: F.seen[id].days[d].g, n: nameOf(l) }); } } return o; };
const mates = (id, o, d) => (o.days[d]?.w || []).map(x => id ? x === user?.uid ? P.with?.[d + '|' + id] === true && 'you' : F.seen[x]?.days[d]?.w.includes(id) && '@' + F.seen[x].name : said(x, d) && '@' + F.seen[x].name).filter(Boolean);
/* On Log: friends at the outlet you're logging at today, or training with you, and what they're lifting. It uses what their phones already share. */
const moved = {};
const noteMove = (id, a, b) => { const td = dayOf(), old = a?.days[td]?.x || [], i = a && (b?.days[td]?.x || []).findLast(x => x.s.length > (old.find(y => y.n === x.n)?.s.length || 0)); if (i) moved[id] = { d: td, n: i.n }; };
const crew = () => {
  const el = $('crew'), td = dayOf(); if (!el) return; if (!F.on || !F.me || demo || D.edit || D.d && D.d !== td) { el.innerHTML = ''; return; }
  const yes = id => P.with?.[td + '|' + id] === true, l = pals().map(p => ({ id: other(p), n: nameOf(p), v: F.seen[other(p)]?.days[td] })).filter(o => o.v && (o.v.g === D.gym || yes(o.id))).map(o => ({ ...o, all: o.v.x.flatMap(x => x.s) })).sort((a, b) => yes(b.id) - yes(a.id) || b.all.length - a.all.length), us = l.filter(o => yes(o.id));
  if (!l.length) { el.innerHTML = ''; return; }
  const row = o => {
    const x = o.v.x, now = moved[o.id]?.d === td && x.find(i => i.n === moved[o.id].n) || x[x.length - 1], same = x.find(i => i !== now && i.n.toLowerCase() === EX[D.ex][0].toLowerCase()), put = i => `<b>${esc(i.n)}</b> ${i.s.slice(-4).map(s => `<span class="nb">${esc(lift(s))}</span>`).join(', ')}`, k = esc(td + '|' + o.id);
    return `<li><div><h3><a href="#friend-${esc(o.id)}">@${esc(o.n)}</a>${o.v.pb ? ` <span class="pb">${plural(o.v.pb, 'PB')}</span>` : ''}</h3>${now ? `<p>${put(now)}</p>${same ? `<p>${put(same)}</p>` : ''}<p class="quiet">${tally(o.all).join(', ')} today</p>` : '<p class="quiet">Checked in, no sets yet</p>'}${yes(o.id) ? '' : `<button class="inl" data-act="${said(o.id, td) ? 'withyes' : 'with'}" data-id="${k}">We’re training together</button>`}</div>${now ? cheerBtn(o.id, td) : ''}</li>`;
  }, mine = sets.filter(s => s.d === td && s.e !== 'W'), ours = [...mine, ...us.flatMap(o => o.all)];
  el.innerHTML = `<h2>${us.length ? 'Training with you' : 'Friends here today'}</h2>${us.length && mine.length && ours.length > mine.length ? `<p class="team">Between you: ${tally(ours).join(', ')}.</p>` : ''}<ul class="pals">${l.slice(0, SHOWN).map(row).join('')}</ul>${l.length > SHOWN ? `<p><a href="#friends">${plural(l.length - SHOWN, 'more friend')} here today</a></p>` : ''}`;
};
const withText = l => l.length ? ' with ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0]) : '';
const week = () => { const t = new Date(), k = (t.getDay() + 6) % 7; return [...Array(7)].map((_, i) => dayOf(new Date(t.getFullYear(), t.getMonth(), t.getDate() - k + i))); };
const when = d => { const n = Math.round((parseDay(dayOf()) - parseDay(d)) / 864e5); return n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? n + ' days ago' : niceDay(d); };
const gist = (o, id) => { const d = Object.keys(o.days).sort().pop(); if (!d) return 'Nothing logged yet'; const v = o.days[d], x = v.x.map(i => i.n); return `${when(d)}${byId[v.g] ? ' at ' + byId[v.g].name : ''}${withText(mates(id, o, d))}: ${x.length ? x.slice(0, 2).join(', ') + (x.length > 2 ? ` and ${x.length - 2} more` : '') : 'checked in'}`; };
const dots = o => { const w = week(), t = dayOf(), n = w.filter(d => o.days[d]).length; return `<span class="dots" role="img" aria-label="Trained ${plural(n, 'day')} this week">${w.map((d, i) => `<i class="${o.days[d] ? 'on' : ''}${d === t ? ' now' : ''}">${'MTWTFSS'[i]}</i>`).join('')}</span>`; };
const inviteUrl = () => location.origin + location.pathname + (F.code ? `#join-${F.me.name}-${user.uid}-${F.code}` : '#add-' + F.me.name);
const CAN = '<ul class="can"><li><b>Friends can see:</b> your recent workouts, days trained each month, where you trained and who with, check-ins, personal bests, weekly target, sessions you plan or join and the cheers you give. Sessions for chosen people are seen only by them.</li><li><b>Friends never see:</b> your bodyweight, notes, lift goals or email.</li><li>You can hide any workout, or remove a friend, at any time.</li></ul>';
/* Friends with a workout to cheer first, then whoever trained last. */
const palRows = () => { const last = o => Object.keys(o.days).sort().pop() || ''; return pals().map(l => ({ days: {}, bests: {}, ...F.seen[other(l)], name: nameOf(l), id: other(l), gone: F.seen[other(l)] === null, fresh: !!l.code && l.from !== user.uid && Date.now() - l.at < 3 * 864e5 })).map(o => ({ ...o, gone: !!o.gone })).sort((a, b) => toCheer(b) - toCheer(a) || last(b).localeCompare(last(a)) || a.name.localeCompare(b.name)); };
/* Me has parts, each with its own address. #progress is its old name. */
const PARTS = { me: 'all', progress: 'all', bests: 'bests', exercise: 'one', settings: 'set' };
/* Redraws without closing what you opened. */
const redraw = (el, h) => { const o = {}; for (const d of el.querySelectorAll('details[id]')) o[d.id] = d.open; el.innerHTML = h; for (const d of el.querySelectorAll('details[id]')) if (d.id in o) d.open = o[d.id]; };
const nameForm = (t, b) => `<form id="nameform" class="form pick"><label>${t}<span class="at"><input id="f-name" maxlength="21" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="f-err"></span></label><p class="quiet">3 to 20 letters, numbers or underscores, starting with a letter. Anyone who knows it can send you a request.</p><p id="f-err" class="bad" role="alert"></p><div class="btns" style="margin-top:0"><button class="go">${b}</button></div></form>`;
/* Who cheered you this week or yesterday, a line for each of the last two such days. */
const cheersMe = () => user && F.me ? week().concat(dayOf(new Date(Date.now() - 864e5))).filter((d, i, l) => l.indexOf(d) === i).sort().reverse().map(d => [d, cheered(d)]).filter(i => i[1].length).slice(0, 2).map(([d, l]) => `<p class="quiet"><b>${esc(who(l))}</b> cheered ${d === dayOf() ? 'today’s workout' : 'your workout ' + esc(when(d).toLowerCase())}.</p>`).join('') : '';
const SHOWN = 5;
const friends = () => {
  const v = $('v-friends'), f = document.activeElement, typing = v.contains(f) && f.matches('input') && user && F.me && $('fr-live'); if (v.contains(f) && f.matches('input') && !typing && user && !F.me && F.on) return;
  const add = v.querySelector('#f-add')?.value, pick = v.querySelector('#f-name')?.value, inv = invite(), invited = inv?.n || '';
  if (f?.id === 'fr-gym' || f?.id === 'fr-aim' || (F.wait && user && v.querySelector('#nameform'))) return;
  if (!user && waiting) { v.innerHTML = '<div class="band"><h1>Friends</h1><p class="quiet" style="margin-top:16px">Loading…</p></div>'; return; }
  if (!user) { if ($('a-mail') && v.contains($('a-mail')) && ($('a-mail').value || $('a-pass').value)) return; $('v-progress').innerHTML = '';
    v.innerHTML = `<div class="band"><h1>${invited ? `@${esc(invited)} wants to train with you` : 'Train with friends'}</h1><p style="margin-top:14px;max-width:60ch">${invited ? 'Rack Atlas is where you log your lifts at any Anytime Fitness in Singapore and see how your friends are getting on.' : 'See when your friends train, compare your bests and keep each other going.'}</p>
    <ol class="steps"><li><b>Create an account</b></li><li><b>Pick a username</b></li><li><b>${invited ? inv.code ? `You and @${esc(invited)} are friends` : `@${esc(invited)} gets your request` : 'Invite your friends'}</b></li></ol>${authForm(true)}${invited && inv.code ? `<p class="quiet" style="margin-top:16px;max-width:60ch">You and @${esc(invited)} will see each other’s workouts, bests and check-ins. Never bodyweight, notes or email.</p>` : ''}</div>`; return; }
  if (F.err) { v.innerHTML = `<div class="band"><h1>Friends</h1><p style="margin-top:16px">${F.err === 'permission-denied' ? 'Friends isn’t switched on yet. Your lifts are fine; check back soon.' : 'Friends can’t be reached right now. Your lifts are fine.'}</p></div>`; return; }
  if (!F.on) { v.innerHTML = '<div class="band"><h1>Friends</h1><p class="quiet" style="margin-top:16px">Loading…</p></div>'; return; }
  const form = nameForm;
  if (!F.me) { const g = !pick && user.displayName ? user.displayName.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^[^a-z]+|_+$/g, '').slice(0, 20) : '';
    v.innerHTML = `<div class="band"><h1>Pick a username</h1><p style="margin:12px 0 22px;max-width:60ch">${invited ? inv.code ? `Last step. Then you and <b>@${esc(invited)}</b> are friends.` : `Last step. Then <b>@${esc(invited)}</b> gets your friend request.` : 'This is how friends see you and find you.'}</p>${form('Username', invited && inv.code ? 'Finish and become friends' : 'Save username')}${CAN}</div>`; $('f-name').value = pick || (NAME.test(g) ? g : ''); return; }
  const td = dayOf(), cl = claims(), rq = asks(), fr = pals(), out = F.links.filter(l => !l.ok && l.from === user.uid), me = { ...shareable(), name: F.me.name, me: true, aim: P.aim || 0, run: mine7(), months: myMonths() }, w = week(), cnt = o => w.filter(d => o.days[d]).length;
  const ps = palRows(), rows = [me, ...ps];
  const aims = rows.filter(o => o.aim), hit = aims.filter(o => cnt(o) >= o.aim).length;
  const shown = Math.min(12, Math.max(SHOWN, ps.filter(toCheer).length));
  const live = `<h1>Friends</h1><p style="margin-top:10px">You’re <b>@${esc(F.me.name)}</b>. </p><div class="btns" style="margin-top:14px">${fr.length ? '<a class="go" href="#plan">Plan a session</a><button class="ghost" data-act="invite">Invite a friend</button>' : '<button class="go" data-act="invite">Invite a friend</button>'}</div>${invited && invited !== F.me.name ? `<div class="ask"><p><b>@${esc(invited)}</b> invited you${inv.code ? '. You’ll see each other’s workouts, bests and check-ins.' : ' to train together.'}</p><div class="btns"><button class="go" data-act="join">${inv.code ? 'Become friends' : 'Send request'}</button><button class="ghost" data-act="nojoin">Not now</button></div></div>` : ''}
    ${rq.length ? `<h2 class="sub">Wants to be friends</h2><ul class="rlist">${rq.map(l => `<li><b>@${esc(nameOf(l))}</b><span class="yn"><button class="go" data-act="accept" data-id="${esc(l.id)}">Accept</button><button class="ghost" data-act="decline" data-id="${esc(l.id)}">Decline</button></span></li>`).join('')}</ul>` : ''}
    ${nudged().length ? `<div class="ask"><p><b>${esc(who(nudged().map(i => i.n)))}</b> nudged you. Time for a workout.</p></div>` : ''}${cl.map(c => `<div class="ask"><p><b>@${esc(c.n)}</b> says you trained together ${esc(when(c.d).toLowerCase())}${byId[c.g] ? ' at ' + esc(byId[c.g].name) : ''}.</p><div class="btns"><button class="go" data-act="withyes" data-id="${esc(c.d + '|' + c.id)}">Yes, we did</button><button class="ghost" data-act="withno" data-id="${esc(c.d + '|' + c.id)}">No</button></div></div>`).join('')}${sessionsBox(true)}${todayBox(td, fr)}
    ${ps.length ? `<h2 class="sub">Friends this week</h2>${aims.length > 1 ? `<p class="team">${hit === aims.length ? 'Everyone has hit their target this week.' : hit ? `${hit} of ${aims.length} have hit their target this week.` : 'No one has hit their target yet this week.'}</p>` : ''}${P.aim ? '' : '<p style="margin-bottom:14px"><a href="#me">Set your own weekly target</a></p>'}<div id="fr-cheers">${cheersMe()}</div><ul class="pals" id="fr-pals">${ps.slice(0, shown).map(o => `<li><div><h3><a href="#friend-${esc(o.id)}">@${esc(o.name)}</a>${o.fresh ? ' <span class="pb">New</span>' : ''}</h3><p class="quiet">${o.gone ? 'Not sharing at the moment' : esc(gist(o, o.id))}</p></div>${palBtn(o)}<div class="wkb">${dots(o)}<small>${aimText(o, cnt(o))}</small>${bothText(o)}</div></li>`).join('')}</ul>${ps.length > shown ? `<button class="ghost wide" data-act="findpals">See all ${ps.length} friends</button>` : ''}` : '<p class="quiet sub">Send a friend your invite link. Once they’ve signed in, their week shows up here next to yours.</p>'}${sessionsBox()}${monthTable(rows)}${pastBox()}`, sent = out.length ? `<h3 style="margin-top:24px">Waiting for an answer</h3><ul class="rlist">${out.map(l => `<li><span>@${esc(nameOf(l))}</span>${l.no ? '' : `<button data-act="unask" data-id="${esc(l.id)}">Cancel</button>`}</li>`).join('')}</ul>` : '';
  /* Mid-typing, only the parts that change by themselves are redrawn. */
  if (typing) { redraw($('fr-live'), live); $('fr-sent').innerHTML = sent; return; }
  redraw(v, `<div class="band" id="fr-live">${live}</div>
    <div class="band pale folds"><div id="fr-sent">${sent}</div><details class="fold" id="fo-add"><summary>Add a friend by username</summary><form id="addform" class="form"><label>Their username<span class="at"><input id="f-add" maxlength="21" autocomplete="off" autocapitalize="none" spellcheck="false"></span></label><p id="f-err" class="bad" role="alert"></p><div class="btns" style="margin-top:0"><button class="go">Send request</button></div></form></details>${pushOn() ? '' : alertsBox()}
      <p class="fold"><a href="#settings">Username, privacy and notifications</a></p></div>`);
  if (!document.hidden) sawNews();
  $('f-add').value = add || '';
};
/* Check in from here, then say who is with you. */
/* Who to offer first: at the same outlet today, then whoever you train with most. Anyone already picked always shows. */
const likely = (td, fr) => {
  if (fr.length <= SHOWN + 1) return fr;
  const g = sets.filter(s => s.d === td).pop()?.g || Object.keys(P.visits || {}).find(v => P.visits[v] && v.endsWith('|' + td))?.split('|')[0], n = {}; for (const k in P.with || {}) if (P.with[k] === true) n[k.slice(11)] = (n[k.slice(11)] || 0) + 1;
  const pts = l => { const id = other(l), d = F.seen[id]?.days; return (d?.[td] ? g && d[td].g === g ? 2e6 : 1e6 : 0) + (n[id] || 0); }, by = [...fr].sort((a, b) => pts(b) - pts(a));
  return by.filter((l, i) => i < SHOWN || P.with?.[td + '|' + other(l)] === true);
};
const todayBox = (td, fr) => {
  const at = sets.filter(s => s.d === td).pop()?.g || Object.keys(P.visits || {}).filter(k => P.visits[k] && k.endsWith('|' + td)).pop()?.split('|')[0];
  /* A session that is on has its own check-in and its own list of who came. */
  if (meetups().some(s => s.going && (begun(s) || ended(s) > 0) && dayAt(s) === td)) return '';
  if (!at) { const s = meetups().find(s => s.going && !ended(s) && s.at > Date.now() && s.at - Date.now() < 3 * 36e5);
    return `<h2 class="sub">At the gym?</h2><div class="here"><span class="fs"><select id="fr-gym" aria-label="Outlet">${gymOptions(byId[F.gym] ? F.gym : s && byId[s.g] ? s.g : usual())}</select><button type="button" class="fsb" data-act="find" data-id="fr-gym" tabindex="-1" aria-hidden="true"></button></span><button class="go" data-act="checkin">Check in</button></div>`; }
  if (!fr.length) return ''; if (P.hide?.[td]) return '<p class="quiet sub">Today is hidden from friends.</p>';
  return `<h2 class="sub">Who’s with you today?</h2><div class="chips wrap" role="group" aria-label="Training with">${likely(td, fr).map(l => { const id = other(l), on = P.with?.[td + '|' + id] === true; return `<button data-act="with" data-id="${esc(td + '|' + id)}" aria-pressed="${on}">@${esc(nameOf(l))}${on && !said(id, td) ? ', waiting for their yes' : ''}</button>`; }).join('')}${fr.length > SHOWN + 1 ? '<button data-act="findwith">Someone else</button>' : ''}</div>`;
};
/* A friend's workout as a list of exercises. Theirs are matched by name; one they made up that you don't have is left out. */
const copyOf = d => { const o = F.seen[palId]?.days[d]; if (!o) return null; const ids = {}; for (const k in EX) ids[EX[k][0].toLowerCase()] ||= k; const all = o.x.map(i => ids[i.n.toLowerCase()]), x = [...new Set(all.filter(Boolean))]; if (!x.length) { toast('None of these exercises are in your list.'); return null; } const miss = all.filter(i => !i).length; return { n: `@${F.seen[palId].name} ${parseDay(d).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' })}`, x, l: x.map(() => 0), miss: miss ? ` ${plural(miss, 'exercise')} you don’t have ${miss === 1 ? 'was' : 'were'} left out.` : '' }; };
/* Planned sessions. Yours live in P.plans[id] = {g, at, w}; the ones you joined in P.going['owner|id'] = {g, at}, or 0 for no.
   Both go out on the share page, and stay listed until two hours after the start. */
/* A session stays this long after it starts, so there is time to finish it. */
const KEPT = 36 * 36e5;
const live = o => Object.entries(o || {}).filter(([, v]) => v?.at > Date.now() - KEPT).sort((a, b) => a[1].at - b[1].at);
const meetups = () => {
  const went = k => P.going?.[k] ? true : P.going?.[k] === 0 ? false : undefined;
  return [...live(P.plans).map(([i, v]) => ({ o: user.uid, i, ...v, mine: true, going: true })),
    ...pals().flatMap(l => { const o = other(l), n = nameOf(l); return [...(F.seen[o]?.plans || []).map(v => ({ ...v, o, n, going: went(o + '|' + v.i) })), ...Object.values(F.priv || {}).filter(v => v.by === o && v.at > Date.now() - KEPT).map(v => ({ ...v, o, n, p: 1, going: v.in.includes(user.uid) ? true : went(o + '|' + v.i) === false ? false : undefined }))]; })].sort((a, b) => a.at - b.at);
};
const palName = id => { const l = pals().find(l => other(l) === id); return l ? '@' + nameOf(l) : ''; };
const names = ids => { const l = ids.map(palName).filter(Boolean), more = ids.length - l.length; return more ? [...l, l.length ? `${more} more` : plural(more, 'other')] : l; };
const inIds = s => (s.p ? F.priv?.[s.i]?.in || [] : pals().map(other).filter(id => F.seen[id]?.going.includes(s.o + '|' + s.i))).filter(id => id !== s.o && id !== user.uid);
const joining = s => names(inIds(s));
const openPlans = () => user && F.me ? meetups().filter(s => s.going === undefined && s.at > Date.now()) : [];
const slot = at => { const d = new Date(at), n = Math.round((parseDay(dayOf(d)) - parseDay(dayOf())) / 864e5); return `${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : d.toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString('en-SG', { hour: 'numeric', minute: '2-digit' })}`; };
/* ---------- finishing a session ----------
   Check in, say who came, done. P.done['ownerUid|planId'] is when you finished it, or -1 if it never happened. Everyone finishes
   for themselves, and trained together counts once both people have said so. */
const keyOf = s => s.o + '|' + s.i, dayAt = s => dayOf(new Date(s.at)), wasIn = d => sets.some(s => s.d === d) || Object.keys(P.visits || {}).some(k => P.visits[k] && k.endsWith('|' + d));
const ended = s => P.done?.[keyOf(s)] || 0, begun = s => s.going === true && !ended(s) && s.at - Date.now() < 36e5;
const others = s => { const j = [...new Set([...(s.mine ? [] : [s.o]), ...inIds(s)])].filter(palName), d = dayAt(s), all = [...new Set([...j, ...(s.p && F.priv?.[s.i]?.to || pals().map(other))])].filter(i => i !== user.uid && palName(i)); return { all, came: F.came?.[keyOf(s)] || all.filter(i => P.with?.[d + '|' + i] === true || (P.with?.[d + '|' + i] === undefined && (j.includes(i) || said(i, d)))) }; };
const asked = s => others(s).all.filter(i => said(i, dayAt(s)) && P.with?.[dayAt(s) + '|' + i] === undefined);
/* Sessions worth a badge: a friend has finished theirs, or it started a while ago. */
const toFinish = () => user && F.me ? meetups().filter(s => begun(s) && (asked(s).length || Date.now() - s.at > 54e5)) : [];
const wrapUp = s => {
  const k = esc(keyOf(s)), past = s.at <= Date.now(), no = past ? `<button class="ghost" data-act="nosession" data-id="${k}">Didn’t happen</button>` : s.mine ? `<button class="ghost" data-act="unplan" data-id="${esc(s.i)}">Cancel</button>` : `<button class="ghost" data-act="notin" data-id="${k}">Can’t make it</button>`, ask = asked(s);
  if (!wasIn(dayAt(s)) && !ask.length && Date.now() - s.at < 27e5) return `<div class="wrap"><div class="btns"><button class="go" data-act="arrive" data-id="${k}">Check in</button>${no}</div></div>`;
  const { all, came } = others(s);
  return `<div class="wrap">${ask.length ? `<p><b>${esc(who(names(ask)))}</b> ${ask.length > 1 ? 'say' : 'says'} you trained together.</p>` : ''}${all.length ? `<p class="lab">Who came?</p><div class="chips wrap" role="group" aria-label="Who came">${all.map(i => `<button data-act="came" data-id="${k}|${esc(i)}" aria-pressed="${came.includes(i)}">${esc(palName(i))}</button>`).join('')}</div>` : ''}<div class="btns"><button class="go" data-act="endsession" data-id="${k}">Finish session</button>${past ? no : ''}</div></div>`;
};
const doneText = s => { const d = dayAt(s), l = pals().map(other).filter(i => P.with?.[d + '|' + i] === true), yes = l.filter(i => said(i, d)), wait = l.filter(i => !said(i, d)); return [yes.length ? `You and ${who(names(yes))} trained together.` : '', wait.length ? `Waiting for ${who(names(wait))} to confirm.` : ''].filter(Boolean).join(' '); };
/* One session as a row, wherever it is listed. */
const sessionRow = s => { const j = joining(s), id = esc(s.o + '|' + s.i), all = [...(s.mine ? ['You'] : ['@' + s.n, ...(s.going ? ['you'] : [])]), ...j]; const fin = ended(s) > 0, on = begun(s); return `<li><div><b>${esc(slot(s.at))}</b>${fin ? ' <span class="pb">Finished</span>' : ''}<p>${byId[s.g] ? `<a href="#outlet-${esc(s.g)}">${esc(byId[s.g].name)}</a>` : 'Outlet not listed'}${s.w ? `<span class="quiet"> ${esc(s.w)}</span>` : ''}</p><p class="quiet">${fin ? esc(doneText(s)) : on && s.at <= Date.now() && !(s.mine && !j.length) ? '' : s.mine && !j.length ? s.at > Date.now() ? 'Waiting for someone to join' : 'Nobody tapped I’m in' : esc(who(all)) + (all.length === 1 ? ' is going' : ' are going')}</p>${s.p ? `<p class="quiet">${s.mine ? F.priv?.[s.i] ? `Only ${esc(who(names(F.priv[s.i].to)))} can see this` : 'Invite only' : 'Invite only'}</p>` : ''}</div>${fin ? `<div class="btns"><button class="ghost sm" data-act="reopen" data-id="${id}">Change</button></div>` : on ? wrapUp(s) : `<div class="btns">${s.mine ? `<button class="ghost sm" data-act="unplan" data-id="${esc(s.i)}">Cancel</button>` : s.going ? `<button class="ghost sm" data-act="notin" data-id="${id}">Can’t make it</button>` : `<button class="go sm" data-act="imin" data-id="${id}">I’m in</button><button class="ghost sm" data-act="notin" data-id="${id}">No</button>`}</div>`}</li>`; };
/* At the top: today's sessions, and any you haven't answered. Further down: the ones still to come. */
const sessionsBox = now => { const l = meetups().filter(s => { const e = ended(s); return s.going === true ? !e : s.going === undefined && s.at > Date.now() - 2 * 36e5 && P.with?.[dayAt(s) + '|' + s.o] === undefined; }).filter(s => !!now === (begun(s) || s.going === undefined || dayAt(s) <= dayOf())), need = s => begun(s) ? 0 : s.going === undefined ? 1 : 2; l.sort((a, b) => need(a) - need(b) || a.at - b.at); const top3 = Math.max(now ? 2 : 3, l.filter(begun).length); return l.length ? `<h2 class="sub">${now ? 'Train together' : 'Coming up'}</h2>${(rowOf => `<ul class="plans">${l.slice(0, top3).map(rowOf).join('')}</ul>${l.length > top3 ? `<details id="fr-more${now ? '' : '2'}" class="rest2"><summary>Show ${l.length - top3} more</summary><ul class="plans">${l.slice(top3).map(rowOf).join('')}</ul></details>` : ''}`)(sessionRow)}` : ''; };
/* ---------- past sessions ---------- */
/* Whether you trained together that day: you said so, and nothing they share says otherwise. Recent ones may still be waiting for their yes. */
const together = (id, d) => { if (P.with?.[d + '|' + id] !== true) return false; const o = F.seen[id]?.days; return !o || said(id, d) || d >= dayOf(new Date(Date.now() - 2 * 864e5)) || !(Object.keys(o).sort()[0] <= d); };
/* Sessions you finished, or trained on the day of, and days you trained with someone without planning it. Newest first. */
const pastSessions = () => {
  const o = [], td = dayOf(), now = meetups(), held = new Set(), ids = {};
  for (const k in P.with || {}) { const d = k.slice(0, 10), id = k.slice(11); if (together(id, d)) (ids[d] ||= []).push(id); }
  const add = (k, v, mine) => { if (!v?.at || v.at > Date.now() + 36e5) return; const e = P.done?.[k] || 0, d = dayOf(new Date(v.at)); if (e < 0 || (!e && (v.at > Date.now() - KEPT || !wasIn(d)))) return; held.add(d); o.push({ k, d, at: v.at, g: v.g, l: ids[d] || [], s: Date.now() - e < 432e5 && now.find(s => keyOf(s) === k) }); };
  for (const i in P.plans || {}) add(user.uid + '|' + i, P.plans[i]); for (const k in P.going || {}) add(k, P.going[k]);
  for (const d in ids) if (d < td && !held.has(d)) o.push({ d, at: +parseDay(d), g: sets.find(s => s.d === d)?.g || Object.keys(P.visits || {}).find(k => P.visits[k] && k.endsWith('|' + d))?.split('|')[0] || F.seen[ids[d][0]]?.days[d]?.g || '', l: ids[d], un: 1 });
  return o.sort((a, b) => b.at - a.at);
};
const pastRow = o => {
  if (o.s) return sessionRow(o.s); const wait = o.l.filter(i => palName(i) && !said(i, o.d) && o.d >= dayOf(new Date(Date.now() - 2 * 864e5))), yes = o.l.filter(i => !wait.includes(i)), mine = sets.filter(s => s.d === o.d && s.e !== 'W');
  return `<li><div><b>${esc(o.un ? parseDay(o.d).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : slot(o.at))}</b><p>${byId[o.g] ? `<a href="#outlet-${esc(o.g)}">${esc(byId[o.g].name)}</a>` : o.g || !yes.length ? 'Outlet not listed' : ''}${yes.length ? `${o.g ? ' with' : 'With'} ${esc(who(names(yes)))}` : ''}</p><p class="quiet">${[wait.length ? `Waiting for ${esc(who(names(wait)))} to confirm.` : !yes.length ? 'Nobody else was marked as there.' : '', mine.length ? 'You did ' + tally(mine).join(', ') + '.' : ''].filter(Boolean).join(' ')}</p></div>${mine.length ? `<div class="btns"><button class="ghost sm" data-act="openday" data-id="${o.d}">Your workout</button></div>` : ''}</li>`;
};
const pastBox = () => { const l = pastSessions(); return l.length ? `<h2 class="sub">Past sessions</h2><ul class="plans" id="fr-past">${l.slice(0, 3).map(pastRow).join('')}</ul>${l.length > 3 ? `<details id="fr-past2" class="rest2"><summary>Show ${l.length > 53 ? 'the 50 before that' : `${l.length - 3} more`}</summary><ul class="plans">${l.slice(3, 53).map(pastRow).join('')}</ul></details>` : ''}` : ''; };
const gymOptions = pick => { const near = gyms.filter(g => P.home === g.id || P.fav?.[g.id] || nVisits(g.id)), o = g => `<option value="${esc(g.id)}" ${g.id === pick ? 'selected' : ''}>${esc(g.name)}</option>`; return `<option value="">Choose your outlet</option>${near.length ? `<optgroup label="Yours">${near.map(o).join('')}</optgroup>` : ''}<optgroup label="All outlets">${gyms.filter(g => !near.includes(g) && !g.soon).map(o).join('')}</optgroup>`; };
const usual = () => byId[P.home] && !byId[P.home].gone ? P.home : sets.length && byId[sets[sets.length - 1].g] && !byId[sets[sets.length - 1].g].gone ? sets[sets.length - 1].g : '';
/* Feedback about the app itself. What you sent is remembered on this device, to show what came of it. */
const KINDS = { idea: 'An idea', bug: 'Something isn’t working', other: 'Something else' }, STATE = { '': 'Sent', plan: 'Planned', done: 'Done', no: 'Not for now' };
const sentNotes = () => (LS.get('aft-notes') || []).filter(n => isObj(n) && /^[0-9a-f]{24}$/.test(n.i)).slice(0, 30);
let draft = { k: 'idea', x: '' }, inbox = null, came = '';
/* Where they were when they tapped Feedback, to go back to and to say which page it's about. A friend's name is never part of it. */
const from = () => fbGym(came) || (came.startsWith('friend-') ? 'a friend’s page' : { log: 'Log', friends: 'Friends', plan: 'Plan a session', compare: 'Compare', settings: 'Settings', bests: 'Bests', me: 'Me', progress: 'Me' }[came] || 'Outlets');
const fbGym = h => h.startsWith('outlet-') && byId[h.slice(7)]?.name;
/* Replies since they last looked, kept with the message. Whoever holds the inbox link also sees how much is waiting. */
let newsAt = 0, fbWait = 0; const fbFresh = new Set();
const fbMerge = l => { const by = Object.fromEntries(l.map(n => [n.i, n])); LS.set('aft-notes', sentNotes().map(n => { const m = by[n.i]; return m ? { ...n, s: m.s, r: m.r, u: (m.r || m.s) && (m.r !== n.r || m.s !== n.s) ? 1 : n.u || 0 } : n; })); };
const fbBadge = () => { const mine = sentNotes().filter(n => n.u).length, own = LS.get('aft-inbox') ? fbWait + (figs?.wait.length || 0) : 0, n = mine + own, e = $('fbn'); e.hidden = !n; e.textContent = n > 99 ? '99+' : n || ''; n ? $('fbk').setAttribute('aria-label', `Feedback, ${[mine && plural(mine, 'update') + ' on what you sent', own && own + ' to check'].filter(Boolean).join(', ')}`) : $('fbk').removeAttribute('aria-label'); };
const getNews = async () => {
  if (!cloud?.push || document.hidden || Date.now() - newsAt < 9e5) return; newsAt = Date.now(); const ids = sentNotes().map(n => n.i), k = LS.get('aft-inbox');
  try { if (ids.length) fbMerge(await cloud.notes(ids)); if (k) { fbWait = (await cloud.notes(null, k)).filter(n => !n.s).length; await getFigs(); } } catch { newsAt = 0; } fbBadge(); if (view === 'feedback') showNotes();
};
const device = () => `${/iPhone|iPad/.test(navigator.userAgent) ? 'iPhone or iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'Computer'}, ${matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'Home Screen app' : 'browser'}`;
const feedback = () => {
  const v = $('v-feedback'); if ($('fbform')) { showNotes(); return; }
  v.innerHTML = `<div id="fb-figs"></div><div class="band"><p class="back"><a href="#${esc(came || 'outlets')}">Back to ${esc(from())}</a></p><h1>Send feedback</h1><p style="margin:12px 0 22px;max-width:60ch">What would make Rack Atlas better for you? Every message is read before the app is next improved.</p>
    <form id="fbform" class="form pick"><label>What’s it about?<select id="fb-k">${Object.entries(KINDS).map(([k, t]) => `<option value="${k}" ${draft.k === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Your feedback<textarea id="fb-x" rows="5" maxlength="2000"></textarea></label>
    <div id="fb-n"></div><p class="quiet">Your app version, type of phone and the page you came from (${esc(from())}) are sent too, to help with fixing things. Your lifts aren’t.</p><p id="fb-err" class="bad" role="alert"></p><div class="btns" style="margin-top:0"><button class="go">Send feedback</button></div></form><div id="fb-mine"></div></div><div id="fb-all"></div>`;
  $('fb-x').value = draft.x; showNotes(); const mine = sentNotes(); inbox = null;
  if (mine.length) cloud.notes(mine.map(n => n.i)).then(l => { fbMerge(l); if (view === 'feedback') showNotes(); }).catch(() => {});
  showFigs(); getFigs();
  if (LS.get('aft-inbox')) cloud.notes(null, LS.get('aft-inbox')).then(l => { inbox = l; fbWait = l.filter(n => !n.s).length; fbBadge(); if (view === 'feedback') showInbox(); }).catch(e => { if (e?.code === 401) LS.set('aft-inbox', ''); });
};
const showNotes = () => {
  const n = $('fb-n'), l = sentNotes(); for (const q of l) if (q.u) fbFresh.add(q.i); if (l.some(q => q.u)) LS.set('aft-notes', l.map(q => ({ ...q, u: 0 }))); fbBadge(); if (F.me && !n.firstChild) n.innerHTML = `<label class="check"><input type="checkbox" id="fb-named" checked>Send with my username, @${esc(F.me.name)}</label>`; else if (!F.me) n.innerHTML = '';
  if (fbFresh.size) $('v-feedback').querySelector('h1').before($('fb-mine')); /* a new reply is what they came for, so it goes first */
  $('fb-mine').innerHTML = l.length ? `<h2 class="sub">What you’ve sent</h2><ul class="rlist notes">${l.map(n => `<li><div><p>${esc(n.x)}</p><p class="quiet">${niceDay(dayOf(new Date(n.t)))}</p>${n.r ? `<p><b>Reply:</b> ${esc(n.r)}</p>` : ''}</div><b>${fbFresh.has(n.i) ? '<span class="pb">New</span> ' : ''}${STATE[n.s] || STATE['']}</b></li>`).join('')}</ul>` : '';
};
const sendNote = async () => {
  const x = $('fb-x').value.trim(), k = $('fb-k').value, b = $('fbform').querySelector('.go'), named = !!$('fb-named')?.checked; if (!x) { $('fb-err').textContent = 'Write something first.'; $('fb-x').focus(); return; } if (b.disabled) return;
  /* A Home Screen app on iPhone can't open a link, so the private inbox link can be pasted here instead. It is never sent as a message. */
  const key = x.match(/#inbox-([A-Za-z0-9]{32,90})$/)?.[1]; if (key) { $('fb-x').value = ''; draft = { k: 'idea', x: '' }; try { await cloud.notes(null, key); } catch (e) { $('fb-err').textContent = e?.code === 401 ? 'That inbox link isn’t right.' : 'That didn’t open. Try again when you have signal.'; return; } LS.set('aft-inbox', key); document.activeElement?.blur(); $('v-feedback').innerHTML = ''; feedback(); scrollTo(0, 0); toast('Your inbox is open on this device', true); return; }
  b.disabled = true; b.textContent = 'Sending…'; $('fb-err').textContent = ''; let bad = '';
  try { const i = await cloud.note({ k, x, v: document.documentElement.dataset.version || '', d: (device() + ', from ' + from()).slice(0, 60) }, named); LS.set('aft-notes', [{ i, x: x.slice(0, 300), t: Date.now(), s: '', r: '' }, ...sentNotes()].slice(0, 30)); draft = { k: 'idea', x: '' }; toast('Sent. Thank you.', true); }
  catch (e) { bad = e?.code === 429 ? 'That’s a lot of feedback for one day. Try again tomorrow.' : 'That didn’t send. Your words are still here, so try again when you have signal.'; }
  if (!$('fbform')) return; if (bad) { $('fb-err').textContent = bad; b.disabled = false; b.textContent = 'Send feedback'; } else { document.activeElement?.blur(); $('v-feedback').innerHTML = ''; feedback(); }
};
/* Figures waiting for a yes, for whoever holds the private inbox link. */
let figs = null;
const getFigs = async () => { const k = LS.get('aft-inbox'); if (!k || !cloud?.push) return; try { figs = await cloud.facts(k); if (view === 'feedback') showFigs(); fbBadge(); } catch {} };
const showFigs = () => { const el = $('fb-figs'); if (!el || !figs || !LS.get('aft-inbox')) return;
  const cap = s => s[0].toUpperCase() + s.slice(1), was = (g, k) => { const v = k === 'sqft' ? pubSize(g) : k === 'racks' ? pubRacks(g) : fact(g, k) || { v: k === 'db' ? g.rk?.db : g.rk?.p, by: '' }; return v?.v != null ? `now ${FIGS[k](v.v)}${v.by ? `, ${v.by}` : ''}` : 'nothing shown now'; };
  const at = id => byId[id] ? `<a href="#outlet-${esc(id)}">${esc(byId[id].name)}</a>` : esc(id), ok = r => Object.hasOwn(FIGS, r);
  el.innerHTML = `<div class="band"><h2>Gym counts to check</h2><p class="quiet">${figs.wait.length ? 'Untick anything that looks wrong. What you approve shows for everyone.' : 'Nothing waiting.'}</p>${figs.wait.length ? `<ul class="rlist notes">${figs.wait.map(r => `<li><div><p><b>${at(r.g)}</b></p><p class="quiet">${r.n ? '@' + esc(r.n) : 'No name'}, ${niceDay(dayOf(new Date(r.t)))}</p>${Object.keys(r.f).filter(ok).map(k => `<label class="check"><input type="checkbox" value="${k}" checked><span><b>${esc(cap(FIGS[k](r.f[k])))}</b> <span class="quiet">(${esc(byId[r.g] ? was(byId[r.g], k) : '')})</span></span></label>`).join('')}<div class="btns" style="margin-top:10px"><button class="go sm" data-act="factyes" data-id="${esc(r.i)}">Show everyone</button><button class="ghost sm" data-act="factno" data-id="${esc(r.i)}">Dismiss</button></div></div></li>`).join('')}</ul>` : ''}${figs.live.length ? `<details id="fb-live" class="rest2"><summary>Shown to everyone: ${figs.live.length}</summary><ul class="rlist notes">${figs.live.filter(r => ok(r.k)).map(r => `<li><div><p><b>${at(r.g)}</b>: ${esc(FIGS[r.k](r.v))}</p><p class="quiet">${r.n ? '@' + esc(r.n) : 'No name'}, ${niceDay(dayOf(new Date(r.t)))}</p></div><button class="ghost sm" data-act="factoff" data-id="${esc(r.g + '|' + r.k)}">Take off</button></li>`).join('')}</ul></details>` : ''}</div>`; };
const settle = async (i, ok, b) => {
  const r = figs?.wait.find(r => r.i === i); if (!r || b.disabled) return; const no = b.dataset.act === 'factno'; if (!no && !ok.length) { toast('Tick at least one, or dismiss it.'); return; } b.disabled = true;
  try { await cloud.settle({ i, ok }, LS.get('aft-inbox')); } catch (e) { if (e?.code !== 404) { b.disabled = false; toast('That didn’t save. Try again.'); return; } }
  figs.wait = figs.wait.filter(q => q !== r); for (const k of ok) { (FACTS[r.g] ||= {})[k] = [r.f[k], r.t]; figs.live = [{ g: r.g, k, v: r.f[k], t: r.t, n: r.n }, ...figs.live.filter(q => q.g !== r.g || q.k !== k)]; } LS.set('aft-facts', FACTS); showFigs(); fbBadge(); toast(no ? 'Dismissed' : 'Everyone can see it now', !no);
};
/* Everyone's feedback, for whoever holds the private inbox link. */
const showInbox = () => { const el = $('fb-all'); if (!el || !inbox) return;
  el.innerHTML = `<div class="band pale"><h2>Everyone’s feedback</h2><p class="quiet">Only you see this, because you opened the private inbox link on this device. ${inbox.length ? `${plural(inbox.filter(n => !n.s).length, 'message')} not dealt with yet.` : 'Nothing yet.'}</p>${inbox.length ? `<div class="btns"><button class="ghost" data-act="copynotes">Copy all</button></div>` : ''}<ul class="rlist notes">${inbox.map(n => `<li><div><p class="quiet">${esc(KINDS[n.k] || '')}, ${n.n ? '@' + esc(n.n) : 'no name'}, ${niceDay(dayOf(new Date(n.t)))}, ${esc(n.d)}</p><p>${esc(n.x)}</p><div class="row"><label>Status<select data-note="${esc(n.i)}" data-f="s">${Object.entries({ ...STATE, '': 'New', del: 'Delete it' }).map(([k, t]) => `<option value="${k}" ${n.s === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Reply<input data-note="${esc(n.i)}" data-f="r" maxlength="500" value="${esc(n.r)}"></label></div></div></li>`).join('')}</ul></div>`; };
const markNote = async el => { const n = inbox?.find(n => n.i === el.dataset.note); if (!n) return; const was = { ...n }; n[el.dataset.f] = el.value.trim(); try { await cloud.mark({ i: n.i, s: n.s, r: n.r }, LS.get('aft-inbox')); if (n.s === 'del') { inbox = inbox.filter(q => q !== n); showInbox(); } fbWait = inbox.filter(q => !q.s).length; fbBadge(); toast('Saved'); } catch { Object.assign(n, was); el.value = was[el.dataset.f]; toast('That didn’t save. Try again.'); } };
let planAt = '';
const planPage = () => {
  const v = $('v-plan'); if ($('planform')) return;
  if (!F.me) { v.innerHTML = `<div class="band"><p><a class="back" href="#friends">All friends</a></p><p>${waiting || user && !F.on ? 'Loading…' : 'Sign in and pick a username on the Friends page first.'}</p></div>`; return; }
  const t = new Date(), days = [...Array(14)].map((_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i)), late = t.getHours() >= 19, g0 = byId[planAt] ? planAt : usual(), back = byId[planAt] ? `<a class="back" href="#outlet-${esc(planAt)}">${esc(byId[planAt].name)}</a>` : '<a class="back" href="#friends">All friends</a>'; planAt = '';
  v.innerHTML = `<div class="band"><p>${back}</p><h1 style="margin:10px 0 20px">Plan a session</h1><form id="planform" class="form pick"><div class="combo"><label for="pl-q">Outlet</label><input id="pl-q" role="combobox" aria-expanded="false" aria-controls="pl-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" enterkeyhint="done" placeholder="Type a name, street or MRT" value="${esc(byId[g0]?.name || '')}"><input id="pl-g" type="hidden" value="${esc(g0)}"><ul id="pl-list" role="listbox" aria-label="Outlets" hidden></ul></div><div class="row"><label>Day<select id="pl-d">${days.map((d, i) => `<option value="${dayOf(d)}" ${i === (late ? 1 : 0) ? 'selected' : ''}>${i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' })}</option>`).join('')}</select></label><label>Time<select id="pl-t">${[...Array(96)].map((_, i) => { const h = Math.floor(i / 4), m = i % 4 * 15; return `<option value="${pad(h)}:${pad(m)}" ${i === 76 ? 'selected' : ''}>${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}</option>`; }).join('')}</select></label></div><label>What are you training? (optional)<input id="pl-w" maxlength="40" autocomplete="off" placeholder="Legs, push day, cardio"></label>${pals().length ? `<fieldset class="whom"><legend>Who can see it and join?</legend><label class="check"><input type="radio" name="pl-who" value="all" checked>All my friends</label><label class="check"><input type="radio" name="pl-who" value="some">Only people I choose</label><div id="pl-some" hidden>${pals().length > 1 ? '<input id="pl-f" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Filter friends" placeholder="Type a username">' : ''}<div class="picks">${pals().map(l => `<label class="check"><input type="checkbox" value="${esc(other(l))}">@${esc(nameOf(l))}</label>`).join('')}</div><p id="pl-none" class="quiet" hidden>No friend matches that.</p></div></fieldset>` : ''}<p class="quiet">Anyone going with notifications on gets a reminder an hour before.</p><p id="pl-err" class="bad" role="alert"></p><div class="btns" style="margin-top:0"><button class="go">Send invite</button></div></form></div>`;
};
/* Type to narrow the outlets; the ones you use come first. The box goes back to your choice if you leave without picking. */
const listGyms = (all, n = 0) => {
  const words = all ? [] : $('pl-q').value.toLowerCase().split(/\s+/).filter(Boolean), mine = g => P.home === g.id || P.fav?.[g.id] || nVisits(g.id) ? 1 : 0, at = g => words.length && g.name.toLowerCase().startsWith(words[0]) ? 1 : 0;
  const l = gyms.filter(g => !g.soon && !g.gone).filter(g => { const t = `${g.name} ${g.addr} ${g.area || ''} ${g.postal || ''} ${g.mrt?.[0] || ''}`.toLowerCase(); return words.every(w => t.includes(w)); }).sort((a, b) => at(b) - at(a) || mine(b) - mine(a) || a.name.localeCompare(b.name));
  $('pl-list').innerHTML = l.length ? l.map((g, i) => `<li id="pl-o${i}" role="option" data-gym="${esc(g.id)}" aria-selected="${i === n && !all}"><b>${esc(g.name)}</b><small>${esc(g.addr)}</small></li>`).join('') : '<li class="none">No outlet matches that.</li>';
  $('pl-list').hidden = false; $('pl-list').scrollTop = 0; $('pl-q').setAttribute('aria-expanded', 'true'); !all && l.length ? $('pl-q').setAttribute('aria-activedescendant', 'pl-o0') : $('pl-q').removeAttribute('aria-activedescendant');
};
const shutGyms = () => { $('pl-list').hidden = true; $('pl-q').setAttribute('aria-expanded', 'false'); $('pl-q').removeAttribute('aria-activedescendant'); $('pl-q').value = byId[$('pl-g').value]?.name || ''; };
const pickGym = id => { $('pl-g').value = id; $('pl-err').textContent = ''; shutGyms(); $('pl-q').blur(); };
const filterPals = () => { const t = clean($('pl-f').value); let n = 0; for (const l of document.querySelectorAll('#pl-some .picks label')) { l.hidden = !l.querySelector('input').checked && !l.textContent.slice(1).includes(t); if (!l.hidden) n++; } $('pl-none').hidden = !!n; };
{
  const v = $('v-plan');
  v.addEventListener('focusin', e => { if (e.target.id === 'pl-q') { e.target.select(); listGyms(true); } });
  v.addEventListener('focusout', e => { if (e.target.id === 'pl-q' && $('pl-list')) shutGyms(); });
  v.addEventListener('input', e => { if (e.target.id === 'pl-q') listGyms(); else if (e.target.id === 'pl-f') filterPals(); });
  /* Keeps the cursor in the box, so a tap on the list isn't taken as leaving it. */
  v.addEventListener('mousedown', e => { if (e.target.closest('#pl-list')) e.preventDefault(); });
  v.addEventListener('click', e => { const o = e.target.closest('[data-gym]'); if (o) pickGym(o.dataset.gym); else if (e.target.id === 'pl-q' && $('pl-list').hidden) listGyms(true); });
  v.addEventListener('keydown', e => {
    if (e.target.id === 'pl-f' && e.key === 'Enter') { e.preventDefault(); const l = [...document.querySelectorAll('#pl-some .picks label:not([hidden]) input:not(:checked)')]; if (l.length === 1 && e.target.value.trim()) { l[0].checked = true; e.target.value = ''; filterPals(); } return; }
    if (e.target.id !== 'pl-q') return; const l = [...$('pl-list').querySelectorAll('[data-gym]')], i = l.findIndex(o => o.getAttribute('aria-selected') === 'true');
    if (e.key === 'Escape') { shutGyms(); e.preventDefault(); } else if (e.key === 'Enter') { e.preventDefault(); if (!$('pl-list').hidden && l[i]) pickGym(l[i].dataset.gym); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if ($('pl-list').hidden) { listGyms(true); return; } const k = Math.max(0, Math.min(l.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))); l.forEach((o, n) => o.setAttribute('aria-selected', n === k)); l[k]?.scrollIntoView({ block: 'nearest' }); if (l[k]) e.target.setAttribute('aria-activedescendant', l[k].id); }
  });
}
const addPlan = async () => {
  const g = $('pl-g').value, [h, m] = ($('pl-t').value || '').split(':').map(Number), d = parseDay($('pl-d').value), at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime(), say = t => { $('pl-err').textContent = t; };
  if (!g) { say('Choose an outlet.'); return; } if (!Number.isFinite(at)) { say('Choose a time.'); return; } if (at < Date.now()) { say('That time has passed. Choose a later one.'); return; }
  if (live(P.plans).filter(([, v]) => v.at > Date.now()).length >= 10) { say('You already have 10 sessions planned. Cancel one first.'); return; }
  const some = document.querySelector('[name=pl-who]:checked')?.value === 'some', to = [...document.querySelectorAll('#pl-some input:checked')].map(i => i.value).slice(0, 20); if (some && !to.length) { say('Choose at least one friend.'); return; }
  const i = newId(), v = { g, at, w: $('pl-w').value.trim().slice(0, 40), ...(some ? { p: 1 } : {}) };
  if (some) {
    if (navigator.onLine === false) { say(WHY()); return; } const b = $('planform').querySelector('.go'); b.disabled = true;
    try { await cloud.friends.invite(i, { by: user.uid, to, g, at, w: v.w }); } catch (e) { b.disabled = false; say(e?.code === 'permission-denied' ? 'Inviting chosen people isn’t switched on yet. You can still plan with all your friends.' : WHY(e)); return; }
  }
  document.activeElement?.blur(); put('profile', { plans: { [i]: v } });
  shareNow().then(() => { for (const id of some ? to : pals().map(other)) ring(id, 'plan', dayOf(), { g, at, i }); }); go('friends'); toast(some ? `Sent to ${who(names(to))}` : pals().length ? 'Planned. Your friends can join now.' : 'Planned. Invite a friend so they can join.');
};
/* Reminders, kept by the sender so they arrive with the app closed: an hour before a session, and on the last day your weekly
   target can still be reached, which is the day when every day left is needed. */
const reminders = () => {
  if (!devices().length) return []; const now = Date.now(), o = [], add = r => { if (r.t > now + 6e4) o.push(r); };
  if (!P.mute?.plan) { for (const [i, v] of live(P.plans)) add({ i: user.uid + '|' + i, k: 'remind', t: v.at - 36e5, g: v.g, at: v.at });
    for (const [k, v] of live(P.going)) { const [u, i] = k.split('|'), s = F.seen[u]; if (v.p ? !F.priv || F.priv[i] : !s || s.plans.some(p => p.i === i)) add({ i: k, k: 'remind', t: v.at - 36e5, g: v.g, at: v.at }); } }
  if (!P.mute?.streak && P.aim) { const mon = monday(), have = myDays(), n = [...Array(7)].filter((_, j) => have.has(dayOf(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + j)))).length, left = P.aim - n, r = mine7(), run = r && r.d >= dayOf(monday(1)) ? r.n : 0, at = (w, need) => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 7 * w + 7 - need, 10).getTime();
    if (left > 0) add({ i: 'streak0', k: 'streak', t: at(0, left), need: left, run }); if (P.aim < 7) add({ i: 'streak1', k: 'streak', t: at(1, P.aim), need: P.aim, run: left > 0 ? 0 : run }); }
  return o.sort((a, b) => a.t - b.t).slice(0, 20);
};
const syncReminders = async () => {
  if (!cloud?.push || !user || !F.me || demo || !ready || !F.sent) return; const u = user.uid, l = reminders(), k = devices().length ? sig({ u, l, d: devices(), m: P.mute || {}, n: F.me.name }) : ''; if (k === (LS.get('aft-sched') || '')) return;
  try { if (await cloud.remind(l, !k) === 200 && user?.uid === u) LS.set('aft-sched', k); } catch {}
};
/* Notifications. Each device that turned them on keeps its push address in the profile (P.push), and the share page carries
   it so the sender can reach it for friends. An address is useless without the sender's own key. */
const ALERTS = { rest: 'Your rest ends while you’re outside the app', plan: 'Friends plan or join a session, and an hour before it starts', streak: 'It’s the last chance to hit your weekly target', friend: 'You get a friend request or a new friend', checkin: 'A friend checks in', cheer: 'Someone cheers your workout', nudge: 'Someone nudges you', with: 'Someone says you trained together' };
const devices = () => Object.values(P.push || {}).filter(v => v?.e && Date.now() - v.t < 60 * 864e5).sort((a, b) => b.t - a.t).slice(0, 4).map(({ e, p, a }) => ({ e, p, a }));
const dev = () => { let d = LS.get('aft-dev'); if (!d) LS.set('aft-dev', d = 'd' + newId()); return d; };
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushOn = () => canPush() && Notification.permission === 'granted' && LS.get('aft-push') === user?.uid && !!P.push?.[dev()]?.e;
const subscribe = async key => {
  const reg = await navigator.serviceWorker.ready, k = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); let s = await reg.pushManager.getSubscription();
  if (s && s.options?.applicationServerKey && String(new Uint8Array(s.options.applicationServerKey)) !== String(k)) { await s.unsubscribe(); s = null; }
  s ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); const j = s.toJSON();
  LS.set('aft-push', user.uid); put('profile', { push: { [dev()]: { e: j.endpoint, p: j.keys.p256dh, a: j.keys.auth, t: Date.now() } } });
};
/* Once per visit: phones change their push address now and then, and an address not seen for 60 days is dropped. */
const renew = async () => { if (!cloud?.push || demo || F.renewed || !ready || !user || !pushOn()) return; F.renewed = true; try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(), v = P.push[dev()]; if (s?.endpoint === v.e && Date.now() - v.t < 7 * 864e5) return; await subscribe(await cloud.pushKey()); shareSoon(); } catch {} };
const pushOff = async () => { if (!canPush() || LS.get('aft-push') !== user?.uid) return; LS.set('aft-push', ''); if (P.push?.[dev()]) put('profile', { push: { [dev()]: 0 } }); try { await (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.unsubscribe(); } catch {} };
const reach = (id, k) => !!(cloud?.push && !demo && F.seen[id]?.push && !F.seen[id].mute.includes(k));
/* `sure` skips the check here for someone whose page hasn't loaded yet; the sender checks it anyway. */
const ring = (id, k, d, x, sure) => { if ((sure ? cloud?.push && !demo : reach(id, { in: 'plan', off: 'plan' }[k] || k)) && !(k === 'checkin' && P.hide?.[d])) cloud.ring({ to: id, k, d, ...x }).catch(() => {}); };
/* A check-in waits a few seconds, so Undo means nobody hears about it. Leaving the app sends it straight away. */
let arrive = null;
const arrived = g => { const d = dayOf(), go = () => { clearTimeout(arrive?.t); arrive = null; if (P.visits?.[g + '|' + d]) for (const l of pals()) ring(other(l), 'checkin', d, { g }); }; clearTimeout(arrive?.t); arrive = { go, t: setTimeout(go, 6000) }; };
document.addEventListener('visibilitychange', () => { if (document.hidden) arrive?.go(); });
/* Phones freeze the app once you leave it, so the end of a rest has to come from outside. Asked for on the way out, called off on the way back, in that order. */
let away = false, restQ = Promise.resolve();
const restCall = m => { restQ = restQ.then(() => cloud.rest(m)).catch(() => {}); };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (restTick && restEnd - Date.now() > 4e3 && cloud?.push && !demo && F.me && pushOn() && !P.mute?.rest) { away = true; restCall({ at: restEnd, e: P.push[dev()].e }); } return; }
  if (!away) return; away = false; if (restEnd > Date.now()) restCall({ at: 0 });
  navigator.serviceWorker.ready.then(r => r.getNotifications({ tag: 'rest' })).then(l => l.forEach(n => n.close())).catch(() => {});
});
const alertsBox = () => {
  if (!cloud.push) return ''; const ios = /iPhone|iPad/.test(navigator.userAgent), t = s => `<p class="quiet">${s}</p>`;
  const on = canPush() && Notification.permission !== 'denied' && pushOn(); return (on ? '<details class="fold" id="fo-note"><summary>Notifications are on</summary>' : '<div class="fold"><h2>Notifications</h2>') + (!canPush() ? t(ios ? 'On iPhone, notifications need Rack Atlas on your Home Screen. In Safari, tap Share, then Add to Home Screen. Open it from there and come back to this page.' : 'This browser can’t show notifications. Try Chrome, Edge or Firefox.')
    : Notification.permission === 'denied' ? t('Notifications are blocked for Rack Atlas. Allow them in your phone or browser settings, then come back.')
    : pushOn() ? `${t('Tell me when:')}${Object.entries(ALERTS).map(([k, n]) => `<label class="check"><input type="checkbox" data-alert="${k}" ${P.mute?.[k] ? '' : 'checked'}>${n}</label>`).join('')}<div class="btns"><button class="ghost" data-act="pushtest">Send a test</button><button class="ghost" data-act="pushoff">Turn off on this device</button></div>`
    : `${t('Hear from your friends when the app is closed: planned sessions, check-ins, cheers and nudges. You’ll also get reminders for your sessions and weekly target, and hear when your rest is over.')}<div class="btns" style="margin-top:12px"><button class="go" data-act="pushon">Turn on notifications</button></div>`) + (on ? '</details>' : '</div>');
};
const openPal = new Set(), palN = {};
const friendPage = () => {
  const v = $('v-friend'), l = pals().find(i => other(i) === palId), o = l && F.seen[palId], back = '<a class="back" href="#friends">All friends</a>';
  if (!l || !o) { v.innerHTML = `<div class="band"><p>${back}</p><h1 style="margin-top:10px">${l ? '@' + esc(nameOf(l)) : 'Friend'}</h1><p style="margin-top:14px">${!F.on && user ? 'Loading…' : l && o === undefined ? 'Loading…' : l ? 'They aren’t sharing at the moment.' : 'You aren’t friends with this person.'}</p>${l ? `<div class="btns"><button class="ghost" data-act="unfriend" data-id="${esc(l.id)}">Remove friend</button></div>` : ''}</div>`; return; }
  const ds = Object.keys(o.days).sort().reverse(), w = week(), mon = dayOf().slice(0, 7), wk = ds.filter(d => w.includes(d)), num = x => x.reduce((n, i) => n + i.s.length, 0), did = x => tally(x.flatMap(i => i.s)).filter(t => !t.endsWith(' ' + unit())).join(', '), lifts = x => strength(x.flatMap(i => i.s));
  const all2 = Object.keys(o.bests).map(k => ({ k, t: o.bests[k], m: BASE[k] && byEx[k] ? top(byEx[k]) : null })).sort((a, b) => !!b.m - !!a.m), both = all2.filter(b => !b.t.s), long = all2.filter(b => b.t.s), edge = (a, b) => a && b && rank(a, b) > 0, same = o.spots.filter(v => spot(v.x) && setsOf(v.x, v.g).length).map(t => ({ t, m: top(setsOf(t.x, t.g)) })), more = palN[palId] || 5, nTog = Object.keys(P.with || {}).filter(k => k.slice(11) === palId && together(palId, k.slice(0, 10)) && (said(palId, k.slice(0, 10)) || k.slice(0, 10) < dayOf(new Date(Date.now() - 2 * 864e5)))).map(k => k.slice(0, 10)).sort().reverse();
  const duel = (n, t, m) => `<tr><td>${n}</td><td>${edge(t, m) ? `<span class="pb">${lift(t)}</span>` : `<b>${lift(t)}</b>`}</td><td>${m ? edge(m, t) ? `<span class="pb">${lift(m)}</span>` : `<b>${lift(m)}</b>` : '<span class="quiet">Not yet</span>'}</td></tr>`, heads = `<thead><tr><th>Exercise</th><th>@${esc(o.name)}</th><th>You</th></tr></thead>`;
  v.innerHTML = `<div class="band"><p>${back}</p><h1 style="margin:10px 0 8px">@${esc(o.name)}</h1><p class="quiet">${esc(gist(o, palId))}</p><div style="margin:16px 0 24px">${dots(o)}<small class="quiet" style="display:block;margin-top:8px">${aimText(o, wk.length)}</small>${bothText(o)}${(b => b ? `<div class="btns" style="margin-top:14px">${b}</div>` : '')((h => h.includes('nudge') ? h : '')(palBtn({ ...o, id: palId })))}</div>
    <dl class="stats"><div><dt>Days this week</dt><dd>${wk.length}</dd></div><div><dt>Sets this week</dt><dd>${wk.reduce((n, d) => n + lifts(o.days[d].x), 0)}</dd></div><div><dt>Days this month</dt><dd>${ds.filter(d => d.slice(0, 7) === mon).length}</dd></div><div><dt>Trained together</dt><dd>${nTog.length}${nTog.length ? `<small>Last ${esc(when(nTog[0]).toLowerCase())}</small>` : ''}</dd></div></dl></div>
  <div class="band two" style="padding-top:0"><div><h2>Workouts</h2>${ds.length ? ds.slice(0, more).map(d => { const x = o.days[d], n = num(x.x), t = `<b>${parseDay(d).toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' })}</b>${x.pb ? ` <span class="pb">${plural(x.pb, 'PB')}</span>` : ''}<small>${esc([byId[x.g]?.name, n ? did(x.x) : 'checked in'].filter(Boolean).join(', ') + withText(mates(palId, o, d)))}</small>`;
      return n ? `<details class="day" data-pal="${d}" ${openPal.has(palId + d) ? 'open' : ''}><summary>${t}</summary>${x.x.map(i => `<div class="palx"><b>${esc(i.n)}</b><span>${i.s.map(s => esc(lift(s))).join(', ')}</span></div>`).join('')}<div class="btns palb">${lately(d) ? cheerBtn(palId, d) : ''}<button class="ghost sm" data-act="paldo" data-id="${d}">Do this today</button><button class="ghost sm" data-act="palsave" data-id="${d}">Save as routine</button></div></details>` : `<div class="day plain">${t}</div>`; }).join('') + (ds.length > more ? '<button class="ghost" style="margin-top:14px" data-act="palmore">Show older workouts</button>' : '') : '<p>Nothing logged yet.</p>'}</div>
    <div><h2>Bests, side by side</h2>${all2.length || o.spots.length ? `${both.length ? `<h3>Free weights and bodyweight</h3><table class="bst">${heads}<tbody>${both.map(({ t, m }) => duel(esc(t.n), t, m)).join('')}</tbody></table>` : ''}${long.length ? `<h3 style="margin-top:24px">Cardio and holds, longest</h3><table class="bst air">${heads}<tbody>${long.map(({ t, m }) => duel(esc(t.n), t, m)).join('')}</tbody></table>` : ''}<h3 style="margin-top:24px">Same machine, same outlet</h3>${same.length ? `<table class="bst">${heads}<tbody>${same.map(({ t, m }) => duel(`${esc(EX[t.x][0])}<small>${esc(gymName(t.g))}</small>`, t, m)).join('')}</tbody></table>` : '<p class="quiet">Machines and cables only compare once you’ve both used the same one at the same outlet.</p>'}<p class="quiet" style="margin-top:12px">The better one is highlighted: the longest time, or the stronger set by estimated one-rep max.</p>` : '<p>No bests yet.</p>'}
      <div class="btns"><button class="ghost" data-act="unfriend" data-id="${esc(l.id)}">Remove friend</button></div></div></div>`;
};
const clean = s => s.trim().toLowerCase().replace(/^@+/, '');
const WHY = e => e?.code === 'unavailable' || navigator.onLine === false ? 'You’re offline. Try again when you have signal.' : 'That didn’t work. Try again.';
const claimName = async f => {
  const n = clean(f.querySelector('#f-name').value), er = f.querySelector('#f-err'), old = F.me?.name, b = f.querySelector('.go'); er.textContent = '';
  if (!NAME.test(n)) { er.textContent = 'Use 3 to 20 letters, numbers or underscores, starting with a letter.'; return; }
  if (n === old) { er.textContent = 'That’s already your username.'; return; }
  if (navigator.onLine === false) { er.textContent = WHY(); return; }
  if (F.wait) return; b.disabled = true; F.wait = true;
  try {
    for (let i = 0; !ready && i < 80; i++) await new Promise(r => setTimeout(r, 100)); if (!ready) { er.textContent = 'Your saved lifts are still loading. Try again in a moment.'; return; }
    let had; try { had = await cloud.friends.find(n); } catch (e) { if (e?.code !== 'permission-denied') throw e; had = true; }
    if (had) { er.textContent = `@${n} is taken. Try another.`; return; }
    const s = outgoing(); await cloud.friends.claim(user.uid, n, old, { at: Date.now(), ...s }, F.hid); F.sent = sig(s); const first = !F.me; F.me = { ...s, name: n }; if (first) mine(); f.querySelector('#f-name').value = ''; document.activeElement?.blur(); if ($('chname')) $('chname').open = false; if (old) toast(`You’re @${n}`); else if (!await join(n)) toast(`You’re @${n}`); scrollTo(0, 0);
  } catch (e) { er.textContent = e?.code === 'permission-denied' ? `@${n} can’t be used. Try another.` : WHY(e); }
  finally { b.disabled = false; F.wait = false; if (!er.textContent) refresh(); }
};
/* An invite waiting to be used: {n: their username, id, code}, or only {n} for links made before codes. */
const invite = () => { const i = LS.get('aft-invite'); return isObj(i) && NAME.test(i.n) && !(i.id && i.id === user?.uid) ? i : typeof i === 'string' && NAME.test(i) ? { n: i } : null; };
const request = async (n, mine) => {
  let d = null; try { d = await cloud.friends.find(n); } catch (e) { if (e?.code !== 'permission-denied') throw e; }
  const id = d?.uid; if (!id) throw { say: `No one is called @${n}. Check the spelling with them, or ask for their invite link.` }; if (id === user.uid) throw { say: 'That’s you.' };
  const l = F.links.find(i => i.users.includes(id)); if (l?.ok) throw { say: `You’re already friends with @${n}.` }; if (l && l.from === user.uid) throw { say: `You’ve already asked @${n}.` };
  if (l) { await cloud.friends.answer(l.id, true); ring(id, 'accepted', dayOf(), {}, true); return `You and @${n} are now friends`; } await cloud.friends.ask(user.uid, mine, id, n); ring(id, 'request', dayOf(), {}, true); return `Request sent to @${n}`;
};
const join = async mine => {
  const i = invite(); if (!i || i.n === mine) { LS.set('aft-invite', ''); return false; }
  try {
    const l = i.id && F.links.find(k => k.users.includes(i.id)); let t = `You and @${i.n} are now friends`;
    if (l?.ok) t = `You’re already friends with @${i.n}.`; else if (!i.code) t = await request(i.n, mine);
    else if (l && l.from !== user.uid) { await cloud.friends.answer(l.id, true); ring(i.id, 'accepted', dayOf(), {}, true); }
    else try { await cloud.friends.join(user.uid, mine, i.id, i.n, i.code, !!l); ring(i.id, 'joined', dayOf(), {}, true); } catch (e) { if (e?.code !== 'permission-denied') throw e; /* The link was replaced since: fall back to asking. */ t = await request(i.n, mine); }
    LS.set('aft-invite', ''); toast(t);
  } catch (e) { if (e?.say) LS.set('aft-invite', ''); toast(e?.say || WHY(e)); }
  if (view === 'friends') refresh(); return true;
};
/* Someone you turn away shouldn't get back in with a link you sent earlier. */
const newCode = async () => { const c = await cloud.friends.code(user.uid, true); F.code = c; return c; };
const addFriend = async f => {
  const i = $('f-add'), n = clean(i.value), er = f.querySelector('#f-err'), b = f.querySelector('.go'); er.textContent = '';
  if (!NAME.test(n)) { er.textContent = 'Type their username, for example alex_lifts.'; return; } if (n === F.me.name) { er.textContent = 'That’s you.'; return; }
  if (navigator.onLine === false) { er.textContent = WHY(); return; }
  b.disabled = true;
  try {
    const t = await request(n, F.me.name);
    LS.set('aft-invite', ''); i.value = ''; document.activeElement?.blur(); toast(t);
  } catch (e) { er.textContent = e?.say || WHY(e); } finally { b.disabled = false; if (!er.textContent) friends(); }
};
document.addEventListener('submit', e => { if (e.target.id === 'nameform') { e.preventDefault(); claimName(e.target); } else if (e.target.id === 'addform') { e.preventDefault(); addFriend(e.target); } else if (e.target.id === 'planform') { e.preventDefault(); addPlan(); } else if (e.target.id === 'fbform') { e.preventDefault(); sendNote(); } });
document.addEventListener('input', e => { if (e.target.id === 'fb-x') draft.x = e.target.value; });
document.addEventListener('change', e => { if (e.target.id === 'fb-k') { draft.k = e.target.value; return; } if (e.target.dataset?.note) { markNote(e.target); return; } if (e.target.id === 'fr-gym') { F.gym = e.target.value; return; } if (e.target.name === 'pl-who') { $('pl-some').hidden = e.target.value !== 'some'; return; } const al = e.target.dataset?.alert; if (al) { put('profile', { mute: { [al]: !e.target.checked } }); shareSoon(); return; } if (e.target.id === 'fr-aim') { const n = +e.target.value; e.target.blur(); put('profile', { aim: n }); shareSoon(); return; } if (e.target.id !== 'f-hid') return; const on = !e.target.checked, was = F.hid; F.hid = on; cloud.friends.hide(F.me.name, on).then(() => toast(on ? 'Only your invite link can add you now' : 'People can find you by username'), x => { F.hid = was; toast(WHY(x)); refresh(); }); });
document.addEventListener('toggle', e => { const d = e.target.dataset?.pal; if (d) openPal[e.target.open ? 'add' : 'delete'](palId + d); }, true);
/* A second tap confirms what can't be undone. */
const twice = (k, t, f) => { if (twice.k !== k) { twice.k = k; setTimeout(() => { twice.k = ''; }, 6000); toast(t); return; } twice.k = ''; f(); };
const did = (p, t) => p.then(() => t && toast(t), e => toast(WHY(e)));

/* ---------- routing and events ---------- */
let view = '';
const refresh = () => { derive(); if (view === 'outlets') outlets(); else if (view === 'gym') gymPage(); else if (view === 'log') logPage(); else if (view === 'progress') progress(); else if (view === 'compare') compare(); else if (view === 'friends') friends(); else if (view === 'friend') friendPage(); else if (view === 'plan') planPage(); else if (view === 'feedback') feedback(); };
const route = () => {
  const key = location.hash.match(/^#inbox-([A-Za-z0-9]{32,90})$/)?.[1]; if (key) { LS.set('aft-inbox', key); history.replaceState(null, '', '#feedback'); }
  const h = location.hash.slice(1); gymId = h.startsWith('outlet-') ? h.slice(7) : null; palId = h.startsWith('friend-') ? h.slice(7) : null; const inv = h.match(/^(?:add-([a-z][a-z0-9_]{2,19})|join-([a-z][a-z0-9_]{2,19})-([A-Za-z0-9]{6,128})-([A-Za-z0-9]{16,40}))$/i); if (inv) { LS.set('aft-invite', inv[1] ? { n: inv[1].toLowerCase() } : { n: inv[2].toLowerCase(), id: inv[3], code: inv[4] }); if (cloud?.on) { history.replaceState(null, '', '#friends'); return route(); } }
  const n = gymId ? 'gym' : palId && cloud?.on ? 'friend' : Object.hasOwn(PARTS, h) ? 'progress' : ['log', 'compare', ...(cloud?.on ? ['friends', 'plan'] : []), ...(cloud?.push ? ['feedback'] : [])].includes(h) ? h : 'outlets';
  if (document.activeElement?.closest?.('main')) document.activeElement.blur();
  /* Friends and Me share a few boxes, so only the one you're on is kept in the page. */
  if (n !== 'friends') { fresh.clear(); $('v-friends').innerHTML = ''; } if (n !== 'progress') $('v-progress').innerHTML = ''; else tab = PARTS[h];
  view = n; $('fbk').hidden = !cloud?.push; n === 'feedback' ? $('fbk').setAttribute('aria-current', 'page') : $('fbk').removeAttribute('aria-current'); if (n !== 'feedback') { came = h; fbFresh.clear(); } for (const k of ['outlets', 'gym', 'log', 'progress', 'compare', 'friends', 'friend', 'plan', 'feedback']) $('v-' + k).hidden = k !== n;
  document.querySelectorAll('.top nav a').forEach(a => a.getAttribute('href') === '#' + (['gym', 'compare'].includes(n) ? 'outlets' : ['friend', 'plan'].includes(n) ? 'friends' : n === 'progress' ? 'me' : n) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('v-plan').innerHTML = $('v-feedback').innerHTML = ''; showStatus(); refresh(); scrollTo(0, 0);
};
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
let toastT = 0; const toast = (t, win, undo) => { const o = $('toast'); o.textContent = t; o.className = win ? 'win' : ''; if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { undo(); o.hidden = true; }; o.append(b); } o.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { o.hidden = true; }, undo ? 8000 : 4000); };
const unedit = () => { D.edit = null; D.d = ''; D.n = ''; D.e = ''; D.dirty = false; filled = ''; $('backdate').open = false; if (D.back) { D.gym = D.back.gym; D.ex = D.back.ex; D.back = null; } };
const strip = s => ({ t: s.t, d: s.d, g: s.g, x: s.x, w: s.w, r: s.r, e: s.e || '', n: s.n || '', ...(s.p ? { p: s.p } : {}) });
const acts = {
  fav: id => put('profile', { fav: { [id]: P.fav?.[id] ? 0 : 1 } }), home: id => put('profile', { home: P.home === id ? '' : id }),
  visit: id => { put('profile', { visits: { [id + '|' + dayOf()]: Date.now() } }); arrived(id); toast('Checked in', false, () => put('profile', { visits: { [id + '|' + dayOf()]: 0 } })); },
  planat: id => { planAt = id; go('plan'); },
  train: id => { if (D.gym !== id || D.edit) D.dirty = false; D.gym = id; D.edit = null; keep(); go('log'); }, golog: () => go('log'), allbests: () => { allBests = !allBests; progress(); }, see: id => { const i = id.indexOf('|'); px = i < 0 ? id : id.slice(0, i); if (i >= 0) pg = id.slice(i + 1); histN = 5; go('exercise'); }, hist: () => { histN += 10; progress(); }, days: () => { dayN += 10; $('days').innerHTML = workouts(); },
  edit: id => { const s = sets.find(q => q.id === id), f = formOf(s), back = D.edit ? D.back : { gym: D.gym, ex: D.ex }; D = { ss: D.ss, back, gym: s.g, ex: s.x, ...f, e: s.e || '', n: s.n || '', d: s.d, edit: id }; $('backdate').open = true; $('f-e').value = D.e; go('log'); },
  del: id => { const s = sets.find(q => q.id === id); if (D.edit === id) unedit(); put(s.doc, { sets: { [id]: null } }); toast('Set deleted', false, () => put(s.doc, { sets: { [id]: strip(s) } })); },
  demo: () => { demo = true; docs = sample(); D.gym = ''; D.dirty = false; D.edit = null; filled = ''; px = 'bench'; showStatus(); refresh(); }, 'demo-off': () => { demo = false; D.gym = ''; D.dirty = false; D.edit = null; D.w = ''; filled = ''; showStatus(); overlay(); },
  tellall: async (id, b) => {
    const g = byId[id], f = g && tosend(g); if (!g || !Object.keys(f).length || b?.disabled) return; if (b) { b.disabled = true; b.textContent = 'Sending…'; }
    try { await cloud.count(id, f, !!F.me); LS.set('aft-sent', { ...(LS.get('aft-sent') || {}), [id]: JSON.stringify(f) }); toast('Sent. Thank you.', true); } catch (e) { toast(e?.code === 429 ? 'That’s a lot for one day. Try again tomorrow.' : 'That didn’t send. Try again when you have signal.'); }
    if (gymId === id && $('g-send')) $('g-send').innerHTML = shareBox(g);
  },
  racksee: id => { go('outlet-' + id); setTimeout(() => acts.note('racks'), 120); },
  factyes: async (id, b) => settle(id, [...b.closest('li').querySelectorAll('input:checked')].map(i => i.value), b), factno: (id, b) => settle(id, [], b),
  factoff: async (id, b) => { const [g, k] = id.split('|'); b.disabled = true; try { await cloud.settle({ g, k }, LS.get('aft-inbox')); figs.live = figs.live.filter(r => r.g !== g || r.k !== k); delete FACTS[g]?.[k]; LS.set('aft-facts', FACTS); showFigs(); toast('Taken off'); } catch { b.disabled = false; toast('That didn’t save. Try again.'); } },
  note: k => { const f = $('n-' + k); f.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); },
  map: () => { const on = $('v-outlets').classList.toggle('mapon'); $('mapbtn').textContent = on ? 'Hide map' : 'Show map'; drawPins(); },
  find: id => findOpen(id), findx: () => $('finder').close(), palmore: () => { palN[palId] = (palN[palId] || 5) + 10; friendPage(); }, findpals: () => findPals(), findwith: () => findPals('with'), found: k => { const el = $(FD.id); $('finder').close(); if (FD.id === 'pals') { go('friend-' + k); return; } if (FD.id === 'with') { acts.with(dayOf() + '|' + k); return; } if (!el) return; el.value = k; el.dispatchEvent(new Event('change', { bubbles: true })); },
  findnew: () => { const q = $('fd-q').value.trim().slice(0, 40); $('finder').close(); XE = null; $('newex').open = true; $('x-name').value = q.charAt(0).toUpperCase() + q.slice(1); routines(); $('newex').scrollIntoView({ block: 'center' }); $('x-m').focus(); },
  locate: () => locateMe(), clear: () => { $('locmsg').hidden = true; code = codeNote = ''; want.clear(); chips(); for (const i of ['q', 'region', 'near']) $(i).value = ''; $('show').value = 'all'; latest(); if ($('sort').value === 'near') $('sort').value = 'name'; here = null; hereName = ''; sel = null; limit = 30; setView(HOME); outlets(); },
  want: k => { want.has(k) ? want.delete(k) : want.add(k); chips(); limit = 30; sel = null; outlets(); },
  run: id => { const l = isObj(id) ? id : id === 'last' ? lastDay() : id.startsWith('day:') ? lastDay(id.slice(4)) : null, o = l ? [l.n, l.x, l.l] : P.routines?.[id] ? [P.routines[id].n, P.routines[id].x, P.routines[id].l] : PRESET[id]; if (!o) return; D.ss = null; put('profile', { run: { n: o[0], x: o[1], l: o[2] || [], d: dayOf() } }); enter(o[1].find(x => EX[x]) || 'bench'); keep(); if (view === 'log') logPage(); else go('log'); }, endrun: () => { D.ss = null; keep(); put('profile', { run: { d: '' } }); },
  pick: x => { enter(x, true); keep(); logPage(); $('logtitle').scrollIntoView({ block: 'nearest' }); },
  max: () => {
    if (!byId[D.gym]) { toast('Choose an outlet first.'); return; }
    const key = D.gym + '|' + D.ex, k = capOf(D.ex, D.gym), w = num(D.w), save = v => put('profile', { caps: { [key]: v } });
    if (k && w === show(k)) { save(0); toast('No longer marked as the max', false, () => save(k)); return; }
    if (k) { D.w = String(show(k)); D.dirty = true; D.day = dayOf(); keep(); logPage(); return; }
    if (!w) { toast('Enter the weight first, then mark it.'); return; }
    save(+(unit() === 'lb' ? w / LB : w).toFixed(3)); const t = target(D.ex, D.gym); if (t && show(t.w) === w && !sets.some(s => s.x === D.ex && s.g === D.gym && s.d === dayOf())) { D.r = String(t.r); keep(); logPage(); } toast(`${w} ${unit()} saved as the max at ${byId[D.gym].name}`, false, () => save(0));
  },
  sspick: x => { moveTo(x); keep(); logPage(); }, ssend: () => { D.ss = null; keep(); logPage(); toast('Superset ended'); },
  xedit: k => { XE = k; const v = P.custom[k]; $('x-name').value = v[0]; $('x-m').value = v[1]; $('x-t').value = v[2]; routines(); $('x-name').focus(); }, xstop: () => { XE = null; $('x-name').value = ''; routines(); },
  xdel: k => { const v = P.custom[k]; if (XE === k) acts.xstop(); if (D.ex === k) { D.ex = 'bench'; D.ss = null; D.dirty = false; keep(); } put('profile', { custom: { [k]: null } }); toast(v[0] + ' deleted', false, () => put('profile', { custom: { [k]: v } })); },
  radd: () => { const x = $('r-ex').value; if (x && !RD.includes(x)) { RD.push(x); RL.push(0); } routines(); }, rdel: i => { RD.splice(+i, 1); RL.splice(+i, 1); RL[0] = 0; routines(); }, rlink: i => { RL[+i] = RL[+i] ? 0 : 1; routines(); },
  rsave: () => { const n = $('r-name').value.trim(); if (!n || !RD.length) { toast('Give it a name and at least one exercise.'); return; } put('profile', { routines: { ['r' + newId()]: { n, x: RD, l: RL.slice(0, RD.length) } } }); RD = []; RL = []; $('r-name').value = ''; $('mkr').open = false; logPage(); toast(n + ' saved'); },
  rkill: id => { const o = P.routines[id]; put('profile', { routines: { [id]: null } }); toast(o.n + ' deleted', false, () => put('profile', { routines: { [id]: o } })); },
  bw: () => { const v = num($('p-bw').value); if (!v || v > 600) { toast('Enter your weight as a number.'); return; } $('p-bw').value = ''; put('profile', { bw: { [dayOf()]: +(unit() === 'lb' ? v / LB : v).toFixed(2) } }); toast('Bodyweight saved'); },
  import: () => { const o = parseCsv($('i-csv').value.trim(), $('i-gym').value, $('i-u').value); if (!o || !o.n) { toast('No sets found. The first line should name the columns: date, exercise, weight and reps.'); return; } if (Object.keys(o.custom).length) put('profile', { custom: o.custom }); for (const k in o.out) put(k, { sets: o.out[k] }); toast(`${o.n} ${o.n === 1 ? 'set' : 'sets'} imported${o.bad ? `, ${o.bad} ${o.bad === 1 ? 'row' : 'rows'} skipped` : ''}`); $('i-csv').value = ''; px = null; progress(); },
  finish: () => {
    done(finished() ? '' : dayOf());
    if (fin) { stopRest(); paused = { ss: D.ss, run: P.run?.d === dayOf() && P.run.x ? P.run : null }; D.ss = null; keep(); if (paused.run) put('profile', { run: { d: '' } }); }
    else if (paused) { D.ss = paused.ss; keep(); if (paused.run) put('profile', { run: paused.run }); paused = null; }
    logPage(); if (fin) document.querySelector('.fin')?.scrollIntoView({ block: 'center' });
  },
  share: async () => { const f = finish(sets.filter(s => s.d === dayOf() && s.e !== 'W')), t = `${niceDay(dayOf())}${f.at ? ', ' + f.at : ''}\n${f.rows.map(q => `${EX[q.x]?.[0] || q.x}: ${lift(q.b)} (${q.t.toLowerCase()})`).join('\n')}\n${[f.n ? `${f.n} ${f.n === 1 ? 'set' : 'sets'}` : '', f.vol ? `${f.vol.toLocaleString()} ${unit()}` : '', f.air ? span(f.air) + ' cardio' : ''].filter(Boolean).join(', ')}${f.mins ? `, ${f.mins} min` : ''}${f.pbs ? `, ${f.pbs} PB` : ''}`; try { await navigator.clipboard.writeText(t); toast('Summary copied'); } catch { toast('This browser blocked copying.'); } },
  safe: () => { go('settings'); setTimeout(() => $(cloud?.on ? 'safe' : 'data')?.scrollIntoView({ block: 'start' }), 60); },
  backup: async () => {
    if (demo) { toast('Leave the sample first.'); return; } if (!ready) { toast('Wait until your saved lifts have loaded.'); return; }
    if (cloud) { const t = await packed(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain' })); a.download = 'rack-atlas-' + dayOf() + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); LS.set('aft-unsaved', 0); toast('Backup downloaded'); showStatus(); return; }
    const made = packed(); let ok = false;
    try { if (self.ClipboardItem && navigator.clipboard?.write) { await navigator.clipboard.write([new ClipboardItem({ 'text/plain': made.then(t => new Blob([t], { type: 'text/plain' })) })]); ok = true; } } catch {}
    const t = await made; if (!ok) try { await navigator.clipboard.writeText(t); ok = true; } catch {}
    const o = $('b-out'); if (o) { $('b-box').hidden = false; o.value = t; if (!ok) o.select(); }
    if (ok) { LS.set('aft-unsaved', 0); showStatus(); } toast(ok ? 'Backup copied. Paste it somewhere safe.' : 'Copying was blocked. Select the text below and copy it.');
  },
  restore: () => { const t = $('b-in').value; if (!t.trim()) { toast('Paste your backup first.'); return; } $('b-in').value = ''; restore(t); },
  copynotes: async () => { try { await navigator.clipboard.writeText(inbox.map(n => `${dayOf(new Date(n.t))} [${n.k}] [${n.s || 'new'}] ${n.n ? '@' + n.n : 'no name'} (${n.d}, ${n.v})\n${n.x}${n.r ? '\nReply: ' + n.r : ''}`).join('\n\n')); toast('Copied'); } catch { toast('This browser blocked copying.'); } },
  ivgo: () => ivStart(), ivopen: () => { if (IV && !$('ivd').open) $('ivd').showModal(); }, ivmin: () => $('ivd').close(), ivhold: () => ivHold(), ivskip: () => ivSkip(), ivend: () => ivFinish(),
  google: () => auth('google'), forgot: () => auth('forgot'),
  accept: id => did(cloud.friends.answer(id, true).then(() => { const l = F.links.find(i => i.id === id); if (l) ring(other(l), 'accepted', dayOf(), {}, true); }), 'You’re now friends'), decline: id => { did(cloud.friends.answer(id, false), 'Request declined'); newCode().catch(() => {}); }, unask: id => did(cloud.friends.drop(id), 'Request cancelled'),
  unfriend: id => twice(id, 'Tap again to remove them. Neither of you will see the other’s workouts.', () => { const l = F.links.find(i => i.id === id), off = {}; if (l) for (const [k] of live(P.going)) if (k.startsWith(other(l) + '|')) off[k] = 0; if (Object.keys(off).length) { put('profile', { going: off }); shareNow(); } go('friends'); did(cloud.friends.drop(id), 'Friend removed'); newCode().catch(() => {}); }),
  install: async () => { const i = installer; installer = null; if (i) { i.prompt(); await i.userChoice.catch(() => {}); } refresh(); }, gofriends: () => go('friends'),
  imin: k => { const s = meetups().find(s => s.o + '|' + s.i === k); if (!s) return; const tell = () => ring(s.o, 'in', dayOf(), { g: s.g, at: s.at, i: s.i }), v = { going: { [k]: { g: s.g, at: s.at, ...(s.p ? { p: 1 } : {}) } } };
    if (s.p) { cloud.friends.going(s.i, user.uid, true).then(() => { put('profile', v); shareNow(); tell(); toast(`You’re in. ${slot(s.at)}.`); }, e => toast(WHY(e))); return; }
    put('profile', v); shareNow().then(tell); toast(`You’re in. ${slot(s.at)}.`); },
  notin: k => { const s = meetups().find(s => s.o + '|' + s.i === k), was = P.going?.[k]; put('profile', { going: { [k]: 0 } }); if (s?.p && s.going) cloud.friends.going(s.i, user.uid, false).catch(e => toast(WHY(e))); shareNow();
    toast('You’re not going', false, () => { if (s?.p && !was) { put('profile', { going: { [k]: null } }); return; } if (s?.p) cloud.friends.going(s.i, user.uid, true).catch(() => {}); put('profile', { going: { [k]: was || null } }); shareNow(); }); },
  unplan: i => twice('unplan' + i, 'Tap Cancel again to call off this session.', () => { const v = P.plans?.[i]; if (!v) return; const them = inIds({ o: user.uid, i, p: v.p }); put('profile', { plans: { [i]: 0 } }); Promise.all([shareNow(), v.p ? cloud.friends.uninvite(i).catch(() => {}) : 0]).then(() => { for (const id of them) ring(id, 'off', dayOf(), { g: v.g, at: v.at, i }, true); }); toast(them.length ? 'Cancelled. We’re telling whoever joined.' : 'Cancelled'); }), join: () => join(F.me.name), nojoin: () => { LS.set('aft-invite', ''); friends(); },
  newlink: () => did(newCode(), 'Your old link no longer works. Invite a friend now sends the new one.'),
  checkin: () => { const g = $('fr-gym').value; if (!g) { toast('Choose your outlet first.'); return; } document.activeElement?.blur(); acts.visit(g); D.gym = g; keep(); shareNow(); },
  with: k => { put('profile', { with: { [k]: P.with?.[k] !== true } }); const p = shareNow(); if (P.with[k] === true) Promise.resolve(p).then(() => ring(k.slice(11), 'with', k.slice(0, 10))); },
  arrive: k => { const s = meetups().find(s => keyOf(s) === k); if (!s) return; acts.visit(s.g); D.gym = s.g; keep(); shareNow(); },
  came: k => { const i = k.split('|').pop(), id = k.slice(0, -i.length - 1), s = meetups().find(s => keyOf(s) === id); if (!s) return; const c = others(s).came; (F.came ||= {})[id] = c.includes(i) ? c.filter(x => x !== i) : [...c, i]; refresh(); },
  endsession: k => { const s = meetups().find(s => keyOf(s) === k); if (!s) return; const d = dayAt(s), { all, came } = others(s), w = {}; for (const i of all) { if (came.includes(i)) w[d + '|' + i] = true; else if (said(i, d) || P.with?.[d + '|' + i]) w[d + '|' + i] = false; }
    const tell = came.filter(i => !said(i, d)); put('profile', { done: { [k]: Date.now() }, with: w, ...(wasIn(d) ? {} : { visits: { [s.g + '|' + d]: Date.now() } }) }); Promise.resolve(shareNow()).then(() => { for (const i of tell) ring(i, 'with', d); }); toast(`Session finished. ${doneText(s)}`.trim(), true); },
  reopen: k => put('profile', { done: { [k]: 0 } }),
  nosession: k => { put('profile', { done: { [k]: -1 } }); toast('Removed', false, () => put('profile', { done: { [k]: 0 } })); },
  withyes: k => { const d = k.slice(0, 10), id = k.slice(11), g = F.seen[id]?.days[d]?.g, been = sets.some(s => s.d === d) || Object.keys(P.visits || {}).some(v => P.visits[v] && v.endsWith('|' + d)); put('profile', { with: { [k]: true }, ...(!been && byId[g] ? { visits: { [g + '|' + d]: Date.now() } } : {}) }); shareNow(); toast('Counted for both of you', true); },
  openday: d => { openDays.clear(); openDays.add(d); addEventListener('hashchange', () => $('day-' + d)?.scrollIntoView({ block: 'center' }), { once: true }); go('me'); },
  cheer: k => { if (P.cheer?.[k]) return; fresh.add(k); put('profile', { cheer: { [k]: Date.now() } }); shareSoon(); ring(k.split('|')[0], 'cheer', k.split('|')[1]); },
  nudge: id => { put('profile', { nudge: { [id]: dayOf() } }); shareNow(); ring(id, 'nudge', dayOf()); toast(reach(id, 'nudge') ? 'Nudged. They’ll get a notification.' : 'Nudged. They’ll see it when they open the app.'); },
  pushon: async () => { try { if (await Notification.requestPermission() !== 'granted') { refresh(); toast('Notifications stay off until you allow them.'); return; } toast('Turning on…'); await subscribe(await cloud.pushKey()); refresh(); await shareNow(); await acts.pushtest(); } catch { toast('That didn’t work. Check your connection and try again.'); } },
  pushtest: async () => { let s; try { s = await cloud.ring({ to: user.uid, k: 'test' }); } catch {} toast(s === 200 ? 'Test sent. It should appear in a moment.' : s === 204 ? 'Wait half a minute, then try again.' : 'The test couldn’t be sent. Try again later.'); },
  pushoff: async () => { await pushOff(); shareNow(); refresh(); toast('Notifications are off on this device'); },
  paldo: d => { const o = copyOf(d); if (!o) return; acts.run(o); toast(`Started ${o.n}. The weights suggested are yours.${o.miss}`); },
  palsave: d => { const o = copyOf(d); if (!o) return; put('profile', { routines: { ['r' + newId()]: { n: o.n, x: o.x, l: o.l } } }); toast(`Saved to your routines in Log.${o.miss}`); },
  withno: k => { put('profile', { with: { [k]: false } }); },
  invite: async () => { const t = `Train with me on Rack Atlas. I’m @${F.me.name}: ${inviteUrl()}`; if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text: t }); } catch {} return; } try { await navigator.clipboard.writeText(t); toast('Invite copied. Paste it to your friend.'); } catch { toast(inviteUrl()); } },
  hideday: d => { const on = !P.hide?.[d]; put('profile', { hide: { [d]: on } }); shareSoon(); toast(on ? 'Hidden from friends' : 'Friends can see it'); },
  signout: () => { if (pend.length && !acts.signout.sure) { acts.signout.sure = true; toast(`${plural(pend.length, 'change')} not sent yet and would be lost. Tap Sign out again to leave anyway.`); return; } acts.signout.sure = false; pushOff().then(() => LS.get('aft-sched') || F.t ? Promise.race([shareNow(), new Promise(r => setTimeout(r, 2500))]) : 0).finally(() => { LS.set('aft-sched', ''); cloud.signOut(); }); toast('Signed out'); },
  erase: async () => { if (!acts.erase.sure) { acts.erase.sure = true; setTimeout(() => { acts.erase.sure = false; }, 6000); toast('Tap again to delete everything for good.'); return; } acts.erase.sure = false; try { await pushOff(); if (cloud.push && LS.get('aft-sched')) await cloud.remind([], true).catch(() => {}); LS.set('aft-sched', ''); await cloud.erase({ name: F.me?.name, links: F.links.map(l => l.id), logs: Object.keys(docs) }); toast('Your account and lifts are deleted.'); } catch (e) { toast(e?.code === 'auth/requires-recent-login' ? 'Sign out, sign in again, then delete.' : 'That didn’t work. Nothing else changed; try again.'); } },
  retry: () => { if (!pend.length) { location.reload(); return; } stuck = false; showStatus(); flush(); },
  csv: async () => { const q = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }; const t = 'date,outlet,exercise,weight_kg,reps,effort,note,superset,seconds,distance_km,incline,level\n' + sets.map(s => [s.d, byId[s.g]?.name || s.g, EX[s.x]?.[0] || s.x, s.w, s.r, s.e === 'W' ? 'warm-up' : s.e, s.n, s.p, s.s, s.km, s.inc, s.lv].map(q).join(',')).join('\n'); try { await navigator.clipboard.writeText(t); toast(sets.length + (sets.length === 1 ? ' set' : ' sets') + ' copied. Paste into a spreadsheet.'); } catch { toast('Your browser blocked copying.'); } }
};
const AUTH = { 'auth/invalid-credential': 'That email and password don’t match an account.', 'auth/wrong-password': 'That email and password don’t match an account.', 'auth/user-not-found': 'That email and password don’t match an account.', 'auth/email-already-in-use': 'That email already has an account. Sign in, or reset the password.', 'auth/weak-password': 'Use at least 8 characters.', 'auth/invalid-email': 'Check the email address.', 'auth/too-many-requests': 'Too many tries. Wait a few minutes.', 'auth/network-request-failed': 'You seem to be offline.', 'auth/popup-blocked': 'Your browser blocked the Google window. Tap it once more, or use email.' };
let authing = false;
const auth = async how => {
  const m = $('a-mail').value.trim(), w = $('a-pass').value, say = t => { const p = $('a-err'); if (p) p.textContent = t; }; say(''); if (authing) return;
  if (how !== 'google' && !/^\S+@\S+\.\S+$/.test(m)) { say('Enter your email address.'); return; } if ((how === 'in' || how === 'up') && w.length < 8) { say(how === 'up' ? 'Choose a password of at least 8 characters.' : 'Enter your password.'); return; }
  authing = true; F.fresh = how !== 'forgot' && view;
  try { if (how === 'forgot') { await cloud.forgot(m); say('If that email has an account, a reset link is on its way.'); } else { await (how === 'google' ? cloud.google() : how === 'up' ? cloud.signUp(m, w) : cloud.signIn(m, w)); document.activeElement?.blur(); toast('Signed in'); } }
  catch (e) { F.fresh = false; if (!/popup-closed|cancelled-popup/.test(e?.code)) say(AUTH[e?.code] || 'That didn’t work. Try again.'); }
  authing = false;
};
document.addEventListener('submit', e => { if (e.target.id === 'auth') { e.preventDefault(); auth(e.submitter?.value === 'up' ? 'up' : e.submitter?.value === 'in' ? 'in' : e.target.querySelector('[name]').value || 'in'); } });
document.addEventListener('change', async e => { if (e.target.id !== 'b-file') return; const f = e.target.files[0]; if (!f) return; if (f.size > 2e7) { toast('That file is too big to be a backup.'); return; } e.target.blur(); restore(await f.text()); });
$('x-name').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('x-add').click(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) { if (b.tagName === 'BUTTON') b.blur(); acts[b.dataset.act](b.dataset.id, b); } });
const chips = () => { $('chips').innerHTML = [['now', 'Staffed now'], ...Object.entries(TAGS)].map(([k, t]) => `<button data-act="want" data-id="${k}" aria-pressed="${want.has(k)}">${t}</button>`).join(''); };
chips();
$('near').addEventListener('input', e => { const v = e.target.value.trim().toLowerCase(), s = (info.stations || []).find(a => a[0].toLowerCase() === v); if (!s) { if (!v && hereName) { here = null; hereName = ''; $('sort').value = 'name'; outlets(); } return; } if (code) { code = codeNote = ''; $('q').value = ''; } here = { lat: s[1], lng: s[2] }; hereName = s[0] + ' ' + (s[3] || 'MRT'); $('sort').value = 'near'; sel = null; limit = 30; const w = 70; setView({ w, x: X(s[2]) - w / 2, y: Y(s[1]) - w * HOME.h / HOME.w / 2 }); outlets(); });
$('f-s').addEventListener('change', e => { if (!byId[D.gym]) { toast('Choose an outlet first.'); return; } put('profile', { setup: { [D.gym + '|' + D.ex]: e.target.value.trim() } }); toast('Setup remembered'); });
$('t-bar').addEventListener('change', e => { put('profile', { rules: { [D.ex]: { bar: +e.target.value } } }); e.stopPropagation(); e.target.blur(); logPage(); });
/* Newly opened and Recently refreshed list the latest first, then hand the order back. */
let autoSort = false;
const latest = () => { const v = $('show').value, on = v === 'fresh' || v === 'redone'; if (on && $('sort').value === 'name') { $('sort').value = 'fresh'; autoSort = true; } else if (!on && autoSort) { if ($('sort').value === 'fresh') $('sort').value = 'name'; autoSort = false; } };
for (const i of ['q', 'region', 'show', 'sort']) $(i).addEventListener('input', () => {
  if (i === 'show') latest(); else if (i === 'sort') autoSort = false;
  const c = codeIn($('q').value); if (i === 'q') { if (c) { if (c !== code) useCode(c); else outlets(); return; } dropCode(); }
  limit = code ? 10 : 30; sel = null; outlets(); if (i !== 'sort') fit(code ? [here, ...shown.slice(0, 10)] : shown);
});
$('more').onclick = () => { limit += 30; outlets(); };
$('v-gym').addEventListener('change', e => { const k = e.target.dataset.k; if (!k) return; const id = e.target.closest('[data-notes]').dataset.notes; let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value.trim(); if (NOTES.some(n => n[0] === k)) { v = v === '' ? 0 : num(v.replace(/,/g, '')); if (v == null) { toast('Enter a number.'); return; } } put('profile', { gyms: { [id]: { [k]: v } } }); toast('Saved'); if (byId[id] && $('g-send')) $('g-send').innerHTML = shareBox(byId[id]); });
$('v-gym').addEventListener('focusout', () => setTimeout(() => { if (view === 'gym') gymPage(); }, 0));
$('v-progress').addEventListener('toggle', e => { const d = e.target.dataset?.day; if (!d || e.target.open === openDays.has(d)) return; e.target.open ? openDays.add(d) : openDays.delete(d); $('days').innerHTML = workouts(); $('day-' + d)?.querySelector('summary').focus({ preventScroll: true }); }, true);
$('v-progress').addEventListener('click', e => {
  const cal = e.target.closest('.cal'); if (!cal) return;
  /* The squares are small, so take the nearest day trained within a finger's width. */
  const near = [...cal.querySelectorAll('[data-cal]')].filter(i => sets.some(s => s.d === i.dataset.cal)).map(i => { const b = i.getBoundingClientRect(); return [Math.hypot(b.x + b.width / 2 - e.clientX, b.y + b.height / 2 - e.clientY), i.dataset.cal]; }).sort((p, q) => p[0] - q[0])[0];
  if (!near || near[0] > 24) return; openDays.clear(); openDays.add(near[1]); $('days').innerHTML = workouts(); $('day-' + near[1]).scrollIntoView({ block: 'center' });
});
const setUnit = u => { const w = num(D.w); if (w != null && !isCardio(D.ex) && u !== unit()) D.w = String(+(u === 'lb' ? w * LB : w / LB).toFixed(1)); put('profile', { unit: u }); };
$('v-progress').addEventListener('change', e => { const id = e.target.id, t = e.target.value; if (e.target.matches('select')) e.target.blur();
  if (id === 'me-gym') { put('profile', { home: t }); toast(t ? gymName(t) + ' is your home outlet' : 'No home outlet'); return; } if (id === 'me-u') { setUnit(t); return; }
  if (id === 'me-t') { if (t) document.documentElement.dataset.mode = t; else delete document.documentElement.dataset.mode; LS.set('aft-theme', t || null); themed(); return; }
  if (e.target.id === 'p-ex') { if (!t) return; px = t; histN = 5; if (tab === 'bests') go('exercise'); else progress(); } else if (e.target.id === 'p-at') { pg = e.target.value; histN = 5; progress(); } else if (e.target.id === 'p-bg') { bg = e.target.value; progress(); } else if (e.target.id === 'p-range') { range = +e.target.value; drawChart(); } else if (e.target.id === 'p-goal') { const n = num(e.target.value) || 0; e.target.blur(); put('profile', { goals: { [goalKey()]: unit() === 'lb' ? n / LB : n } }); } });
$('iv').addEventListener('change', e => { const v = ['w', 'r', 'n'].map(i => +$('iv-' + i).value); e.target.blur(); put('profile', { iv: { [D.ex]: v } }); ivBox(); });
$('mini').addEventListener('click', e => { if (IV) { e.preventDefault(); acts.ivopen(); } });
$('f-gym').onchange = e => { D.gym = e.target.value; D.dirty = false; keep(); e.target.blur(); logPage(); };
$('ss-add').onchange = e => { const x = e.target.value; e.target.blur(); if (!x) return; const S = SS(); if (S) D.ss = { ...S, x: [...S.x, x] }; else openSS([D.ex, x]); keep(); logPage(); toast(name(x) + ' added. Rest starts after each round.'); };
$('f-ex').onchange = e => { const kind = x => isCardio(x) ? 2 : isHold(x) ? 1 : 0; if (D.edit) { if (kind(D.ex) !== kind(e.target.value)) D.w = D.r = D.lv = ''; D.ex = e.target.value; } else enter(e.target.value); D.dirty = false; keep(); e.target.blur(); logPage(); };
$('f-u').onchange = e => setUnit(e.target.value);
for (const [k, i] of [['w', 'f-w'], ['r', 'f-r'], ['e', 'f-e'], ['n', 'f-n'], ['d', 'f-d'], ['lv', 'f-lv']]) $(i).addEventListener('input', e => { D[k] = e.target.value; if (k === 'w' || k === 'r' || k === 'lv') { D.dirty = true; D.day = dayOf(); } keep(); $('err').textContent = ''; pace(); if (k === 'w') { drawBar(); drawMax(); } if (k === 'd' || k === 'e') logPage(); });
$('setform').addEventListener('click', e => { const s = e.target.dataset.step; if (!s) return; const k = s[0], up = s[1] === '+' ? 1 : -1, by = isCardio(D.ex) ? k === 'r' ? 5 : .5 : isHold(D.ex) && k === 'r' ? 5 : k === 'r' ? 1 : unit() === 'lb' ? 5 : rule(D.ex).inc; let v = Math.max(0, (num(D[k]) || 0) + up * by); const cap = k === 'w' && up > 0 && capped(D.ex) && capOf(D.ex, D.gym); if (cap) v = Math.min(v, show(cap)); D[k] = String(+v.toFixed(2)); D.dirty = true; D.day = dayOf(); keep(); setInputs(); drawBar(); });
$('setform').addEventListener('submit', e => {
  e.preventDefault(); const C = isCardio(D.ex), H = isHold(D.ex), T = C || H, lv = C && !NOLEVEL.includes(D.ex) && D.lv !== '' && D.lv != null ? num(D.lv) : 0, w0 = D.w === '' && (T || EX[D.ex][2] === 'body') ? 0 : num(D.w), sec = T ? Math.round((num(D.r) || 0) * (C ? 60 : 1)) : 0, r = T ? 1 : num(D.r), bad = !byId[D.gym] ? 'Choose an outlet first.' : T && !sec ? C ? 'Enter how many minutes.' : 'Enter how many seconds.' : sec > 6e4 ? 'That’s longer than a day at the gym. Check the time.' : C && (w0 == null || w0 > 300) ? 'Enter the distance in km, or leave it empty.' : lv == null || lv > 100 ? 'Enter a number up to 100, or leave it empty.' : w0 == null || w0 > 1500 ? 'Enter the weight as a number.' : !r || r > 200 || r % 1 ? 'Enter whole reps, 1 or more.' : D.d && D.d > dayOf() ? 'That date is in the future.' : ''; $('err').textContent = bad; if (bad) return;
  document.activeElement?.blur(); const old = D.edit && sets.find(s => s.id === D.edit), d = D.d || dayOf(), w = +(unit() === 'lb' ? w0 / LB : w0).toFixed(3), id = old ? old.id : newId(), k = 'm-' + d.slice(0, 7);
  const same = old && !C && show(old.w) === w0, S = old ? null : SS(), x0 = D.ex, tag = old ? old.p : S && D.e !== 'W' ? S.id : ''; put(k, { sets: { [id]: { t: old ? old.t : Date.now(), d, g: D.gym, x: x0, w: C ? 0 : same ? old.w : w, r, e: T ? '' : D.e, n: D.n.trim(), ...(tag ? { p: tag } : {}), ...(T ? { s: sec, ...(C && w0 ? { km: +w0.toFixed(3) } : {}), ...(lv ? { [INCLINE.includes(x0) ? 'inc' : 'lv']: lv } : {}) } : {}) } } });
  /* Saved fields are merged, so ones that no longer apply are cleared by name. */
  if (old) { const gone = ['s', 'km', 'inc', 'lv'].filter(i => old[i] && !(i === 's' ? T : i === 'km' ? C && w0 : lv && i === (INCLINE.includes(x0) ? 'inc' : 'lv'))); if (gone.length) put(k, { sets: { [id]: Object.fromEntries(gone.map(i => [i, 0])) } }); }
  if (old && old.doc !== k) put(old.doc, { sets: { [id]: null } });
  /* In a superset the rest waits for the end of the round, and the form moves on by itself. */
  const go = tag && S ? ssNext(S, x0, ssCount(S)) : null;
  if (old) unedit(); else { D.n = ''; D.dirty = false; if (D.e !== 'W') D.e = ''; if (tag) moveTo(go || S.x[0]); } if (!old && d === dayOf()) done(''); keep(); logPage(); const s = sets.find(q => q.id === id);
  if (!old && !D.d) { if (go) stopRest(); else if (!T || S) startRest(); }
  const over = s && capped(s.x) && capOf(s.x, s.g); if (over && s.w > over + .06) put('profile', { caps: { [s.g + '|' + s.x]: 0 } });
  const undo = old ? null : () => { put(k, { sets: { [id]: null } }); if (EX[x0] && !D.edit) { D.ex = x0; if (tag && !SS()) D.ss = S; } D.dirty = false; filled = ''; stopRest(); keep(); if (view === 'log') logPage(); };
  toast((s?.pb ? s.pb + ': ' + name(x0) + ', ' + lift(s) : old ? 'Changes saved' : 'Logged ' + lift(s)) + (over && s.w > over + .06 ? '. Heavier than the max you marked, so that’s cleared' : '') + (go ? '. Now ' + name(go) : ''), !!s?.pb, undo);
});
$('cancel').onclick = () => { unedit(); keep(); logPage(); };
$('x-m').innerHTML = GROUPS.map(m => `<option>${m}</option>`).join('');
$('x-add').onclick = () => { const n = $('x-name').value.trim(); if (!n) { $('x-name').focus(); return; }
  const twin = Object.keys(EX).find(k => k !== XE && EX[k][0].toLowerCase() === n.toLowerCase()); if (twin) { toast(`${EX[twin][0]} is already in the list.`); if (!XE) { $('x-name').value = ''; $('newex').open = false; enter(twin); keep(); logPage(); } return; }
  if (XE) { const v = P.custom[XE]; put('profile', { custom: { [XE]: [n, $('x-m').value, $('x-t').value, ...v.slice(3)] } }); XE = null; $('x-name').value = ''; logPage(); toast('Changes saved'); return; }
  const id = 'c' + newId(); put('profile', { custom: { [id]: [n, $('x-m').value, $('x-t').value, 8, 12, 2.5] } }); enter(id); keep(); $('x-name').value = ''; $('newex').open = false; logPage(); toast(n + ' added'); };
$('tune').addEventListener('change', () => { const lo = num($('t-lo').value), hi = num($('t-hi').value), inc = num($('t-inc').value); if (!lo || !hi || !inc || lo > hi) { toast('The range needs a low, a high and a step.'); return; } put('profile', { rules: { [D.ex]: { lo: Math.round(lo), hi: Math.round(hi), inc } } }); toast('Rule saved'); });
$('restlen').value = LS.get('aft-rest') || 90; $('restlen').onchange = e => { const v = +e.target.value; e.target.blur(); put('profile', { rests: { [restKey()]: v } }); if (!restTick) stopRest(); toast(`Rest ${mmss(v)} for ${name(restKey())} from now on`); }; $('more30').onclick = () => startRest(restEnd + 3e4); $('restgo').onclick = () => restTick ? stopRest() : startRest(); { const at = LS.get('aft-restend'); stopRest(); if (at > Date.now() && at < Date.now() + 9e5) startRest(at); }
addEventListener('hashchange', route); for (const t of ['online', 'offline']) addEventListener(t, () => { showStatus(); flush(); });
window.rackBusy = () => !!(IV || D.edit || D.d || demo || document.activeElement?.matches('input,textarea,select'));
/* Follows the device until you pick a mode here. */
const isDark = () => getComputedStyle(document.documentElement).colorScheme === 'dark' || (getComputedStyle(document.documentElement).colorScheme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
const themed = () => { const d = isDark(); $('theme').classList.toggle('isdark', d); $('theme').setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); document.querySelector('meta[name=theme-color]')?.setAttribute('content', d ? '#000000' : '#ffd60a'); };
$('theme').onclick = () => { const m = isDark() ? 'light' : 'dark'; document.documentElement.dataset.mode = m; LS.set('aft-theme', m); themed(); if (view === 'progress' && tab === 'set') progress(); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themed); new MutationObserver(themed).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); themed();
addEventListener('storage', e => { if (e.key === 'aft-local' && mode === 'local' && !demo && !busy) { real = LS.get('aft-local') || {}; overlay(); } });
let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (view === 'progress') drawChart(); if (view === 'outlets' && gyms.length) drawPins(); }); });

const start = async kept => {
  if (kept?.D) D = { ...D, ...kept.D }; else D.d = '';
  if (D.edit) unedit();
  try {
    const [o, m] = await Promise.all(['outlets.json', 'map.json'].map(f => fetch(f + VER).then(r => { if (!r.ok) throw r.status; return r.json(); })));
    info = o; o.gyms.forEach(g => { byId[g.id] = g; }); /* Closed for good: out of every list, but old lifts there keep the outlet's name. */ gyms = o.gyms.filter(g => !g.gone).sort((a, b) => a.name.localeCompare(b.name));
    labels = m; geo = m.map(a => `<path d="${a.p.map(r => 'M' + r.map(c => X(c[0]).toFixed(1) + ' ' + Y(c[1]).toFixed(1)).join('L') + 'Z').join('')}"/>`).join('');
    $('region').innerHTML = '<option value="">All</option>' + [...new Set(gyms.map(g => g.region).filter(Boolean))].sort().map(r => `<option>${esc(r)}</option>`).join('');
    $('source').textContent = o.source; $('stations').innerHTML = (o.stations || []).map(a => `<option value="${esc(a[0])}">`).join(''); mapSetup();
  } catch (e) { $('mapsub').textContent = 'The outlet list didn’t load. Reload the page to try again.'; }
  route(); ivBack(); connect(); getFacts(); getNews();
};
document.addEventListener('visibilitychange', () => { getFacts(); getNews(); });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ D })); hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}

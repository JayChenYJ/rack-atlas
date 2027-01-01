/* Network first, so a reload always gets the newest version; the saved copy is only for no or very slow signal. */
const CACHE = 'rack-atlas-e00d83656324', CORE = ["./","app.css?v=e00d83656324","config.js?v=e00d83656324","cloud.js?v=e00d83656324","app.js?v=e00d83656324","site.js?v=e00d83656324","outlets.json","map.json","postal.json","manifest.webmanifest"];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('rack-atlas-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) || u.pathname.endsWith('version.json')) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), had = await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    if (had && u.origin !== location.origin) return had;
    const net = fetch(e.request, u.origin === location.origin ? { cache: 'no-cache' } : {}).then(r => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; });
    if (!had) return net;
    return Promise.race([net.then(r => r.ok ? r : had).catch(() => had), new Promise(r => setTimeout(() => r(had), 4000))]);
  })());
});
/* Notifications from friends. The message only says what happened and who did it; the words are here. */
const SAY = { cheer: n => [`@${n} cheered your workout`], nudge: n => [`@${n} nudged you`, 'Time for a workout.'], with: n => [`@${n} says you trained together`, 'Tap to confirm.'], checkin: (n, g) => [`@${n} just checked in`, g ? `At ${g}.` : ''], test: () => ['Notifications are on', 'You’ll hear from your friends here.'] };
self.addEventListener('push', e => e.waitUntil((async () => {
  let m = {}; try { m = e.data.json(); } catch {}
  let g = ''; if (m.g) try { const r = await caches.match('outlets.json'), d = await r.json(); g = (Array.isArray(d) ? d : d.outlets || d.gyms).find(o => o.id === m.g)?.name || ''; } catch {}
  const [title, body] = Object.hasOwn(SAY, m.k) && /^[a-z0-9_]{3,20}$/.test(m.n) ? SAY[m.k](m.n, g) : ['Rack Atlas', 'Something new from your friends.'];
  await self.registration.showNotification(title, { body: body || '', icon: 'icon-192.png', tag: m.k + '-' + m.n });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const w = (await self.clients.matchAll({ type: 'window' }))[0]; if (w) { w.postMessage('friends'); return w.focus(); } return self.clients.openWindow('./#friends'); })()); });

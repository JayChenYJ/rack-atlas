/* Network first, so a reload always gets the newest version; the saved copy is only for no or very slow signal. */
const CACHE = 'rack-atlas-9589d1f1c00e', CORE = ["./","app.css?v=9589d1f1c00e","config.js?v=9589d1f1c00e","cloud.js?v=9589d1f1c00e","app.js?v=9589d1f1c00e","site.js?v=9589d1f1c00e","outlets.json","map.json","postal.json","manifest.webmanifest"];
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

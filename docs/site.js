/* Keeps the standalone site on the newest version, and working without signal. */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
let checked = Date.now();
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || Date.now() - checked < 60e3) return;
  checked = Date.now();
  try {
    const v = (await (await fetch('version.json', { cache: 'no-store' })).json()).v;
    if (v !== document.documentElement.dataset.version && !window.rackBusy?.()) location.reload();
  } catch {}
});

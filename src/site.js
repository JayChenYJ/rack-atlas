/* Keeps the standalone site on the newest version, and working without signal. */
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'friends' || e.data === 'log') location.hash = e.data; }); }
/* Checked on opening too: with weak signal the page may have come from the saved copy. Each version is tried once, so a server that is
   still handing out the old page can't cause a loop. */
let checked = 0;
const fresh = async () => {
  if (document.hidden || Date.now() - checked < 60e3) return;
  checked = Date.now();
  try {
    const v = (await (await fetch('version.json', { cache: 'no-store' })).json()).v, tried = sessionStorage.getItem('aft-tried');
    if (v && v !== document.documentElement.dataset.version && (v !== tried || document.documentElement.dataset.again) && !window.rackBusy?.()) { sessionStorage.setItem('aft-tried', v); location.reload(); }
  } catch {}
};
document.addEventListener('visibilitychange', () => { document.documentElement.dataset.again = '1'; fresh(); });
fresh();

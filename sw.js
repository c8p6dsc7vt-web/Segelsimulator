// Offline-Speicher der Web-App. Stand 20261204-1547 – ändert sich mit jeder Fassung, dadurch holt sich die App die neue Fassung.
const CACHE = 'segelsimulator-20261204-1547', FILES = ["./", "index.html", "three.min.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "fonts/barlow-condensed-latin-500-normal.woff2", "fonts/barlow-condensed-latin-600-normal.woff2", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Netz zuerst (neueste Fassung), nach 4 s oder ohne Netz aus dem Speicher
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(new Promise(resolve => {
    let done = false; const fromCache = () => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html'));
    const t = setTimeout(() => { if (!done) fromCache().then(m => { if (m && !done) { done = true; resolve(m); } }); }, 4000);
    fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } if (!done) { done = true; clearTimeout(t); resolve(res); } })
      .catch(() => fromCache().then(m => { if (!done) { done = true; clearTimeout(t); resolve(m || Response.error()); } }));
  }));
});

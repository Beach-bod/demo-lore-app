// Saves the demo on the phone so it opens with no signal.
// Serves the saved copy instantly, then quietly refreshes it when online.
const CACHE = 'memories-demo-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = e.request.mode === 'navigate' ? './index.html' : e.request;
    const saved = await c.match(key, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => saved);
    return saved || fresh;
  }));
});

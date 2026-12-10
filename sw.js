// Saves the demo on the phone so it opens with no signal.
// Serves the saved copy instantly, then quietly refreshes it when online.
const CACHE = 'memories-demo-v4';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-512.png'];
const REMOTE = ['https://d8j0ntlcm91z4.cloudfront.net/user_3MGkbqXZoxs08Nq3cqfS7RlJYqX/hf_20261210_232554_aa9d3a08-c552-4a50-9ed0-6786fd4889ae.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(FILES);
    for (const u of REMOTE) {
      try { const r = await fetch(u, { mode: 'no-cors' }); await c.put(u, r); } catch {}
    }
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = e.request.mode === 'navigate' ? './index.html' : e.request;
    const saved = await c.match(key, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') c.put(key, r.clone()); return r; }).catch(() => saved);
    return saved || fresh;
  }));
});

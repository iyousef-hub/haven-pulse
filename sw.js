// Haven Pulse service worker: app files work offline; map tiles and fonts come from the network.
const CACHE = 'haven-pulse-v0.3.6';
const FILES = ['./', 'index.html', 'assets/app.css?v=0.3.6', 'assets/app.js?v=0.3.6', 'assets/data.js?v=0.3.6', 'assets/framework.png',
  'assets/icons/logo.svg', 'assets/icons/icon-192.png', 'assets/brands/sanad-icon-192.png', 'assets/icons/icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // network first, so a new deploy shows at once; cache when offline
  e.respondWith(fetch(e.request, { cache: 'no-store' }).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});

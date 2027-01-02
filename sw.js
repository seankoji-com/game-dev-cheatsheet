const cacheName = 'game-dev-cheatsheet-v1';
const assets = ['/', '/playground.js', '/playground.css', '/manifest.webmanifest', '/icon-180.png', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const key = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!assets.includes(key)) return;

  // Refresh the guide online and retain one offline copy for all shared links.
  const network = fetch(request);
  event.waitUntil(network.then(async response => {
    if (response.ok && !response.redirected && !url.search) {
      const copy = response.clone();
      const cache = await caches.open(cacheName);
      await cache.put(key, copy);
    }
  }, () => {}));
  event.respondWith(network.catch(() => caches.match(key, { cacheName })));
});

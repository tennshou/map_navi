// Honda Map Service Worker
const CACHE_NAME = 'honda-map-cache-v1';
const CACHE_URLS = [
  '/',
  '/index.html',
];
const TILE_ORIGINS = [
  'https://demotiles.maplibre.org',
  'https://maps.gsi.go.jp',
];
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CACHE_URLS))
  );
});
self.addEventListener('fetch', event => {
  const url = event.request.url;
  if (TILE_ORIGINS.some(origin => url.startsWith(origin)) || url.startsWith(self.location.origin)) {
    event.respondWith(
      caches.match(event.request).then(response => {
        return response || fetch(event.request).then(res => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return res;
        });
      })
    );
  }
});

const CACHE_NAME = 'mx-sales-studio-v21';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './styles/tokens.css',
  './styles/layout.css',
  './styles/components.css',
  './src/data/catalog.js',
  './src/data/sellingData.js',
  './src/components/icons.js',
  './src/services/nativeBridge.js',
  './src/services/feedImporter.js',
  './src/services/bestbuy.js',
  './src/services/floorStore.js',
  './src/services/basketStore.js',
  './src/views/compareView.js',
  './src/views/qualifierView.js',
  './src/views/basketView.js',
  './src/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Never cache live local API endpoints
  if (url.pathname.startsWith('/api/')) return;

  // Network-first with offline fallback for weekly price sheet & photo manifest
  if (
    url.pathname.endsWith('/assets/products/manifest.json') ||
    url.pathname.endsWith('/assets/products/floor-sheet.json')
  ) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

/* ==========================================================================
   SENANI - SERVICE WORKER FOR 100% OFFLINE AIR-GAPPED CAPABILITY
   ========================================================================== */

const CACHE_NAME = 'senani-v3-offline';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './styles.css',
  './api-config.js',
  './india-geodata.js',
  './tile-analyzer.js',
  './chatbot.js',
  './app.js',
  './manifest.json',
  './assets/leh_2023.jpg',
  './assets/leh_2024.jpg',
  './assets/tawang_2023.jpg',
  './assets/tawang_2024.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Senani ServiceWorker] Caching all offline assets...');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Senani ServiceWorker] Clearing old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).catch(() => {
        if (event.request.headers.get('accept')?.includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});

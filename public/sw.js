const CACHE_NAME = 'rent-invoice-safa-v1';
const PRECACHE_ASSETS = [
  '/',
  '/dashboard',
  '/css/app.css',
  '/js/classes/UIManager.js',
  '/js/classes/InvoiceCalculator.js',
  '/js/classes/UpiQrModal.js',
  '/js/classes/PWAInstaller.js',
  '/js/app.js',
  '/assets/logo.jpg',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('⚡ Precaching app shell assets');
      return cache
        .addAll(PRECACHE_ASSETS)
        .catch((err) => console.warn('Precache partial warning:', err));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            console.log('🧹 Purging outdated cache:', name);
            return caches.delete(name);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // For static assets (css, js, images): Cache-first
  if (
    url.pathname.startsWith('/css/') ||
    url.pathname.startsWith('/js/') ||
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/icons/')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        return (
          cached ||
          fetch(event.request).then((response) => {
            if (response.status === 200) {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            }
            return response;
          })
        );
      })
    );
    return;
  }

  // For navigation and dynamic HTML pages: Network-first with cache fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match(event.request).then((cached) => {
          return cached || caches.match('/dashboard');
        });
      })
    );
  }
});

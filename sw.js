/* Service Worker — cache della sola shell statica (mai cache delle API con dati sensibili). */
const CACHE_NAME = 'arten-seren-shell-v6.0.0';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/theme.css',
  './js/config.js',
  './js/api.js',
  './js/utils.js',
  './js/fase2.js',
  './js/fase3.js',
  './js/fase4.js',
  './js/fase5.js',
  './js/fase6.js',
  './js/app.js',
  './js/dashboardPro.js',
  './js/stadiumNightUI.js',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          APP_SHELL.map((asset) =>
            fetch(asset, { cache: 'no-cache' })
              .then((res) => {
                if (!res || !res.ok || res.type !== 'basic') {
                  console.warn('[SW] Asset non messo in cache:', asset, res && res.status);
                  return null;
                }
                if (res.redirected) {
                  const headers = new Headers(res.headers);
                  headers.delete('content-encoding');
                  headers.delete('content-length');
                  const cleanRes = new Response(res.body, {
                    status: res.status,
                    statusText: res.statusText,
                    headers
                  });
                  return cache.put(asset, cleanRes);
                }
                return cache.put(asset, res);
              })
              .catch((err) => {
                console.warn('[SW] Errore pre-cache:', asset, err);
                return null;
              })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.includes('script.google.com') || url.hostname.includes('script.googleusercontent.com')) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  const isNavigate = req.mode === 'navigate';
  const networkFetch = isNavigate
    ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
    : fetch(req, { cache: 'no-cache' });

  event.respondWith(
    networkFetch
      .then((res) => {
        let cleanRes = res;
        if (isNavigate && res && res.redirected) {
          const headers = new Headers(res.headers);
          headers.delete('content-encoding');
          headers.delete('content-length');
          cleanRes = new Response(res.body, {
            status: res.status,
            statusText: res.statusText,
            headers
          });
        }

        if (cleanRes && cleanRes.status === 200 && res && res.type === 'basic') {
          const cacheKey = isNavigate ? './index.html' : (url.origin + url.pathname);
          const clone = cleanRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, clone)).catch(() => {});
        }
        return cleanRes;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((cached) => cached || (isNavigate ? caches.match('./index.html') : Response.error()))
      )
  );
});

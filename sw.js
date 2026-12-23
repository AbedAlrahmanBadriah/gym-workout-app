// Tamrini Offline-First Service Worker
// Strategy: Network-First for App Shell (always picks up fresh GitHub deploys online,
// falls back seamlessly to cached shell offline) + Cache-First for Exercise GIFs & Google Fonts.

const SHELL_CACHE = 'tamrini-shell-20261223-liquid';
const MEDIA_CACHE = 'tamrini-media-v1';

const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/css/tokens.css',
  '/css/base.css',
  '/css/animations.css',
  '/css/layout.css',
  '/css/components.css',
  '/js/main.js',
  '/js/store.js',
  '/js/i18n.js',
  '/js/icons.js',
  '/js/timer.js',
  '/js/pwa.js',
  '/js/bodymap.js',
  '/js/confetti.js',
  '/js/data/exercises.js',
  '/js/data/templates.js',
  '/js/views/today.js',
  '/js/views/exercises.js',
  '/js/views/planner.js',
  '/js/views/progress.js',
  '/js/views/workout.js',
  '/js/views/exercise-modal.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('tamrini-shell-') && key !== SHELL_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

function canonicalShellKey(url) {
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  return new Request(url.origin + path);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // 1. Same-origin App Shell: Network-First with Cache Fallback (ignores ?v= query string offline)
  if (url.origin === self.location.origin) {
    if (url.pathname === '/sw.js') return;
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => {
              cache.put(canonicalShellKey(url), copy).catch(() => {});
            });
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(SHELL_CACHE);
          const hit = await cache.match(canonicalShellKey(url));
          if (hit) return hit;
          if (request.mode === 'navigate') {
            return (await cache.match('/index.html')) || Response.error();
          }
          return Response.error();
        })
    );
    return;
  }

  // 2. ExerciseDB GIFs & Google Fonts: Cache-First so viewed workouts work offline at the gym
  const isCacheableExternal =
    url.hostname === 'static.exercisedb.dev' ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com';

  if (isCacheableExternal) {
    event.respondWith(
      caches.open(MEDIA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && (response.ok || response.type === 'opaque')) {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        } catch {
          return cached || Response.error();
        }
      })
    );
  }
});

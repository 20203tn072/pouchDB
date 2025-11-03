const STATIC_CACHE = 'only-cache-v1';
const APP_SHELL = [
  '/pouchDB/',
  '/pouchDB/index.html',
  '/pouchDB/manifest.json',
  '/pouchDB/main.js',
  '/pouchDB/imagenes/icons/192.png',
  '/pouchDB/imagenes/icons/512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== STATIC_CACHE).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  const normalizedPath = (p) => {
    if (p === '/' || p === './' ) return '/pouchDB/';
    if (p.startsWith('/')) return p;
    return `/pouchDB/${p.replace(/^\.?\//, '')}`;
  };

  const isAppShellAsset = APP_SHELL.some(asset => {
    try {
      const a = normalizedPath(asset);
      return url.pathname === a || url.pathname === a.replace(/\/$/, '') || url.pathname === `${a}index.html`;
    } catch {
      return false;
    }
  });

  if (isAppShellAsset) {
    event.respondWith(caches.match(req).then(cached => cached || fetch(req)));
    return;
  }

  event.respondWith(fetch(req).catch(() => caches.match(req)));
});
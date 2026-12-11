// Service worker del panel de admin (solo /panel/): permite instalarlo como app y abrirlo sin red.
// Los datos siempre se piden en vivo a Firebase; aquí solo se guarda la página del panel.
const CACHE = 'gx-admin-v1';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.add('/panel/')).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put('/panel/', copy));
    return res;
  }).catch(() => caches.match('/panel/')));
});

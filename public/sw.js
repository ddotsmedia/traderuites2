// Offline support: files are cached as they are visited. The network is used first for everything
// except hashed /assets/ files, so a new deploy shows at once; the cache is only an offline fallback.
const C = 'trl-v3';
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/admin')) return;
  const page = !u.pathname.startsWith('/assets/');
  e.respondWith((page ? fetch(r).then((res) => { const c = res.clone(); caches.open(C).then((x) => x.put(r, c)); return res; }).catch(() => caches.match(r))
    : caches.match(r).then((hit) => hit || fetch(r).then((res) => { const c = res.clone(); caches.open(C).then((x) => x.put(r, c)); return res; }))));
});

/* Basic PWA shell cache (PWA-02/03): versioned static assets, network-first, offline fallback page. */
const VERSION = 'ukx-proto-v1';
const CORE = ['./', 'index.html', 'offline.html', 'manifest.webmanifest', 'assets/css/app.css', 'assets/img/icon.svg',
  'assets/js/core.js', 'assets/js/art.js', 'assets/js/data.js', 'assets/js/views-main.js', 'assets/js/views-shop.js', 'assets/js/views-me.js', 'assets/js/views-plus.js', 'assets/js/app.js'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // The PC admin console under admin/ is a separate app and is never cached by the visitor PWA.
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/admin/')) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('offline.html') : Response.error())))
  );
});

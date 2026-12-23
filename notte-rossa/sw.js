var CACHE = 'regalo-notte-rossa-v2';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'bungee.woff2', 'nunito-600.woff2', 'nunito-800.woff2'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('regalo-notte-rossa-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var here = new URL('./', self.location).pathname, path = new URL(e.request.url).pathname;
  if (path.indexOf(here) === 0 && path.slice(here.length).indexOf('/') >= 0) return; // le pagine nelle sottocartelle hanno il loro service worker
  if (e.request.mode === 'navigate') { // pagina: prima la rete, cosi' gli aggiornamenti arrivano subito; offline usa la copia salvata
    e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) return caches.match('index.html').then(function (h) { return h || r; });
      var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', copy); }); return r;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (r) {
      var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
    }).catch(function () { return caches.match('index.html'); });
  }));
});

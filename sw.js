/* SiapCPNS service worker: bisa dipakai luring setelah kunjungan pertama. */
var CACHE = "siapcpns-e440fb008d";
var PRECACHE = ["./", "simulasi/", "latihan/", "riwayat/", "alat/", "assets/css/style.css?v=f4f38c9d", "assets/js/core.js?v=46241254", "assets/js/gen.js?v=d648e1e4", "assets/js/gen2.js?v=fd456a41", "assets/js/fakta.js?v=77156600", "assets/js/cat.js?v=1ac7ec35", "assets/js/riwayat.js?v=d01a297c", "assets/fonts/atkinson-hyperlegible-latin-400-italic.woff2", "assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2", "assets/fonts/atkinson-hyperlegible-latin-700-normal.woff2", "assets/fonts/big-shoulders-display-latin-700-normal.woff2", "assets/fonts/big-shoulders-display-latin-800-normal.woff2", "soal/bank.txt", "soal/fakta.txt", "assets/img/favicon.svg", "manifest.webmanifest"];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k.indexOf('siapcpns-') === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url); if (url.origin !== self.location.origin || url.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  var fresh = req.mode === 'navigate' || /\.(txt|json|xml)$/.test(url.pathname);
  if (fresh) {
    e.respondWith(fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return res; })
      .catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match(new URL('./', self.registration.scope).href); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) { return r || fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return res; }); }));
});

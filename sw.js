/* SiapCPNS service worker: bisa dipakai luring setelah kunjungan pertama. */
var CACHE = "siapcpns-59750d2b9c";
var PRECACHE = ["./", "info/jadwal-cpns-2026/", "info/cpns-2027/", "info/passing-grade-skd-2026/", "info/syarat-berkas-cpns-2026/", "info/tips-sscasn/", "info/contoh-surat-lamaran-cpns-2026/", "info/pppk-2026/", "info/sekolah-kedinasan-2026/", "latihan/twk/", "latihan/tiu/", "latihan/tkp/", "materi/", "materi/pancasila/", "materi/uud-1945/", "materi/sejarah-nasional/", "materi/rumus-tiu/", "materi/kunci-tkp/", "simulasi/", "latihan/", "info/", "riwayat/", "tentang/", "assets/css/style.css?v=f6189625", "assets/js/core.js?v=4602fb67", "assets/js/gen.js?v=c672c3cb", "assets/js/cat.js?v=6029b7bd", "assets/js/riwayat.js?v=32bbe969", "assets/js/surat.js?v=a9a46a60", "assets/fonts/atkinson-hyperlegible-latin-400-italic.woff2", "assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2", "assets/fonts/atkinson-hyperlegible-latin-700-normal.woff2", "assets/fonts/big-shoulders-display-latin-700-normal.woff2", "assets/fonts/big-shoulders-display-latin-800-normal.woff2", "soal/index.json", "soal/p1-twk.txt", "soal/p1-tiu.txt", "soal/p1-tkp.txt", "soal/p2-twk.txt", "soal/p2-tiu.txt", "soal/p2-tkp.txt", "soal/p3-twk.txt", "soal/p3-tiu.txt", "soal/p3-tkp.txt", "soal/p4-twk.txt", "soal/p4-tiu.txt", "soal/p4-tkp.txt", "soal/p5-twk.txt", "soal/p5-tiu.txt", "soal/p5-tkp.txt", "soal/p6-twk.txt", "soal/p6-tiu.txt", "soal/p6-tkp.txt", "assets/img/favicon.svg", "manifest.webmanifest"];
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

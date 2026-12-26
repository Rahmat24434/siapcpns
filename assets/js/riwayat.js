/* SiapCPNS — riwayat nilai & progres (tersimpan di perangkat, tanpa login). */
(function (w, d) {
  'use strict';
  var SC = w.SC;
  function esc(s) { return SC.esc(s); }

  function miniChart(vals, max, pg, label, color) {
    var W = 320, H = 130, L = 34, R = 10, T = 14, B = 22, n = vals.length;
    var x = function (i) { return n < 2 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1); }, y = function (v) { return T + (1 - v / max) * (H - T - B); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik nilai ' + label + '">';
    [0, max / 2, max].forEach(function (v) { s += '<line class="ch-axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + Math.round(v) + '</text>'; });
    if (pg != null) s += '<line class="ch-pg" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(pg) + '" y2="' + y(pg) + '"/><text x="' + (W - R) + '" y="' + (y(pg) - 5) + '" text-anchor="end">ambang ' + pg + '</text>';
    if (n > 1) s += '<polyline class="ch-line" stroke="' + color + '" points="' + vals.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ') + '"/>';
    vals.forEach(function (v, i) { s += '<circle class="ch-dot" fill="' + color + '" cx="' + x(i) + '" cy="' + y(v) + '" r="4.5"><title>' + v + '</title></circle>'; });
    s += '<text x="' + L + '" y="' + (H - 4) + '">' + label + '</text></svg>';
    return s;
  }

  SC.riwayatPage = function () {
    var root = d.getElementById('app');
    function draw() {
      var all = SC.history.all(), sims = all.filter(function (a) { return a.mode === 'simulasi'; }).slice().reverse();
      if (!all.length) {
        root.innerHTML = '<section class="wrap"><div class="callout"><p><b>Belum ada riwayat di perangkat ini.</b> Kerjakan satu simulasi atau latihan, nilainya akan tersimpan otomatis di sini.</p></div><p><a class="btn btn-ink" href="' + SC.BASE + 'simulasi/">Mulai simulasi CAT</a> <a class="btn btn-line" href="' + SC.BASE + 'latihan/">Latihan per materi</a></p>' + dataAct() + '</section>';
        bindData(); return;
      }
      var best = sims.reduce(function (b, a) { return !b || a.skor.total > b.skor.total ? a : b; }, null);
      var lulus = sims.filter(function (a) { return a.lulus; }).length;
      var last5 = sims.slice(-5), avg = last5.length ? Math.round(last5.reduce(function (s, a) { return s + a.skor.total; }, 0) / last5.length) : 0;
      var agg = {};
      all.forEach(function (a) { Object.keys(a.per || {}).forEach(function (k) { var p = a.per[k], g = agg[k] = agg[k] || { s: p.s, m: p.m, tp: p.tp, n: 0, ok: 0, poin: 0 }; g.n += p.n; g.ok += p.ok; g.poin += p.poin; }); });
      var lemah = Object.keys(agg).map(function (k) { var g = agg[k]; g.pct = g.s === 'tkp' ? g.poin / (g.n * 5) : g.ok / g.n; return g; }).filter(function (g) { return g.n >= 3; }).sort(function (a, b) { return a.pct - b.pct; }).slice(0, 8);
      var K = SC.RULES.kategori.umum, recent = sims.slice(-15);
      root.innerHTML = '<section class="wrap">' +
        '<div class="ringkas-grid"><div class="stat"><b>' + sims.length + '</b><span>simulasi selesai</span></div><div class="stat"><b>' + (best ? best.skor.total : '–') + '</b><span>nilai total terbaik</span></div><div class="stat"><b>' + (avg || '–') + '</b><span>rata-rata 5 simulasi terakhir</span></div><div class="stat"><b>' + (sims.length ? Math.round(lulus / sims.length * 100) + '%' : '–') + '</b><span>simulasi memenuhi ambang batas</span></div></div>' +
        (recent.length ? '<h2>Progres nilai per subtes</h2><div class="ringkas-grid">' +
          '<div class="chart">' + miniChart(recent.map(function (a) { return a.skor.twk; }), 150, K.twk, 'TWK', 'var(--graphite)') + '</div>' +
          '<div class="chart">' + miniChart(recent.map(function (a) { return a.skor.tiu; }), 175, K.tiu, 'TIU', 'var(--graphite)') + '</div>' +
          '<div class="chart">' + miniChart(recent.map(function (a) { return a.skor.tkp; }), 225, K.tkp, 'TKP', 'var(--graphite)') + '</div></div>' +
          '<p class="muted">Garis putus-putus adalah ambang batas kebutuhan umum (' + esc(SC.RULES.ref) + '). Grafik menampilkan sampai 15 simulasi terakhir.</p>' : '') +
        (lemah.length ? '<h2>Materi yang perlu dilatih</h2><ul class="lemah">' + lemah.map(function (g) {
          return '<li><a href="' + SC.BASE + (g.s === 'skb' && SC.SKB[g.m] ? 'skb/' + SC.SKB[g.m].slug + '/' : 'latihan/?s=' + g.s + '&amp;m=' + g.m) + '">' + g.s.toUpperCase() + ': ' + esc((g.s === 'skb' ? SC.MATERI.skb[g.m] + ', ' : '') + SC.namaMateri(g.s, g.m, g.tp)) + '</a><span class="mini"><span style="width:' + Math.round(g.pct * 100) + '%"></span></span><span>' + Math.round(g.pct * 100) + '%</span></li>';
        }).join('') + '</ul><p class="muted">Persentase dari semua latihan dan simulasi. Untuk TKP dihitung dari poin yang diperoleh dibanding poin maksimal.</p>' : '') +
        '<h2>Semua percobaan</h2><ul class="att-list">' + all.map(function (a) {
          var page = a.mode === 'simulasi' ? 'simulasi/' : a.mode === 'skb' && SC.SKB[a.jab] ? 'skb/' + SC.SKB[a.jab].slug + '/' : 'latihan/';
          var sk = a.mode === 'simulasi' ? '<b>' + a.skor.total + '</b> <span class="status ' + (a.lulus ? 'ok' : 'no') + '">' + (a.lulus ? 'memenuhi PG' : 'belum PG') + '</span><div class="att-m">TWK ' + a.skor.twk + ', TIU ' + a.skor.tiu + ', TKP ' + a.skor.tkp + '</div>'
            : (function () { var t = a.items.filter(function (x) { return x[1] === 'tkp'; }).length, g = a.items.length - t; return (g ? '<b>' + a.benar + '</b>/' + g + ' benar' : '') + (g && t ? '<div class="att-m">TKP ' + a.skor.tkp + ' dari ' + t * 5 + ' poin</div>' : t ? '<b>' + a.skor.tkp + '</b> poin' : ''); })();
          return '<li><div><div class="att-t">' + esc(a.title) + '</div><div class="att-m">' + SC.tanggal(a.date, true) + ', ' + SC.durasi(a.used) + '</div></div><div class="att-s">' + sk + '</div>' +
            '<div class="att-act"><a href="' + SC.BASE + page + '#/hasil/' + a.id + '">Lihat hasil</a><a href="' + SC.BASE + page + '#/bahas/' + a.id + '">Pembahasan</a><button type="button" data-del="' + a.id + '">Hapus</button></div></li>';
        }).join('') + '</ul>' + dataAct() + '</section>';
      Array.prototype.forEach.call(root.querySelectorAll('[data-del]'), function (b) {
        b.onclick = function () { if (w.confirm('Hapus percobaan ini dari riwayat?')) { SC.history.remove(b.getAttribute('data-del')); draw(); } };
      });
      bindData();
    }
    function dataAct() {
      return '<h2>Cadangan data</h2><p class="muted">Riwayat hanya tersimpan di peramban perangkat ini. Unduh cadangan bila ingin pindah perangkat atau membersihkan data peramban.</p>' +
        '<div class="data-act"><button type="button" class="btn btn-line" id="ekspor">Unduh cadangan</button><label class="btn btn-line">Pulihkan dari cadangan<input type="file" id="impor" accept="application/json" hidden></label><button type="button" class="btn btn-line" id="hapus-semua">Hapus semua riwayat</button></div>';
    }
    function bindData() {
      var e = d.getElementById('ekspor'), i = d.getElementById('impor'), h = d.getElementById('hapus-semua');
      if (e) e.onclick = function () {
        var blob = new Blob([JSON.stringify({ app: 'SiapCPNS', v: 1, history: SC.history.all() })], { type: 'application/json' });
        var a = d.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'siapcpns-riwayat-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      };
      if (i) i.onchange = function () {
        var f = i.files[0]; if (!f) return;
        f.text().then(function (t) {
          var data = JSON.parse(t); if (!data || !Array.isArray(data.history)) throw new Error('format');
          var cur = SC.history.all(), ids = {}; cur.forEach(function (a) { ids[a.id] = 1; });
          var merged = cur.concat(data.history.filter(function (a) { return a && a.id && !ids[a.id]; })).sort(function (a, b) { return b.date - a.date; }).slice(0, 40);
          SC.store.set('history', merged); SC.toast('Cadangan dipulihkan.'); draw();
        }).catch(function () { SC.toast('Berkas cadangan tidak dikenali.'); });
      };
      if (h) h.onclick = function () { if (w.confirm('Semua riwayat di perangkat ini akan dihapus permanen. Lanjutkan?')) { SC.store.set('history', []); draw(); } };
    }
    draw();
  };
})(window, document);

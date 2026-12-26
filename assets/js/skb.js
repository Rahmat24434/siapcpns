/* SiapCPNS — latihan SKB per jabatan. Memakai mesin ujian yang sama dengan simulasi SKD (cat.js). */
(function (w, d) {
  'use strict';
  var SC = w.SC;
  function $(s, el) { return (el || d).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }
  function esc(s) { return SC.esc(s); }

  /* Bank jabatan digabung dengan bank pengetahuan umum ASN supaya keduanya bisa dibuka lagi di pembahasan. */
  function muat(jab) {
    return Promise.all([SC.muatSkb(jab), jab === 'asn' ? null : SC.muatSkb('asn')]).then(function (r) {
      var b = { items: r[0].items.slice(), umum: r[1] ? r[1].items : [], byId: {} };
      b.items.concat(b.umum).forEach(function (it) { b.byId[it.id] = it; });
      return b;
    });
  }
  function susun(bank, jab, topik, n, umum) {
    var rng = SC.Rng(SC.GEN.seed()), pool = bank.items.filter(function (it) { return !topik.length || topik.indexOf(it.tp) >= 0; });
    var u = umum ? Math.max(0, Math.min(bank.umum.length, Math.max(Math.round(n * SC.SKB[jab].umum / 40), n - pool.length))) : 0;
    var a = rng.shuffle(pool.slice()).slice(0, Math.max(0, n - u)).concat(rng.shuffle(bank.umum.slice()).slice(0, u));
    return rng.shuffle(a).map(function (it) { return SC.refOf(rng, it); });
  }

  SC.skbPage = function (jab) {
    var root = d.getElementById('app'), intro = $('.page-intro'), bawah = $$('[data-bawah-skb]'), ujian = null, nama = SC.MATERI.skb[jab];
    root.innerHTML = '<p class="loading wrap">Memuat soal…</p>';
    muat(jab).then(function (bank) {
      var KS = 'skbset.' + jab, st = SC.store.get(KS, { n: 20, topik: [], instant: true });
      var topik = []; bank.items.forEach(function (it) { if (topik.indexOf(it.tp) < 0) topik.push(it.tp); });
      function tampil(v) { if (intro) intro.hidden = !v; bawah.forEach(function (b) { b.hidden = !v; }); }
      function buka(ex) { tampil(false); ujian = new SC.Ujian(root, bank, ex, function (att) { ujian = null; location.hash = '#/hasil/' + att.id; }); }
      function route() {
        if (ujian && !(ujian.ex && ujian.ex.selesai)) return;
        var h = location.hash.replace(/^#\/?/, '').split('/');
        if (h[0] === 'hasil' || h[0] === 'bahas') {
          var att = SC.history.get(h[1]); tampil(false);
          if (!att) { root.innerHTML = '<p class="wrap">Hasil tidak ditemukan di perangkat ini.</p>'; return; }
          return h[0] === 'hasil' ? SC.renderHasil(root, att, bank, '#/') : SC.renderBahas(root, att, bank, '#/');
        }
        var ex = SC.store.get('active', null);
        if (h[0] === 'ujian') { if (ex && ex.mode === 'skb' && ex.jab === jab && !ex.selesai) return buka(ex); location.hash = '#/'; return; }
        tampil(true); atur();
      }
      function mulai(judul, items, instant, menit) {
        if (!items.length) { SC.toast('Belum ada soal untuk pilihan ini.'); return; }
        var cur = SC.store.get('active', null);
        if (cur && !cur.selesai && !w.confirm('Ada ujian atau latihan yang belum selesai. Buang dan mulai yang baru?')) return;
        var now = Date.now();
        SC.store.set('active', { v: 1, id: 'k' + now.toString(36), mode: 'skb', jab: jab, title: judul, items: items, ans: items.map(function () { return null; }), ragu: items.map(function () { return false; }), cur: 0, start: now, ends: menit ? now + menit * 60000 : null, instant: instant, subtes: ['skb'] });
        w.scrollTo(0, 0); if (location.hash === '#/ujian') route(); else location.hash = '#/ujian';
      }
      function atur() {
        var act = SC.store.get('active', null), nSim = Math.min(100, bank.items.length + Math.min(bank.umum.length, Math.ceil(bank.items.length / 2))), menit = Math.round(nSim * 0.9);
        var hs = SC.history.all().filter(function (a) { return a.mode === 'skb' && a.jab === jab; }), best = hs.reduce(function (b, a) { var p = a.benar / a.items.length; return p > b ? p : b; }, 0);
        var salah = SC.soalSalah(bank, jab);
        root.innerHTML = '<section class="wrap lat-setup">' +
          (act && act.mode === 'skb' && act.jab === jab && !act.selesai ? '<div class="resume"><p>Latihan belum selesai: <b>' + esc(act.title) + '</b>.</p><div><a class="btn btn-ink" href="#/ujian">Lanjutkan</a><button type="button" class="btn btn-line buang">Buang</button></div></div>' : '') +
          '<div class="lat-cepat"><div><h2>Simulasi SKB</h2><p>' + nSim + ' soal dalam ' + menit + ' menit, tempo yang sama dengan SKB CAT (100 soal, 90 menit).' + (bank.umum.length ? ' Termasuk soal pengetahuan umum ASN.' : '') + '</p><button type="button" class="btn btn-ink" id="go-sim">Mulai simulasi</button></div>' +
          '<div><h2>' + (salah.length ? 'Ulangi yang salah' : 'Hasilmu') + '</h2><p>' + (salah.length ? salah.length + ' soal terakhir kamu jawab salah.' : hs.length ? 'Hasil terbaikmu ' + Math.round(best * 100) + ' persen benar dari ' + hs.length + ' latihan.' : 'Hasil terbaik dan soal yang salah akan muncul di sini setelah latihan pertama.') + '</p>' + (salah.length ? '<button type="button" class="btn btn-line" id="go-salah">Ulangi ' + Math.min(20, salah.length) + ' soal</button>' : '') + '</div></div>' +
          '<h2>Latihan per topik</h2><fieldset class="fs-mat"><legend>Topik <button type="button" class="link-btn semua">Pilih semua</button></legend><div class="mat-chips">' + topik.map(function (t) {
            var n = bank.items.filter(function (it) { return it.tp === t; }).length;
            return '<label class="mchip"><input type="checkbox" value="' + esc(t) + '"' + (!st.topik.length || st.topik.indexOf(t) >= 0 ? ' checked' : '') + '><span>' + esc(t) + ' <small>' + n + '</small></span></label>';
          }).join('') + '</div></fieldset>' +
          '<div class="form-grid"><label>Jumlah soal<select id="k-n">' + [10, 20, 40, 60].map(function (n) { return '<option' + (st.n === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
          '<label>Pembahasan<select id="k-mode"><option value="1"' + (st.instant ? ' selected' : '') + '>Langsung setelah menjawab</option><option value="0"' + (!st.instant ? ' selected' : '') + '>Di akhir latihan</option></select></label></div>' +
          '<button type="button" class="btn btn-ink btn-big" id="go-lat">Mulai latihan</button></section>';
        var bb = $('.buang', root); if (bb) bb.onclick = function () { SC.store.del('active'); atur(); };
        $('.semua', root).onclick = function () { $$('.mchip input', root).forEach(function (c) { c.checked = true; }); };
        $('#go-sim').onclick = function () { mulai('Simulasi SKB ' + nama, susun(bank, jab, [], nSim, true), false, menit); };
        if ($('#go-salah')) $('#go-salah').onclick = function () { mulai('Ulangi soal salah, SKB ' + nama, SC.susunUlang(salah, 20), true, 0); };
        $('#go-lat').onclick = function () {
          var t = $$('.mchip input', root).filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
          if (!t.length) { SC.toast('Pilih minimal satu topik.'); return; }
          st.topik = t.length === topik.length ? [] : t; st.n = +$('#k-n').value; st.instant = $('#k-mode').value === '1'; SC.store.set(KS, st);
          mulai('Latihan SKB ' + nama + (t.length === 1 ? ': ' + t[0] : ''), susun(bank, jab, t, st.n, false), st.instant, 0);
        };
      }
      w.addEventListener('sc-ulang', function () { location.hash = '#/'; });
      w.addEventListener('hashchange', route);
      route();
    }).catch(function (e) { root.innerHTML = '<p class="wrap">Soal gagal dimuat (' + esc(e.message) + '). Periksa koneksi lalu muat ulang halaman.</p>'; });
  };
})(window, document);

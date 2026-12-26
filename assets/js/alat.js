/* SiapCPNS — alat bantu persiapan: nilai SKD, nilai akhir, peringkat, jadwal belajar, kartu hafalan,
   hitung cepat, cetak soal, wawancara, cek usia, dan ceklis hari ujian. Semua data tetap di perangkat. */
(function (w, d) {
  'use strict';
  var SC = w.SC;
  function $(s, el) { return (el || d).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }
  function esc(s) { return SC.esc(s); }
  function app() { return d.getElementById('app'); }
  function bil(v, min, max, def) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? (def == null ? 0 : def) : Math.max(min, Math.min(max, n)); }
  function fmt(n, des) { return Number(n).toLocaleString('id-ID', { minimumFractionDigits: des || 0, maximumFractionDigits: des || 0 }).replace('-', '−'); }
  function opsi(arr, val) { return arr.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function isiAngka(id, label, val, min, max, ket) { return '<label for="' + id + '">' + label + '<input type="number" inputmode="numeric" id="' + id + '" min="' + min + '" max="' + max + '" value="' + val + '">' + (ket ? '<small>' + ket + '</small>' : '') + '</label>'; }
  function kategoriOpsi(val) { var K = SC.RULES.kategori; return opsi(Object.keys(K).map(function (k) { return [k, K[k].label]; }), val); }
  function unduh(nama, isi, jenis) { var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: jenis })); a.download = nama; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  function cetak(kelas) { d.body.classList.add(kelas); var usai = function () { d.body.classList.remove(kelas); w.removeEventListener('afterprint', usai); }; w.addEventListener('afterprint', usai); w.print(); }
  function salin(teks, pesan) { (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(teks) : Promise.reject()).then(function () { SC.toast(pesan); }, function () { var t = d.createElement('textarea'); t.value = teks; d.body.appendChild(t); t.select(); try { d.execCommand('copy'); SC.toast(pesan); } catch (e) { SC.toast('Teks belum bisa disalin otomatis.'); } t.remove(); }); }
  function isoLokal(x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function dariIso(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  /* ================= nilai SKD ================= */
  SC.alatNilai = function () {
    var KS = 'alat.nilai', st = SC.store.get(KS, { k: 'umum', twk: 15, tiu: 18, cara: 'poin', tkp: 170, sk: [20, 14, 7, 3, 1], target: 400 }), root = app();
    root.innerHTML = '<section class="wrap alat"><div class="alat-2"><form class="alat-isi" autocomplete="off">' +
      '<label for="n-k">Jenis kebutuhan<select id="n-k">' + kategoriOpsi(st.k) + '</select></label>' +
      '<div class="dua">' + isiAngka('n-twk', 'TWK benar', st.twk, 0, 30, 'dari 30 soal') + isiAngka('n-tiu', 'TIU benar', st.tiu, 0, 35, 'dari 35 soal') + '</div>' +
      '<fieldset class="seg"><legend>Nilai TKP</legend><label><input type="radio" name="n-cara" value="poin"' + (st.cara !== 'skor' ? ' checked' : '') + '><span>Isi total poin</span></label><label><input type="radio" name="n-cara" value="skor"' + (st.cara === 'skor' ? ' checked' : '') + '><span>Isi jumlah jawaban</span></label></fieldset>' +
      '<div data-cara="poin">' + isiAngka('n-tkp', 'Total poin TKP', st.tkp, 0, 225, 'dari 225 poin') + '</div>' +
      '<div data-cara="skor" class="lima">' + [5, 4, 3, 2, 1].map(function (p, i) { return isiAngka('n-s' + p, 'Nilai ' + p, st.sk[i], 0, 45); }).join('') + '</div><p class="muted" id="n-jml" hidden></p>' +
      '</form><div id="n-hasil" aria-live="polite"></div></div>' +
      '<h2>Kombinasi untuk mencapai target</h2><p>Pilih total nilai yang kamu kejar. Tabel menunjukkan jumlah jawaban TWK yang harus benar untuk setiap pasangan nilai TIU dan TKP.</p>' +
      '<div class="form-grid sempit"><label for="n-target">Target total SKD<select id="n-target">' + opsi([311, 325, 350, 375, 400, 425, 450].map(function (x) { return [x, x]; }), st.target) + '</select></label></div><div class="tbl-wrap" id="n-kombi"></div></section>';
    function hitung() {
      st.k = $('#n-k').value; st.twk = Math.round(bil($('#n-twk').value, 0, 30)); st.tiu = Math.round(bil($('#n-tiu').value, 0, 35)); st.cara = $('input[name="n-cara"]:checked').value; st.target = +$('#n-target').value;
      st.tkp = Math.round(bil($('#n-tkp').value, 0, 225)); st.sk = [5, 4, 3, 2, 1].map(function (p) { return Math.round(bil($('#n-s' + p).value, 0, 45)); }); SC.store.set(KS, st);
      $$('[data-cara]').forEach(function (x) { x.hidden = x.getAttribute('data-cara') !== st.cara; });
      var jml = st.sk.reduce(function (a, b) { return a + b; }, 0), tkp = st.cara === 'skor' ? Math.min(225, st.sk.reduce(function (a, b, i) { return a + b * (5 - i); }, 0)) : st.tkp;
      var info = $('#n-jml'); info.hidden = st.cara !== 'skor'; info.className = jml > 45 ? 'no' : 'muted'; info.textContent = jml > 45 ? 'Jumlah jawaban ' + jml + ', padahal soal TKP hanya 45.' : jml + ' dari 45 soal terisi. Soal kosong bernilai 0.';
      var skor = { twk: st.twk * 5, tiu: st.tiu * 5, tkp: tkp }; skor.total = skor.twk + skor.tiu + skor.tkp;
      var K = SC.RULES.kategori[st.k], ev = SC.evaluasi(skor, st.k), li = [];
      function butuh(n) { return Math.ceil(n / 5); }
      if (K.total != null) {
        if (skor.tiu < K.tiu) li.push('TIU perlu ' + butuh(K.tiu - skor.tiu) + ' jawaban benar lagi untuk mencapai ' + K.tiu + '.');
        if (skor.total < K.total) li.push('Total perlu ' + (K.total - skor.total) + ' poin lagi. Itu setara ' + butuh(K.total - skor.total) + ' jawaban benar di TWK atau TIU.');
      } else {
        if (skor.twk < K.twk) li.push('TWK perlu ' + butuh(K.twk - skor.twk) + ' jawaban benar lagi untuk mencapai ' + K.twk + '.');
        if (skor.tiu < K.tiu) li.push('TIU perlu ' + butuh(K.tiu - skor.tiu) + ' jawaban benar lagi untuk mencapai ' + K.tiu + '.');
        if (skor.tkp < K.tkp) li.push('TKP perlu ' + (K.tkp - skor.tkp) + ' poin lagi. Rata-rata yang dibutuhkan ' + fmt(K.tkp / 45, 2) + ' poin per soal, sekarang ' + fmt(skor.tkp / 45, 2) + '.');
      }
      $('#n-hasil').innerHTML = SC.renderPapan(skor, st.k) + '<div class="verdict ' + (ev.lulus ? 'ok' : 'no') + '">' + (ev.lulus
        ? '<b>Nilaimu memenuhi ambang batas ' + esc(K.label.toLowerCase()) + '.</b> Langkah berikutnya adalah peringkat: yang ikut SKB paling banyak tiga kali jumlah kebutuhan jabatan.'
        : '<b>Belum memenuhi ambang batas.</b><ul>' + li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>') + '</div><p class="muted">Dasar: ' + esc(K.ref || SC.RULES.ref) + '.</p>';
      var tk = [166, 180, 190, 200, 210], ti = [16, 20, 24, 28, 32, 35];
      $('#n-kombi').innerHTML = '<table class="kombi"><thead><tr><th>TIU benar</th>' + tk.map(function (t) { return '<th class="num">TKP ' + t + '</th>'; }).join('') + '</tr></thead><tbody>' + ti.map(function (t) {
        return '<tr><th scope="row">' + t + ' <small>(' + t * 5 + ')</small></th>' + tk.map(function (p) { var n = Math.max(13, Math.ceil((st.target - t * 5 - p) / 5)); return '<td class="num">' + (n > 30 ? '<span class="muted">–</span>' : n) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    }
    root.addEventListener('input', hitung); root.addEventListener('change', hitung); $('.alat-isi').addEventListener('submit', function (e) { e.preventDefault(); }); hitung();
  };

  /* ================= nilai akhir SKD + SKB ================= */
  function nilaiAkhir(skd, cat, maks, tambah) {
    var bobot = 0, isi = 0; (tambah || []).forEach(function (t) { bobot += t.b; isi += t.b / 100 * t.n; });
    var skb = cat / maks * 100 * (1 - bobot / 100) + isi;
    return { a: skd / 550 * 40, b: skb * 0.6, skb: skb, total: skd / 550 * 40 + skb * 0.6, bobot: bobot };
  }
  SC.nilaiAkhir = nilaiAkhir;
  SC.alatAkhir = function () {
    var KS = 'alat.akhir', st = SC.store.get(KS, { skd: 380, maks: 500, cat: 350, t: [], ls: 390, lc: 340 }), root = app();
    root.innerHTML = '<section class="wrap alat"><div class="alat-2"><form class="alat-isi" autocomplete="off">' +
      isiAngka('a-skd', 'Total nilai SKD', st.skd, 0, 550, 'dari 550') +
      '<div class="dua"><label for="a-maks">Soal SKB CAT<select id="a-maks">' + opsi([[500, '100 soal'], [400, '80 soal']], st.maks) + '</select><small id="a-ket"></small></label>' + isiAngka('a-cat', 'Nilai SKB CAT', st.cat, 0, 500, 'jawaban benar × 5') + '</div>' +
      '<div id="a-tambah"></div><p><button type="button" class="link-btn" id="a-plus">Tambah tes SKB lain (wawancara, praktik kerja, psikotes)</button></p></form>' +
      '<div id="a-hasil" aria-live="polite"></div></div>' +
      '<h2>Berapa nilai SKB untuk menyalip saingan?</h2><p>Masukkan nilai saingan terdekat. Perhitungannya memakai SKB CAT saja.</p>' +
      '<div class="form-grid sempit">' + isiAngka('a-ls', 'SKD saingan', st.ls, 0, 550) + isiAngka('a-lc', 'SKB CAT saingan', st.lc, 0, 500) + '</div><div id="a-salip" class="callout" aria-live="polite"></div></section>';
    function barisTambah() {
      $('#a-tambah').innerHTML = st.t.map(function (t, i) {
        return '<div class="tes-lain" data-i="' + i + '"><label>Nama tes<input type="text" maxlength="40" value="' + esc(t.nm) + '" data-f="nm"></label><label>Bobot (%)<input type="number" inputmode="numeric" min="0" max="50" value="' + t.b + '" data-f="b"></label><label>Nilai (0–100)<input type="number" inputmode="decimal" min="0" max="100" value="' + t.n + '" data-f="n"></label><button type="button" class="link-btn hapus">Hapus</button></div>';
      }).join('');
      $('#a-plus').hidden = st.t.length >= 3;
    }
    function hitung() {
      st.skd = bil($('#a-skd').value, 0, 550); st.maks = +$('#a-maks').value; $('#a-cat').max = $('#a-lc').max = st.maks; $('#a-ket').textContent = 'nilai maksimal ' + st.maks; st.cat = bil($('#a-cat').value, 0, st.maks); st.ls = bil($('#a-ls').value, 0, 550); st.lc = bil($('#a-lc').value, 0, st.maks);
      $$('.tes-lain').forEach(function (b) { var t = st.t[+b.getAttribute('data-i')]; $$('[data-f]', b).forEach(function (x) { var f = x.getAttribute('data-f'); t[f] = f === 'nm' ? x.value : bil(x.value, 0, f === 'b' ? 50 : 100); }); });
      SC.store.set(KS, st);
      var h = nilaiAkhir(st.skd, st.cat, st.maks, st.t), awas = h.bobot > 50 ? 'Jumlah bobot tes tambahan ' + fmt(h.bobot) + ' persen. Aturannya paling banyak 50 persen dari nilai SKB.' : st.t.some(function (t) { return /wawancara/i.test(t.nm) && t.b > 10; }) ? 'Bobot wawancara paling tinggi 10 persen dari nilai SKB.' : '';
      $('#a-hasil').innerHTML = '<div class="akhir"><span>Nilai akhir</span><b>' + fmt(h.total, 3) + '</b><span>dari 100</span>' +
        '<div class="akhir-bar" role="img" aria-label="Bagian SKD ' + fmt(h.a, 2) + ' dan SKB ' + fmt(h.b, 2) + '"><i style="width:' + h.a.toFixed(2) + '%"></i><i class="dua-w" style="width:' + h.b.toFixed(2) + '%"></i></div>' +
        '<ul class="akhir-ket"><li><i></i>SKD: ' + fmt(st.skd) + ' ÷ 550 × 40 = <b>' + fmt(h.a, 3) + '</b> dari 40</li><li><i class="dua-w"></i>SKB: ' + fmt(h.skb, 2) + ' × 60% = <b>' + fmt(h.b, 3) + '</b> dari 60</li></ul></div>' + (awas ? '<p class="no">' + awas + '</p>' : '') +
        (st.t.length ? '<p class="muted">Nilai SKB = SKB CAT ' + fmt(100 - h.bobot) + ' persen' + st.t.map(function (t) { return ' + ' + esc(t.nm || 'tes lain') + ' ' + fmt(t.b) + ' persen'; }).join('') + '.</p>' : '');
      var l = nilaiAkhir(st.ls, st.lc, st.maks), perlu = (l.total - st.skd / 550 * 40) / 60 * st.maks, naik = Math.floor(perlu / 5 + 1e-9) * 5 + 5;
      $('#a-salip').innerHTML = '<p>Nilai akhir saingan <b>' + fmt(l.total, 3) + '</b>. ' + (naik <= 0 ? 'Nilai SKD-mu sudah lebih dari cukup untuk tetap di atasnya.' : naik > st.maks ? 'Dengan SKD ' + fmt(st.skd) + ', nilai SKB CAT saja tidak cukup untuk melewatinya.'
        : 'Dengan SKD ' + fmt(st.skd) + ', kamu butuh SKB CAT minimal <b>' + fmt(naik) + '</b>, yaitu <b>' + naik / 5 + ' jawaban benar</b> dari ' + st.maks / 5 + ' soal.') + '</p>';
    }
    root.addEventListener('input', hitung);
    root.addEventListener('change', hitung);
    root.addEventListener('click', function (e) {
      if (e.target.id === 'a-plus') { st.t.push({ nm: ['Wawancara', 'Praktik kerja', 'Psikotes'][st.t.length], b: st.t.length ? 20 : 10, n: 80 }); barisTambah(); hitung(); }
      if (e.target.classList.contains('hapus')) { st.t.splice(+e.target.closest('.tes-lain').getAttribute('data-i'), 1); barisTambah(); hitung(); }
    });
    $('.alat-isi').addEventListener('submit', function (e) { e.preventDefault(); }); barisTambah(); hitung();
  };

  /* ================= peringkat ================= */
  var CONTOH = 'Peserta A\t105\t130\t188\nPeserta B\t95\t140\t190\nPeserta C\t110\t120\t195\nPeserta D\t80\t115\t201\nPeserta E\t60\t150\t199\nPeserta F\t100\t125\t171\nPeserta G\t90\t110\t196\nPeserta H\t85\t120\t191\nPeserta I\t70\t95\t180\nPeserta J\t95\t105\t164';
  /* Kolom dipisah tab, titik koma, koma, atau spasi. Angka di ujung baris dibaca sebagai TWK, TIU, TKP, lalu total atau SKB. */
  SC.bacaNilai = function (teks) {
    var rows = [], gagal = [], NUM = /^\d+(?:[.,]\d+)?$/;
    String(teks).split(/\r?\n/).forEach(function (b, i) {
      b = b.replace(/\u00a0/g, ' ').trim(); if (!b) return;
      var k = /[\t;|]/.test(b) ? b.split(/[\t;|]/) : /,/.test(b) ? b.split(',') : b.split(/\s+/);
      k = k.map(function (x) { return x.trim(); }).filter(Boolean);
      var j = k.length; while (j > 0 && NUM.test(k[j - 1])) j--;
      var n = k.slice(j).map(function (x) { return parseFloat(x.replace(',', '.')); }), nama = k.slice(0, j);
      if (n.length >= 4 && nama.length && n[0] < 30 && Math.abs(n[0] + n[1] + n[2] - n[3]) > 0.01 && n[1] <= 150 && n[2] <= 175 && n[3] <= 225 && !/[\t;|,]/.test(b)) nama.push(String(n.shift()));
      if (!nama.length && n.length >= 4 && Math.abs(n[1] + n[2] + n[3] - (n[4] || -1)) < 0.01) n.shift();
      if (n.length < 3 || n[0] > 150 || n[1] > 175 || n[2] > 225) { if (/\d/.test(b)) gagal.push(i + 1); return; }
      if (nama.length > 1 && /^\d+[.)]?$/.test(nama[0])) nama.shift();
      var tot = n[0] + n[1] + n[2], sisa = n.slice(3); if (sisa.length && Math.abs(sisa[0] - tot) < 0.01) sisa.shift();
      rows.push({ nm: nama.join(/,/.test(b) && !/[\t;|]/.test(b) ? ', ' : ' ').replace(/^\d+[.)]\s+/, '').slice(0, 80) || 'Peserta ' + (rows.length + 1), twk: n[0], tiu: n[1], tkp: n[2], tot: tot, skb: sisa.length ? sisa[0] : null });
    });
    return { rows: rows, gagal: gagal };
  };
  function urutSkd(a, b) { return b.tot - a.tot || b.tkp - a.tkp || b.tiu - a.tiu || b.twk - a.twk; }
  SC.peringkatSkd = function (rows, kat, formasi) {
    var lulus = [], tidak = [], batas = formasi * 3;
    rows.forEach(function (r) { var ev = SC.evaluasi({ twk: r.twk, tiu: r.tiu, tkp: r.tkp, total: r.tot }, kat); r.pg = ev.lulus; r.kurang = ev.kurang; (ev.lulus ? lulus : tidak).push(r); });
    lulus.sort(urutSkd); tidak.sort(urutSkd);
    lulus.forEach(function (r, i) { r.no = i && !urutSkd(lulus[i - 1], r) ? lulus[i - 1].no : i + 1; r.lanjut = r.no <= batas; r.seri = (i > 0 && !urutSkd(lulus[i - 1], r)) || (i < lulus.length - 1 && !urutSkd(r, lulus[i + 1])); });
    return { lulus: lulus, tidak: tidak, batas: batas };
  };
  SC.alatPeringkat = function () {
    var KS = 'alat.peringkat', st = SC.store.get(KS, { k: 'umum', f: 1, teks: '', nama: '', maks: 500 }), root = app();
    root.innerHTML = '<section class="wrap alat"><form class="alat-isi lebar" autocomplete="off"><label for="p-teks">Daftar nilai, satu peserta per baris<textarea id="p-teks" rows="8" spellcheck="false" placeholder="Nama&#9;TWK&#9;TIU&#9;TKP">' + esc(st.teks) + '</textarea><small>Urutan kolom: nama, TWK, TIU, TKP. Tambahkan nilai SKB di kolom terakhir bila sudah ada. Data bisa ditempel langsung dari Excel atau pengumuman PDF.</small></label>' +
      '<p><button type="button" class="link-btn" id="p-contoh">Isi dengan contoh</button> <button type="button" class="link-btn" id="p-kosong">Kosongkan</button></p>' +
      '<div class="form-grid">' + isiAngka('p-f', 'Jumlah kebutuhan jabatan', st.f, 1, 5000, 'formasi yang diperebutkan') + '<label for="p-k">Jenis kebutuhan<select id="p-k">' + kategoriOpsi(st.k) + '</select></label>' +
      '<label for="p-nama">Namaku<input type="text" id="p-nama" maxlength="60" value="' + esc(st.nama) + '"><small>baris yang cocok diberi tanda</small></label>' +
      '<label for="p-maks">Nilai maksimal SKB<select id="p-maks">' + opsi([[500, '500 (100 soal)'], [400, '400 (80 soal)'], [100, '100 (skala 100)']], st.maks) + '</select></label></div></form><div id="p-hasil" aria-live="polite"></div></section>';
    function baris(r, kolom, kls) { var aku = st.nama.trim() && r.nm.toLowerCase().indexOf(st.nama.trim().toLowerCase()) >= 0; return '<tr class="' + kls + (aku ? ' aku' : '') + '">' + kolom.map(function (k) { return '<td' + (k[1] ? ' class="num"' : '') + '>' + k[0] + '</td>'; }).join('') + '</tr>'; }
    function hitung() {
      st.teks = $('#p-teks').value.slice(0, 60000); st.f = Math.round(bil($('#p-f').value, 1, 5000, 1)); st.k = $('#p-k').value; st.nama = $('#p-nama').value; st.maks = +$('#p-maks').value; SC.store.set(KS, st);
      var h = $('#p-hasil'), data = SC.bacaNilai(st.teks);
      if (!data.rows.length) { h.innerHTML = '<p class="muted">Tempel daftar nilai di atas. Peringkat, batas tiga kali kebutuhan, dan aturan nilai sama dihitung otomatis.</p>' + (data.gagal.length ? '<p class="no">Baris yang belum terbaca: ' + data.gagal.slice(0, 12).join(', ') + '.</p>' : ''); return; }
      var P = SC.peringkatSkd(data.rows, st.k, st.f), adaSkb = P.lulus.some(function (r) { return r.lanjut && r.skb != null; }), lanjut = P.lulus.filter(function (r) { return r.lanjut; });
      var out = '<div class="ringkas-grid"><div class="stat"><b>' + data.rows.length + '</b><span>peserta terbaca</span></div><div class="stat"><b>' + P.lulus.length + '</b><span>memenuhi ambang batas</span></div><div class="stat"><b>' + lanjut.length + '</b><span>berhak ikut SKB (batas 3 × ' + st.f + ')</span></div></div>' +
        (data.gagal.length ? '<p class="no">Baris yang belum terbaca: ' + data.gagal.slice(0, 12).join(', ') + '. Pastikan ada nama lalu tiga angka.</p>' : '');
      if (adaSkb) {
        var ak = lanjut.filter(function (r) { return r.skb != null; }).map(function (r) { r.akhir = nilaiAkhir(r.tot, Math.min(r.skb, st.maks), st.maks).total; return r; }).sort(function (a, b) { return Math.abs(b.akhir - a.akhir) > 1e-9 ? b.akhir - a.akhir : urutSkd(a, b); });
        out += '<h2>Peringkat akhir (SKD 40% + SKB 60%)</h2><div class="tbl-wrap"><table class="tbl-rank"><thead><tr><th>No.</th><th>Nama</th><th class="num">SKD</th><th class="num">SKB</th><th class="num">Nilai akhir</th><th>Posisi</th></tr></thead><tbody>' +
          ak.map(function (r, i) { return baris(r, [[i + 1], [esc(r.nm)], [fmt(r.tot), 1], [fmt(r.skb), 1], [fmt(r.akhir, 3), 1], [i < st.f ? '<span class="status ok">Masuk formasi</span>' : 'Di luar formasi']], i === st.f - 1 ? 'garis-batas' : ''); }).join('') + '</tbody></table></div>';
      }
      out += '<h2>Peringkat SKD</h2><div class="tbl-wrap"><table class="tbl-rank"><thead><tr><th>No.</th><th>Nama</th><th class="num">TWK</th><th class="num">TIU</th><th class="num">TKP</th><th class="num">Total</th><th>Keterangan</th></tr></thead><tbody>' +
        P.lulus.map(function (r, i) { return baris(r, [[r.no], [esc(r.nm)], [fmt(r.twk), 1], [fmt(r.tiu), 1], [fmt(r.tkp), 1], ['<b>' + fmt(r.tot) + '</b>', 1], [(r.lanjut ? '<span class="status ok">Lanjut SKB</span>' : 'Di luar 3 × kebutuhan') + (r.seri ? ' <small class="muted">nilai sama persis</small>' : '')]], r.lanjut && P.lulus[i + 1] && !P.lulus[i + 1].lanjut ? 'garis-batas' : ''); }).join('') +
        P.tidak.map(function (r) { return baris(r, [['–'], [esc(r.nm)], [fmt(r.twk), 1], [fmt(r.tiu), 1], [fmt(r.tkp), 1], ['<b>' + fmt(r.tot) + '</b>', 1], ['<span class="status no">Belum PG</span> <small class="muted">' + esc(r.kurang.join(', ')) + '</small>']], 'gugur'); }).join('') + '</tbody></table></div>' +
        '<div class="data-act"><button type="button" class="btn btn-line" id="p-csv">Unduh tabel (CSV)</button><button type="button" class="btn btn-line" id="p-cetak">Cetak</button></div>';
      h.innerHTML = out;
      $('#p-csv').onclick = function () {
        var q = function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; };
        unduh('peringkat-skd.csv', '﻿' + ['No;Nama;TWK;TIU;TKP;Total;Keterangan'].concat(P.lulus.map(function (r) { return [r.no, q(r.nm), r.twk, r.tiu, r.tkp, r.tot, r.lanjut ? 'Lanjut SKB' : 'Di luar 3x kebutuhan'].join(';'); }), P.tidak.map(function (r) { return ['', q(r.nm), r.twk, r.tiu, r.tkp, r.tot, 'Belum memenuhi ambang batas'].join(';'); })).join('\r\n'), 'text/csv');
      };
      $('#p-cetak').onclick = function () { w.print(); };
    }
    root.addEventListener('input', hitung); root.addEventListener('change', hitung);
    $('#p-contoh').onclick = function () { $('#p-teks').value = CONTOH; $('#p-f').value = 2; hitung(); };
    $('#p-kosong').onclick = function () { $('#p-teks').value = ''; hitung(); };
    $('.alat-isi').addEventListener('submit', function (e) { e.preventDefault(); }); hitung();
  };

  /* ================= cek usia ================= */
  SC.hitungUsia = function (lahir, acuan) {
    var a = dariIso(lahir), b = dariIso(acuan), th = b.getFullYear() - a.getFullYear(), bl = b.getMonth() - a.getMonth(), hr = b.getDate() - a.getDate();
    if (hr < 0) { bl--; hr += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
    if (bl < 0) { th--; bl += 12; }
    return { th: th, bl: bl, hr: hr };
  };
  function ultah(lahir, n) { var a = dariIso(lahir), x = new Date(a.getFullYear() + n, a.getMonth(), a.getDate()); return x.getMonth() !== a.getMonth() ? new Date(a.getFullYear() + n, a.getMonth() + 1, 0) : x; }
  SC.alatUsia = function () {
    var KS = 'alat.usia', st = SC.store.get(KS, { l: '', a: '', m: 35 }), root = app(), kini = isoLokal(new Date());
    root.innerHTML = '<section class="wrap alat"><div class="alat-2"><form class="alat-isi" autocomplete="off"><label for="u-l">Tanggal lahir sesuai KTP<input type="date" id="u-l" min="1950-01-01" max="' + kini + '" value="' + esc(st.l) + '"></label>' +
      '<label for="u-a">Tanggal melamar<input type="date" id="u-a" value="' + esc(st.a || kini) + '"></label>' +
      '<label for="u-m">Batas usia<select id="u-m">' + opsi([[35, '18 sampai 35 tahun (umum)'], [40, 'Sampai 40 tahun (jabatan tertentu)']], st.m) + '</select></label></form><div id="u-hasil" aria-live="polite"></div></div></section>';
    function hitung() {
      st.l = $('#u-l').value; st.a = $('#u-a').value || kini; st.m = +$('#u-m').value; SC.store.set(KS, { l: st.l, a: st.a === kini ? '' : st.a, m: st.m });
      var h = $('#u-hasil'); if (!st.l || dariIso(st.l) > dariIso(st.a)) { h.innerHTML = '<p class="muted">Isi tanggal lahir untuk melihat usiamu pada tanggal melamar dan tahun terakhir kamu bisa ikut.</p>'; return; }
      var u = SC.hitungUsia(st.l, st.a), akhir = ultah(st.l, st.m), awal = ultah(st.l, 18), t = dariIso(st.a), ok = t >= awal && t <= akhir, muda = t < awal;
      var sisa = ok ? SC.hitungUsia(st.a, isoLokal(akhir)) : null;
      h.innerHTML = '<div class="akhir"><span>Usiamu pada ' + SC.tanggal(t.getTime()) + '</span><b>' + u.th + '<small> tahun</small></b><span>' + u.bl + ' bulan ' + u.hr + ' hari</span></div>' +
        '<div class="verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? '<b>Usiamu memenuhi syarat.</b> Hari terakhir kamu masih berusia tepat ' + st.m + ' tahun adalah <b>' + SC.tanggal(akhir.getTime()) + '</b>, ' + (sisa.th ? sisa.th + ' tahun ' : '') + sisa.bl + ' bulan ' + sisa.hr + ' hari lagi.'
          : muda ? '<b>Usiamu belum 18 tahun.</b> Kamu bisa melamar mulai ' + SC.tanggal(awal.getTime()) + '.' : '<b>Usiamu sudah melewati ' + st.m + ' tahun</b> sejak ' + SC.tanggal(akhir.getTime()) + '.' + (st.m === 35 ? ' Periksa apakah jabatanmu termasuk yang boleh sampai 40 tahun, atau lihat jalur PPPK.' : ' Jalur PPPK punya batas usia yang berbeda.')) + '</div>' +
        '<div class="tbl-wrap"><table><thead><tr><th>Bila pendaftaran dibuka</th><th>Usiamu</th><th></th></tr></thead><tbody>' + [0, 1, 2, 3, 4, 5].map(function (n) { var x = new Date(t.getFullYear() + n, t.getMonth(), t.getDate()), us = SC.hitungUsia(st.l, isoLokal(x)), bisa = x >= awal && x <= akhir; return '<tr><td>' + SC.tanggal(x.getTime()) + '</td><td>' + us.th + ' tahun ' + us.bl + ' bulan</td><td>' + (bisa ? '<span class="status ok">Bisa melamar</span>' : '<span class="status kosong">Tidak bisa</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    root.addEventListener('input', hitung); root.addEventListener('change', hitung); $('.alat-isi').addEventListener('submit', function (e) { e.preventDefault(); }); hitung();
  };
})(window, document);

/* SiapCPNS — alat belajar: jadwal belajar, kartu hafalan, hitung cepat, cetak soal, latihan wawancara, dan ceklis.
   Semua data dan rekaman tetap di perangkat. */
(function (w, d) {
  'use strict';
  var SC = w.SC;
  function $(s, el) { return (el || d).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }
  function esc(s) { return SC.esc(s); }
  function app() { return d.getElementById('app'); }
  function opsi(arr, val) { return arr.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function acak(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function iso(x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function dari(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function geser(x, n) { return new Date(x.getFullYear(), x.getMonth(), x.getDate() + n); }
  function selisih(a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000); }
  function hariKe() { return Math.floor((Date.now() + 7 * 3600000) / 86400000); }
  function unduh(nama, isi, jenis) { var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: jenis })); a.download = nama; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  /* Saat sesi berjalan, judul halaman dan teks di bawahnya disembunyikan supaya layar HP cukup. */
  function fokus(v) { d.body.classList.toggle('sesi-alat', v); if (v) w.scrollTo(0, 0); }
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  function gagal(e) { app().innerHTML = '<p class="wrap">Bahan belum bisa dimuat (' + esc(e.message) + '). Periksa koneksi lalu muat ulang halaman.</p>'; }

  /* ================= jadwal belajar ================= */
  var BACA = { pancasila: 'materi/pancasila/', uud: 'materi/uud-1945/', nasionalisme: 'materi/sejarah-nasional/', berhitung: 'materi/rumus-tiu/', pelayanan: 'materi/kunci-tkp/' };
  /* Susun rencana dari tanggal mulai sampai sehari sebelum ujian. Materi yang dirasa lemah lebih sering muncul. */
  SC.susunJadwal = function (o) {
    var mulai = dari(o.mulai), ujian = dari(o.ujian), n = selisih(mulai, ujian), out = [], T = [], kr = {}, dibaca = {}, paket = 0, slot = Math.max(1, Math.min(6, Math.round(o.menit / 30)));
    if (n < 1) return out;
    ['twk', 'tiu', 'tkp'].forEach(function (s) { Object.keys(SC.MATERI[s]).forEach(function (m) { T.push({ s: s, m: m, b: [0, 1, 1.7, 2.6][o.lv[s]] * (s === 'tiu' ? 1.05 : 1) }); }); });
    var jml = T.reduce(function (a, t) { return a + t.b; }, 0), aktif = [];
    for (var i = 0; i < n; i++) { var x = geser(mulai, i); if (o.libur.indexOf(x.getDay()) < 0 || i === n - 1) aktif.push(x); }
    function pilih(sebelum) {
      T.forEach(function (t) { kr[t.s + t.m] = (kr[t.s + t.m] || 0) + t.b; });
      var c = T.filter(function (t) { return t.s !== sebelum; }).sort(function (a, b) { return kr[b.s + b.m] - kr[a.s + a.m]; })[0]; kr[c.s + c.m] -= jml; return c;
    }
    aktif.forEach(function (x, i) {
      var sisa = selisih(x, ujian), sen = geser(x, -((x.getDay() + 6) % 7)), lanjut = aktif[i + 1], akhirPekan = !lanjut || selisih(sen, lanjut) >= 7, isiPekan = aktif.filter(function (y) { var k = selisih(sen, y); return k >= 0 && k < 7; }).length;
      var h = { tgl: iso(x), sisa: sisa, minggu: iso(sen), tugas: [] };
      if (sisa === 1) h.tugas.push({ t: 'Siapkan kartu ujian, KTP, dan pakaian', u: 'alat/ceklis-skd/', m: 15 }, { t: 'Kartu hafalan ringan, lalu tidur lebih awal', u: 'alat/kartu-hafalan/', m: 15 });
      else if ((akhirPekan && isiPekan >= 3) || (sisa <= 10 && sisa % 2 === 0)) {
        paket++; h.uji = true;
        h.tugas.push(paket <= 12 ? { t: 'Tryout SKD Paket ' + paket, u: 'simulasi/', m: 100 } : { t: 'Tryout SKD acak', u: 'simulasi/', m: 100 }, { t: 'Baca pembahasan soal yang salah', u: 'riwayat/', m: 30 });
      } else if (sisa <= 10) h.tugas.push({ t: 'Ulangi soal yang masih salah', u: 'latihan/', m: 30 }, { t: 'Hitung cepat 2 menit, tiga putaran', u: 'alat/hitung-cepat/', m: 10 }, { t: 'Kartu hafalan yang jatuh tempo', u: 'alat/kartu-hafalan/', m: 15 });
      else {
        var seb = '';
        for (var k = 0; k < slot; k++) {
          var t = pilih(seb), kd = t.s + t.m, nm = t.s.toUpperCase() + ' ' + SC.MATERI[t.s][t.m]; seb = t.s;
          if (BACA[t.m] && !dibaca[kd]) { dibaca[kd] = 1; h.tugas.push({ t: 'Baca rangkuman ' + (t.m === 'berhitung' ? 'rumus TIU' : t.m === 'pelayanan' ? 'kunci TKP' : SC.MATERI[t.s][t.m]), u: BACA[t.m], m: 10 }, { t: nm + ', 15 soal', u: 'latihan/?s=' + t.s + '&m=' + t.m, m: 20 }); }
          else h.tugas.push({ t: nm + ', ' + (t.s === 'tkp' ? 20 : 25) + ' soal', u: 'latihan/?s=' + t.s + '&m=' + t.m, m: 30 });
        }
        h.tugas.push(i % 2 ? { t: 'Hitung cepat 2 menit', u: 'alat/hitung-cepat/', m: 5 } : { t: 'Kartu hafalan yang jatuh tempo', u: 'alat/kartu-hafalan/', m: 10 });
      }
      out.push(h);
    });
    return out;
  };
  function ics(rencana, jam) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SiapCPNS//Jadwal belajar//ID', 'CALSCALE:GREGORIAN'], j = jam.replace(':', ''), cap = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    function bungkus(t) { var o = '', p = 0; Array.from(t).forEach(function (c) { var b = unescape(encodeURIComponent(c)).length; if (p + b > 72) { o += '\r\n '; p = 1; } o += c; p += b; }); return o; }
    function aman(t) { return t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
    rencana.forEach(function (h) {
      var mnt = h.tugas.reduce(function (a, t) { return a + t.m; }, 0), x = dari(h.tgl); x.setHours(+jam.slice(0, 2), +jam.slice(3, 5) + mnt);
      L.push('BEGIN:VEVENT', 'UID:' + h.tgl + '-siapcpns@urusanku.id', 'DTSTAMP:' + cap, 'DTSTART:' + h.tgl.replace(/-/g, '') + 'T' + j + '00', 'DTEND:' + iso(x).replace(/-/g, '') + 'T' + String(x.getHours()).padStart(2, '0') + String(x.getMinutes()).padStart(2, '0') + '00',
        bungkus('SUMMARY:' + aman(h.uji ? 'Tryout SKD' : 'Belajar CPNS')), bungkus('DESCRIPTION:' + aman(h.tugas.map(function (t) { return '- ' + t.t + ' (' + t.m + ' menit)'; }).join('\n') + '\nhttps://urusanku.id/siapcpns/alat/jadwal-belajar-cpns/')), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Waktunya belajar', 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT');
    });
    return L.concat('END:VCALENDAR').join('\r\n') + '\r\n';
  }
  SC.alatJadwal = function () {
    var KS = 'jadwal', hariIni = iso(new Date()), def = { mulai: hariIni, ujian: '2027-02-02', menit: 60, jam: '20:00', libur: [0], lv: { twk: 2, tiu: 2, tkp: 2 }, ok: {} }, st = SC.store.get(KS, null), root = app(), ada = !!st;
    st = st || def; if (!ada && dari(def.ujian) <= dari(hariIni)) st.ujian = iso(geser(new Date(), 42));
    root.innerHTML = '<section class="wrap alat"><form class="alat-isi lebar tak-cetak" autocomplete="off"><div class="form-grid"><label for="j-mulai">Mulai belajar<input type="date" id="j-mulai" value="' + st.mulai + '"></label><label for="j-ujian">Tanggal ujianmu<input type="date" id="j-ujian" value="' + st.ujian + '"><small>SKD dijadwalkan 2–21 Februari 2027</small></label>' +
      '<label for="j-menit">Waktu belajar per hari<select id="j-menit">' + opsi([[30, '30 menit'], [60, '1 jam'], [90, '1,5 jam'], [120, '2 jam'], [180, '3 jam']], st.menit) + '</select></label><label for="j-jam">Jam mulai<input type="time" id="j-jam" value="' + st.jam + '"></label></div>' +
      '<fieldset class="fs-mat"><legend>Hari libur belajar</legend><div class="mat-chips">' + [1, 2, 3, 4, 5, 6, 0].map(function (h) { return '<label class="mchip"><input type="checkbox" name="j-libur" value="' + h + '"' + (st.libur.indexOf(h) >= 0 ? ' checked' : '') + '><span>' + HARI[h] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<div class="form-grid tiga">' + ['twk', 'tiu', 'tkp'].map(function (s) { return '<label for="j-' + s + '">Kemampuan ' + s.toUpperCase() + '<select id="j-' + s + '">' + opsi([[3, 'Masih lemah'], [2, 'Cukup'], [1, 'Sudah kuat']], st.lv[s]) + '</select></label>'; }).join('') + '</div></form><div id="j-hasil"></div></section>';
    function baca() {
      st.mulai = $('#j-mulai').value || hariIni; st.ujian = $('#j-ujian').value || def.ujian; st.menit = +$('#j-menit').value; st.jam = $('#j-jam').value || '20:00';
      st.libur = $$('[name="j-libur"]').filter(function (c) { return c.checked; }).map(function (c) { return +c.value; }); if (st.libur.length > 6) st.libur = st.libur.slice(0, 6);
      ['twk', 'tiu', 'tkp'].forEach(function (s) { st.lv[s] = +$('#j-' + s).value; });
    }
    function tampil() {
      var R = SC.susunJadwal(st), h = $('#j-hasil');
      if (!R.length) { h.innerHTML = '<div class="callout"><p>Tanggal ujian harus setelah tanggal mulai.</p></div>'; return; }
      if (R.length > 400) { h.innerHTML = '<div class="callout"><p>Rentangnya terlalu panjang. Pilih tanggal ujian paling lama satu tahun dari sekarang.</p></div>'; return; }
      var minggu = [], total = 0, kini = 0;
      R.forEach(function (x) { if (!minggu.length || minggu[minggu.length - 1].id !== x.minggu) minggu.push({ id: x.minggu, hari: [] }); minggu[minggu.length - 1].hari.push(x); total += x.tugas.length; });
      minggu.forEach(function (m, i) { if (m.id <= hariIni) kini = i; });
      h.innerHTML = '<h2>Rencanamu: ' + R.length + ' hari belajar, ' + R.filter(function (x) { return x.uji; }).length + ' tryout</h2><div class="kemajuan"><div class="mini"><span></span></div><p class="muted" id="j-maju"></p></div>' +
        '<div class="data-act tak-cetak"><button type="button" class="btn btn-ink" id="j-cetak">Cetak jadwal</button><button type="button" class="btn btn-line" id="j-ics">Simpan ke kalender HP (.ics)</button></div>' +
        minggu.map(function (m, i) {
          return '<details class="minggu"' + (i === kini ? ' open' : '') + '><summary>Pekan ' + (i + 1) + ' <span class="muted">' + SC.tanggal(dari(m.hari[0].tgl).getTime()) + (m.hari.length > 1 ? ' sampai ' + SC.tanggal(dari(m.hari[m.hari.length - 1].tgl).getTime()) : '') + '</span></summary>' + m.hari.map(function (x) {
            return '<div class="hari' + (x.uji ? ' uji' : '') + (x.tgl === hariIni ? ' kini' : '') + '"><div class="hari-t"><b>' + HARI[dari(x.tgl).getDay()] + '</b><span>' + dari(x.tgl).getDate() + ' ' + SC.tanggal(dari(x.tgl).getTime()).split(' ')[1].slice(0, 3) + '</span><small>H−' + x.sisa + '</small></div><ul>' + x.tugas.map(function (t, k) {
              var id = x.tgl + '.' + k; return '<li><label><input type="checkbox" data-id="' + id + '"' + (st.ok[id] ? ' checked' : '') + '><span>' + esc(t.t) + '</span></label><a class="tak-cetak" href="' + SC.BASE + esc(t.u) + '">Buka</a><small>' + t.m + ' mnt</small></li>';
            }).join('') + '</ul></div>';
          }).join('') + '</details>';
        }).join('');
      function maju() { var n = $$('[data-id]', h).filter(function (c) { return c.checked; }).length; $('.mini span', h).style.width = (n / total * 100).toFixed(1) + '%'; $('#j-maju').textContent = n + ' dari ' + total + ' kegiatan selesai.'; }
      h.onchange = function (e) { var id = e.target.getAttribute && e.target.getAttribute('data-id'); if (!id) return; if (e.target.checked) st.ok[id] = 1; else delete st.ok[id]; SC.store.set(KS, st); maju(); e.stopPropagation(); };
      $('#j-cetak').onclick = function () { var dt = $$('.minggu', h), buka = dt.map(function (x) { return x.open; }); dt.forEach(function (x) { x.open = true; }); w.print(); dt.forEach(function (x, i) { x.open = buka[i]; }); };
      $('#j-ics').onclick = function () { unduh('jadwal-belajar-cpns.ics', ics(R, st.jam), 'text/calendar'); };
      maju();
    }
    $('.alat-isi').addEventListener('change', function () { baca(); SC.store.set(KS, st); tampil(); });
    $('.alat-isi').addEventListener('submit', function (e) { e.preventDefault(); }); tampil();
  };

  /* ================= kartu hafalan ================= */
  var RUMUS = [['Luas persegi panjang', 'p × l'], ['Keliling persegi panjang', '2 × (p + l)'], ['Luas segitiga', '½ × alas × tinggi'], ['Luas lingkaran', 'π × r²'], ['Keliling lingkaran', '2 × π × r'], ['Luas jajargenjang', 'alas × tinggi'], ['Luas trapesium', '½ × (a + b) × tinggi'], ['Luas belah ketupat', '½ × d₁ × d₂'], ['Volume balok', 'p × l × t'], ['Volume tabung', 'π × r² × t'], ['Volume kerucut', '⅓ × π × r² × t'], ['Volume bola', '4/3 × π × r³'], ['Sisi miring segitiga siku-siku', '√(a² + b²)'],
    ['Jarak bila kecepatan dan waktu diketahui', 'kecepatan × waktu'], ['Waktu berpapasan, dua orang saling mendekat', 'jarak ÷ (v₁ + v₂)'], ['Waktu menyusul, searah', 'selisih jarak ÷ (v₁ − v₂)'], ['Lama kerja bersama, A selesai a hari dan B selesai b hari', '(a × b) ÷ (a + b)'], ['Pekerja × hari tetap (berbalik nilai)', 'p₁ × h₁ = p₂ × h₂'], ['Persentase untung', 'untung ÷ harga beli × 100%'], ['Harga setelah diskon d%', 'harga × (100 − d) ÷ 100'], ['Harga awal bila harga setelah diskon d% diketahui', 'harga akhir × 100 ÷ (100 − d)'], ['Rata-rata gabungan dua kelompok', '(n₁x₁ + n₂x₂) ÷ (n₁ + n₂)'], ['Suku ke-n deret aritmetika', 'a + (n − 1) × b'], ['Jumlah n suku deret aritmetika', 'n ÷ 2 × (a + suku ke-n)'], ['Suku ke-n deret geometri', 'a × rⁿ⁻¹'], ['Jumlah bilangan 1 sampai n', 'n × (n + 1) ÷ 2'], ['Peluang kejadian', 'banyak kejadian ÷ banyak kemungkinan'], ['Banyak cara menyusun n benda berbeda', 'n!'], ['Banyak jabat tangan n orang', 'n × (n − 1) ÷ 2'], ['Skala peta', 'jarak pada peta ÷ jarak sebenarnya'],
    ['12,5% dalam pecahan', '1/8'], ['37,5% dalam pecahan', '3/8'], ['62,5% dalam pecahan', '5/8'], ['87,5% dalam pecahan', '7/8'], ['16⅔% dalam pecahan', '1/6'], ['33⅓% dalam pecahan', '1/3'], ['66⅔% dalam pecahan', '2/3'], ['8⅓% dalam pecahan', '1/12'], ['Ingkaran “Jika P maka Q”', 'P dan bukan Q'], ['Kontraposisi “Jika P maka Q”', 'Jika bukan Q maka bukan P'], ['Modus ponens: Jika P maka Q. P benar.', 'Q benar'], ['Modus tollens: Jika P maka Q. Q tidak benar.', 'P tidak benar'], ['Silogisme: Jika P maka Q. Jika Q maka R.', 'Jika P maka R'], ['Ingkaran “Semua A adalah B”', 'Ada A yang bukan B'], ['Ingkaran “P atau Q”', 'Bukan P dan bukan Q'], ['Ingkaran “P dan Q”', 'Bukan P atau bukan Q']];
  function kuadrat() { var o = []; for (var i = 11; i <= 30; i++) o.push([i + '²', String(i * i)]); for (var j = 3; j <= 12; j++) o.push([j + '³', String(j * j * j)]); return o; }
  function buatKartu(kunci, arr) { return arr.map(function (x) { return { h: kunci + '.' + SC.hash(x[0]), d: x[0], b: x[1] }; }); }
  var JEDA = [0, 1, 3, 7, 14, 30];
  SC.alatKartu = function () {
    var root = app(); root.innerHTML = '<p class="loading wrap">Memuat kartu…</p>';
    SC.muatFakta().then(function (F) {
      var DEK = F.kelompok().map(function (g) { return { k: g.kunci, nm: g.judul, gr: SC.MATERI.twk[g.m], kartu: F.kartu(g.kunci) }; }).concat([{ k: 'rumus', nm: 'Rumus dan logika TIU', gr: 'TIU', kartu: buatKartu('rumus', RUMUS) }, { k: 'pangkat', nm: 'Kuadrat dan pangkat tiga', gr: 'TIU', kartu: buatKartu('pangkat', kuadrat()) }]);
      var st = SC.store.get('kartu', {}), set = SC.store.get('kartuset', { balik: false }), sesi = null;
      function tempo(c) { var x = st[c.h]; return x && x[1] <= hariKe(); }
      function hafal(k) { return k.kartu.filter(function (c) { return st[c.h] && st[c.h][0] >= 3; }).length; }
      function daftar() {
        fokus(false); sesi = null; var gr = [], jt = DEK.reduce(function (a, k) { return a + k.kartu.filter(tempo).length; }, 0), tot = DEK.reduce(function (a, k) { return a + k.kartu.length; }, 0), hf = DEK.reduce(function (a, k) { return a + hafal(k); }, 0);
        DEK.forEach(function (k) { if (gr.indexOf(k.gr) < 0) gr.push(k.gr); });
        root.innerHTML = '<section class="wrap alat"><div class="lat-cepat"><div><h2>Ulangan hari ini</h2><p>' + (jt ? jt + ' kartu sudah waktunya diulang.' : 'Belum ada kartu yang jatuh tempo. Mulai dari kelompok mana saja di bawah.') + '</p><button type="button" class="btn btn-ink" id="k-ulang"' + (jt ? '' : ' disabled') + '>Ulangi sekarang</button></div><div><h2>' + hf + ' dari ' + tot + ' kartu hafal</h2><p>Kartu dihitung hafal setelah tiga kali dijawab benar dengan jarak hari.</p><label class="cek"><input type="checkbox" id="k-balik"' + (set.balik ? ' checked' : '') + '> Tampilkan jawabannya dulu, tebak pertanyaannya</label></div></div>' +
          gr.map(function (g) { return '<h2>' + esc(g) + '</h2><ul class="dek">' + DEK.filter(function (k) { return k.gr === g; }).map(function (k) { var h = hafal(k), t = k.kartu.filter(tempo).length; return '<li><button type="button" data-dek="' + k.k + '"><b>' + esc(k.nm) + '</b><span>' + k.kartu.length + ' kartu' + (t ? ', ' + t + ' perlu diulang' : '') + '</span><span class="mini"><span style="width:' + (h / k.kartu.length * 100).toFixed(0) + '%"></span></span></button></li>'; }).join('') + '</ul>'; }).join('') + '</section>';
        $('#k-balik').onchange = function () { set.balik = this.checked; SC.store.set('kartuset', set); };
        $('#k-ulang').onclick = function () { var a = []; DEK.forEach(function (k) { a = a.concat(k.kartu.filter(tempo)); }); mulai('Ulangan hari ini', acak(a).slice(0, 30), null); };
        $$('[data-dek]').forEach(function (b) { b.onclick = function () { bukaDek(b.getAttribute('data-dek')); }; });
      }
      function bukaDek(kd) {
        var k = DEK.filter(function (x) { return x.k === kd; })[0], t = acak(k.kartu.filter(tempo)), baru = acak(k.kartu.filter(function (c) { return !st[c.h]; })), lain = acak(k.kartu.filter(function (c) { return st[c.h] && !tempo(c); }));
        mulai(k.nm, t.concat(baru, lain).slice(0, 20), kd);
      }
      function mulai(judul, kartu, kd) { if (!kartu.length) return; sesi = { judul: judul, antre: kartu.slice(), n: kartu.length, ingat: 0, ulang: 0, kd: kd, buka: false, sudah: {} }; fokus(true); gambar(); }
      function gambar() {
        if (!sesi) return;
        if (!sesi.antre.length) {
          root.innerHTML = '<section class="wrap alat sempit-isi"><h2>Selesai: ' + esc(sesi.judul) + '</h2><p>' + sesi.n + ' kartu dipelajari, ' + sesi.ingat + ' langsung ingat.' + (sesi.n - sesi.ingat ? ' Kartu yang belum hafal muncul lagi besok.' : '') + '</p><div class="hasil-act">' + (sesi.kd ? '<button type="button" class="btn btn-ink" id="k-lagi">20 kartu berikutnya</button>' : '') + '<button type="button" class="btn btn-line" id="k-dek">Semua kelompok</button></div></section>';
          var kd = sesi.kd; if ($('#k-lagi')) $('#k-lagi').onclick = function () { bukaDek(kd); }; $('#k-dek').onclick = daftar; sesi.selesai = true; return;
        }
        var c = sesi.antre[0], dp = set.balik ? c.b : c.d, bl = set.balik ? c.d : c.b, ke = Object.keys(sesi.sudah).length;
        root.innerHTML = '<section class="wrap alat sempit-isi"><p class="kartu-atas"><button type="button" class="link-btn" id="k-tutup">Kembali ke daftar</button><span>' + esc(sesi.judul) + '</span><span>' + Math.min(sesi.n, ke + (sesi.sudah[c.h] ? 0 : 1)) + '/' + sesi.n + '</span></p>' +
          '<button type="button" class="kartu' + (sesi.buka ? ' buka' : '') + '" id="k-kartu" aria-live="polite"><span class="kartu-d">' + esc(dp) + '</span>' + (sesi.buka ? '<span class="kartu-b">' + esc(bl) + '</span>' : '<span class="kartu-t">Ketuk untuk melihat jawaban</span>') + '</button>' +
          (sesi.buka ? '<div class="kartu-nilai"><button type="button" class="btn btn-line" data-n="0">Belum hafal</button><button type="button" class="btn btn-line" data-n="1">Ragu</button><button type="button" class="btn btn-ink" data-n="2">Hafal</button></div>' : '<p class="muted kartu-tip">Jawab dalam hati dulu. Di laptop: spasi untuk membalik, lalu tombol 1, 2, atau 3.</p>') + '</section>';
        $('#k-tutup').onclick = daftar;
        $('#k-kartu').onclick = function () { sesi.buka = !sesi.buka; gambar(); };
        $$('[data-n]').forEach(function (b) { b.onclick = function () { nilai(+b.getAttribute('data-n')); }; });
        (sesi.buka ? $('[data-n="2"]') : $('#k-kartu')).focus({ preventScroll: true });
      }
      function nilai(n) {
        var c = sesi.antre.shift(), x = st[c.h] || [0, 0], pertama = !sesi.sudah[c.h], kotak = n === 0 ? 0 : n === 1 ? Math.max(1, Math.min(x[0], 2)) : pertama ? Math.min(5, x[0] + 1) : Math.max(1, x[0]);
        if (n === 2 && pertama) sesi.ingat++;
        st[c.h] = [kotak, hariKe() + (n === 0 ? 1 : JEDA[Math.max(1, kotak)])]; SC.store.set('kartu', st); sesi.sudah[c.h] = 1;
        if (n === 0) sesi.antre.splice(Math.min(4, sesi.antre.length), 0, c);
        sesi.buka = false; gambar();
      }
      d.addEventListener('keydown', function (e) {
        if (!sesi || sesi.selesai || e.ctrlKey || e.metaKey || e.altKey) return;
        if ((e.key === ' ' || e.key === 'Enter') && !sesi.buka) { e.preventDefault(); sesi.buka = true; gambar(); }
        else if (sesi.buka && /^[123]$/.test(e.key)) { e.preventDefault(); nilai(+e.key - 1); }
      });
      var q = new URLSearchParams(location.search).get('dek'); if (q && DEK.some(function (k) { return k.k === q; })) bukaDek(q); else daftar();
    }).catch(gagal);
  };

  /* ================= hitung cepat ================= */
  function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function bagi(t, a) { return Math.round(t / a * 1e6) / 1e6; }
  SC.HITUNG = {
    tambah: { nm: 'Tambah dan kurang', b: function (l) { var m = [40, 200, 900][l], a = r(m / 4 | 0, m), b = r(m / 4 | 0, m); if (l === 2 && r(0, 1)) { var c = r(50, 400); return [a + ' + ' + b + ' − ' + c, a + b - c]; } if (r(0, 1)) return [a + ' + ' + b, a + b]; return [Math.max(a, b) + ' − ' + Math.min(a, b), Math.abs(a - b)]; } },
    kali: { nm: 'Perkalian', b: function (l) { var a = l ? r(11, l === 1 ? 29 : 99) : r(3, 12), b = l === 2 ? r(4, 25) : r(3, l ? 12 : 10); return [a + ' × ' + b, a * b]; } },
    bagi: { nm: 'Pembagian', b: function (l) { var b = r(3, [10, 15, 25][l]), h = r(3, [12, 40, 90][l]); return [b * h + ' ÷ ' + b, h]; } },
    persen: { nm: 'Persen', b: function (l) { var p = [[10, 20, 25, 50], [5, 15, 30, 40, 60, 75], [12.5, 35, 45, 62.5, 37.5, 87.5]][l], a = p[r(0, p.length - 1)], n = [20, 20, 40][l] * r(2, [20, 25, 30][l]); if (a % 25 === 0 || a === 12.5 || a % 12.5 === 0) n = 40 * r(2, 25); return [String(a).replace('.', ',') + '% dari ' + n, bagi(a * n, 100)]; } },
    pecahan: { nm: 'Pecahan', b: function (l) { var p = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [5, 8], [7, 8], [5, 12], [7, 12]].slice(0, [7, 10, 14][l]), x = p[r(0, p.length - 1)], n = x[1] * r(3, [15, 30, 60][l]); return [x[0] + '/' + x[1] + ' × ' + n, n / x[1] * x[0]]; } },
    pangkat: { nm: 'Kuadrat dan akar', b: function (l) { var a = r([4, 11, 16][l], [15, 25, 35][l]); return r(0, 1) ? [a + '²', a * a] : ['√' + a * a, a]; } },
    x: { nm: 'Cari nilai x', b: function (l) { var x = r(3, [12, 25, 40][l]), a = r(2, [6, 12, 18][l]), b = r(2, Math.min(a * x - 1, [20, 60, 120][l])); return r(0, 1) ? [a + 'x + ' + b + ' = ' + (a * x + b), x] : [a + 'x − ' + b + ' = ' + (a * x - b), x]; } }
  };
  SC.alatHitung = function () {
    var root = app(), H = SC.HITUNG, st = SC.store.get('hitung', { j: ['tambah', 'kali', 'bagi', 'persen'], l: 1, t: 60, best: {} }), g = null, jam = null;
    function kunciBest() { return st.j.slice().sort().join('+') + '|' + st.l + '|' + st.t; }
    function atur() {
      g = null; clearInterval(jam); fokus(false);
      root.innerHTML = '<section class="wrap alat sempit-isi"><form class="alat-isi" id="h-form"><fieldset class="fs-mat"><legend>Yang dilatih</legend><div class="mat-chips">' + Object.keys(H).map(function (k) { return '<label class="mchip"><input type="checkbox" name="h-j" value="' + k + '"' + (st.j.indexOf(k) >= 0 ? ' checked' : '') + '><span>' + H[k].nm + '</span></label>'; }).join('') + '</div></fieldset>' +
        '<div class="dua"><label for="h-l">Tingkat<select id="h-l">' + opsi([[0, 'Mudah'], [1, 'Sedang'], [2, 'Sulit']], st.l) + '</select></label><label for="h-t">Waktu<select id="h-t">' + opsi([[60, '1 menit'], [120, '2 menit'], [300, '5 menit']], st.t) + '</select></label></div><button class="btn btn-ink btn-big">Mulai</button><p class="muted" id="h-best"></p></form></section>';
      function rekor() { var b = st.best[kunciBest()]; $('#h-best').textContent = b ? 'Rekormu di pilihan ini: ' + b + ' jawaban benar.' : 'Rekormu akan dicatat untuk setiap pilihan latihan.'; }
      function baca() { st.j = $$('[name="h-j"]').filter(function (c) { return c.checked; }).map(function (c) { return c.value; }); st.l = +$('#h-l').value; st.t = +$('#h-t').value; rekor(); }
      $('#h-form').onchange = baca; rekor();
      $('#h-form').onsubmit = function (e) { e.preventDefault(); baca(); if (!st.j.length) { SC.toast('Pilih minimal satu jenis hitungan.'); return; } SC.store.set('hitung', st); main(); };
    }
    function soal() { var s, c = 0; do { var k = st.j[r(0, st.j.length - 1)]; s = H[k].b(st.l); s.k = k; } while (g.lihat[s[0]] && c++ < 20); g.lihat[s[0]] = 1; g.s = s; g.isi = ''; g.t0 = Date.now(); }
    function main() {
      g = { ok: 0, lewat: 0, log: [], lihat: {}, sampai: Date.now() + st.t * 1000 }; soal(); fokus(true);
      root.innerHTML = '<section class="wrap alat sempit-isi hc"><div class="hc-atas"><span>Benar <b id="hc-ok">0</b></span><span id="hc-t" role="timer"></span><button type="button" class="link-btn" id="hc-henti">Berhenti</button></div><p class="hc-soal" id="hc-s" aria-live="polite"></p><output class="hc-isi" id="hc-i" aria-live="polite"></output>' +
        '<div class="hc-pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" data-t="' + n + '">' + n + '</button>'; }).join('') + '<button type="button" data-t="hapus" aria-label="Hapus angka terakhir">⌫</button><button type="button" data-t="0">0</button><button type="button" data-t="lewat">Lewati</button></div></section>';
      $('.hc-pad').addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (b) { e.preventDefault(); tekan(b.getAttribute('data-t')); } });
      $('.hc-pad').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && e.detail === 0) tekan(b.getAttribute('data-t')); });
      $('#hc-henti').onclick = usai; gambar(); clearInterval(jam); jam = setInterval(detik, 200); detik();
    }
    function detik() { if (!g) return; var s = Math.max(0, Math.ceil((g.sampai - Date.now()) / 1000)); $('#hc-t').textContent = Math.floor(s / 60) + '.' + String(s % 60).padStart(2, '0'); if (s <= 0) usai(); }
    function gambar() { $('#hc-s').textContent = g.s[0]; $('#hc-i').textContent = g.isi || ' '; $('#hc-ok').textContent = g.ok; }
    function tekan(t) {
      if (!g) return;
      if (t === 'hapus') g.isi = g.isi.slice(0, -1);
      else if (t === 'lewat') { g.lewat++; g.log.push([g.s[0], g.s[1], 0, g.s.k]); soal(); }
      else if (g.isi.length < 7) g.isi += t;
      if (g.isi && +g.isi === g.s[1] && String(g.s[1]).length === g.isi.length) { g.ok++; g.log.push([g.s[0], g.s[1], Date.now() - g.t0, g.s.k]); soal(); }
      gambar();
    }
    function usai() {
      clearInterval(jam); if (!g) return; var x = g; g = null;
      var k = kunciBest(), lama = st.best[k] || 0, baru = x.ok > lama; if (baru) { st.best[k] = x.ok; SC.store.set('hitung', st); }
      var benar = x.log.filter(function (a) { return a[2]; }), rata = benar.length ? benar.reduce(function (a, b) { return a + b[2]; }, 0) / benar.length / 1000 : 0, lambat = benar.slice().sort(function (a, b) { return b[2] - a[2]; }).slice(0, 5), lewat = x.log.filter(function (a) { return !a[2]; });
      root.innerHTML = '<section class="wrap alat sempit-isi"><h2>' + (baru && lama ? 'Rekor baru!' : 'Waktu selesai') + '</h2><div class="ringkas-grid"><div class="stat"><b>' + x.ok + '</b><span>jawaban benar</span></div><div class="stat"><b>' + (rata ? rata.toFixed(1).replace('.', ',') : '–') + '</b><span>detik per soal</span></div><div class="stat"><b>' + (st.best[k] || 0) + '</b><span>rekormu</span></div></div>' +
        (lewat.length ? '<h3>Yang kamu lewati</h3><ul class="hc-daftar">' + lewat.slice(0, 12).map(function (a) { return '<li>' + esc(a[0]) + ' = <b>' + String(a[1]).replace('.', ',') + '</b></li>'; }).join('') + '</ul>' : '') + (lambat.length ? '<h3>Paling lama dikerjakan</h3><ul class="hc-daftar">' + lambat.map(function (a) { return '<li>' + esc(a[0]) + ' = <b>' + a[1] + '</b> <small class="muted">' + (a[2] / 1000).toFixed(1).replace('.', ',') + ' detik</small></li>'; }).join('') + '</ul>' : '') +
        '<div class="hasil-act"><button type="button" class="btn btn-ink" id="h-ulang">Ulangi</button><button type="button" class="btn btn-line" id="h-atur">Ganti pilihan</button><a class="btn btn-line" href="' + SC.BASE + 'latihan/?s=tiu&amp;m=berhitung">Latihan TIU berhitung</a></div></section>';
      $('#h-ulang').onclick = main; $('#h-atur').onclick = atur;
    }
    d.addEventListener('keydown', function (e) {
      if (!g || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) { e.preventDefault(); tekan(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); tekan('hapus'); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tekan('lewat'); }
    });
    atur();
  };

  /* ================= cetak soal ================= */
  SC.alatCetak = function () {
    var root = app(), LET = 'ABCDE'; root.innerHTML = '<p class="loading wrap">Memuat bank soal…</p>';
    SC.loadBank().then(function (bank) {
      var st = SC.store.get('cetak', { a: 'materi', p: 1, s: 'twk', m: '', n: 20, kunci: true, bahas: true, ljk: true, kol: 2, judul: '' }), paket = Object.keys(bank.paket).map(Number).sort(function (a, b) { return a - b; });
      root.innerHTML = '<section class="wrap alat"><form class="alat-isi lebar tak-cetak" autocomplete="off"><div class="form-grid"><label for="c-a">Isi lembar<select id="c-a">' + opsi([['materi', 'Satu materi'], ['subtes', 'Satu subtes, komposisi SKD'], ['paket', 'Paket tryout, 110 soal'], ['acak', 'Tryout acak, 110 soal']], st.a) + '</select></label>' +
        '<label for="c-p" data-u="paket">Paket<select id="c-p">' + opsi(paket.map(function (p) { return [p, 'Paket ' + p]; }), st.p) + '</select></label><label for="c-s" data-u="materi subtes">Subtes<select id="c-s">' + opsi(['twk', 'tiu', 'tkp'].map(function (s) { return [s, s.toUpperCase() + ', ' + SC.SUBTES[s]]; }), st.s) + '</select></label>' +
        '<label for="c-m" data-u="materi">Materi<select id="c-m"></select></label><label for="c-n" data-u="materi">Jumlah soal<select id="c-n">' + opsi([10, 20, 30, 40, 50].map(function (n) { return [n, n + ' soal']; }), st.n) + '</select></label><label for="c-kol">Susunan<select id="c-kol">' + opsi([[2, 'Dua kolom, hemat kertas'], [1, 'Satu kolom, huruf besar']], st.kol) + '</select></label>' +
        '<label for="c-judul">Judul lembar<input type="text" id="c-judul" maxlength="80" value="' + esc(st.judul) + '" placeholder="Otomatis"></label></div>' +
        '<div class="cek-baris"><label class="cek"><input type="checkbox" id="c-ljk"' + (st.ljk ? ' checked' : '') + '> Lembar jawaban</label><label class="cek"><input type="checkbox" id="c-kunci"' + (st.kunci ? ' checked' : '') + '> Kunci jawaban</label><label class="cek"><input type="checkbox" id="c-bahas"' + (st.bahas ? ' checked' : '') + '> Pembahasan</label></div>' +
        '<div class="data-act"><button class="btn btn-ink" id="c-susun">Susun soal baru</button><button type="button" class="btn btn-line" id="c-cetak">Cetak atau simpan PDF</button></div><p class="muted">Untuk PDF, pilih <b>Simpan sebagai PDF</b> pada jendela cetak.</p></form><div class="lembar" id="c-lembar"></div></section>';
      function isiMateri() { $('#c-m').innerHTML = '<option value="">Semua materi ' + $('#c-s').value.toUpperCase() + '</option>' + opsi(Object.keys(SC.MATERI[$('#c-s').value]).map(function (m) { return [m, SC.MATERI[$('#c-s').value][m]]; }), st.m); }
      function atur() { $$('[data-u]').forEach(function (x) { x.hidden = x.getAttribute('data-u').split(' ').indexOf($('#c-a').value) < 0; }); }
      function baca() { st = { a: $('#c-a').value, p: +$('#c-p').value, s: $('#c-s').value, m: $('#c-m').value, n: +$('#c-n').value, kol: +$('#c-kol').value, judul: $('#c-judul').value.trim(), ljk: $('#c-ljk').checked, kunci: $('#c-kunci').checked, bahas: $('#c-bahas').checked }; SC.store.set('cetak', st); }
      var items = [];
      function susun() {
        baca();
        items = st.a === 'paket' ? SC.susunSimulasi(bank, st.p, 0x5C0000 + st.p, null) : st.a === 'acak' ? SC.susunSimulasi(bank, null, SC.GEN.seed(), null) : st.a === 'subtes' ? SC.susunSubtes(bank, st.s) : SC.susunLatihan(bank, st.s, st.m ? [st.m] : acak(Object.keys(SC.MATERI[st.s])), st.n, 'campur');
        gambar();
      }
      function gambar() {
        var otomatis = st.a === 'paket' ? 'Tryout SKD Paket ' + st.p : st.a === 'acak' ? 'Tryout SKD' : 'Latihan ' + st.s.toUpperCase() + (st.a === 'materi' && st.m ? ': ' + SC.MATERI[st.s][st.m] : ''), judul = st.judul || otomatis, n = items.length;
        var S = items.map(function (x) { return SC.resolve(bank, x.ref); }), kunci = items.map(function (x, i) { return S[i] ? LET[x.perm.indexOf(x.s === 'tkp' ? S[i].sc.indexOf(5) : S[i].a)] : '–'; });
        var waktu = st.a === 'subtes' ? SC.menitSubtes(st.s) : n === 110 ? 100 : Math.max(5, Math.round(n * 100 / 110));
        var kepala = function (t) { return '<header class="lb-kepala"><h2>' + esc(t) + '</h2><p>' + n + ' soal, ' + waktu + ' menit</p></header>'; };
        var ident = '<div class="lb-ident"><span>Nama</span><i></i><span>Tanggal</span><i></i><span>Nilai</span><i></i></div>', seb = '';
        var html = '<section class="lb-soal' + (st.kol === 2 ? ' dua-kol' : ' satu-kol') + '">' + kepala(judul) + ident + '<ol class="lb-daftar">' + items.map(function (x, i) {
          var it = S[i], pal = n > 60 && x.s !== seb ? '<li class="lb-sub"><b>' + esc(SC.SUBTES[x.s]) + '</b></li>' : ''; seb = x.s;
          return pal + '<li class="lb-item" value="' + (i + 1) + '"><div class="lb-no">' + (i + 1) + '.</div><div>' + (it ? it.q + '<ol class="lb-opsi' + (it.fig ? ' fig-o' : '') + '">' + x.perm.map(function (o, k) { return '<li><b>' + LET[k] + '.</b> <span>' + it.o[o] + '</span></li>'; }).join('') + '</ol>' : 'Soal tidak tersedia.') + '</div></li>';
        }).join('') + '</ol></section>';
        if (st.ljk) html += '<section class="lb-ljk">' + kepala('Lembar jawaban: ' + judul) + ident + '<ol class="ljk">' + items.map(function (x, i) { return '<li><b>' + (i + 1) + '</b>' + LET.split('').map(function (l) { return '<i>' + l + '</i>'; }).join('') + '</li>'; }).join('') + '</ol></section>';
        if (st.kunci) html += '<section class="lb-kunci">' + kepala('Kunci: ' + judul) + '<ol class="kunci-kisi">' + kunci.map(function (k, i) { return '<li><b>' + (i + 1) + '</b> ' + k + '</li>'; }).join('') + '</ol>' + (items.some(function (x) { return x.s === 'tkp'; }) ? '<p>Kunci TKP adalah pilihan bernilai 5. Nilai pilihan lain ada di pembahasan.</p>' : '') + '</section>';
        if (st.bahas) html += '<section class="lb-bahas">' + kepala('Pembahasan: ' + judul) + '<ol class="lb-daftar">' + items.map(function (x, i) { var it = S[i]; return it ? '<li class="lb-item"><div class="lb-no">' + (i + 1) + '.</div><div><b>' + kunci[i] + '.</b> ' + (x.s === 'tkp' ? '<span class="lb-sc">Nilai: ' + x.perm.map(function (o, k) { return LET[k] + ' ' + it.sc[o]; }).join(', ') + '.</span> ' : '') + it.p + '</div></li>' : ''; }).join('') + '</ol></section>';
        $('#c-lembar').innerHTML = html + '<p class="lb-kaki">Disusun dengan SiapCPNS, urusanku.id/siapcpns</p>';
      }
      isiMateri(); atur(); susun();
      root.addEventListener('change', function (e) { if (e.target.id === 'c-s') { st.m = ''; isiMateri(); } if (['c-a', 'c-p', 'c-s', 'c-m', 'c-n'].indexOf(e.target.id) >= 0) { atur(); susun(); } else { baca(); gambar(); } });
      $('.alat-isi').addEventListener('submit', function (e) { e.preventDefault(); susun(); SC.toast('Soal baru sudah disusun.'); });
      $('#c-cetak').onclick = function () { w.print(); };
    }).catch(gagal);
  };

  /* ================= latihan wawancara ================= */
  SC.bacaWawancara = function (teks) {
    var out = [], g = '', c = null;
    String(teks).split(/\r?\n/).forEach(function (b) {
      b = b.trim(); if (!b || b.slice(0, 2) === '//') return;
      if (b[0] === '#') g = b.slice(1).trim(); else if (b[0] === '+') { c = { g: g, q: b.slice(1).trim(), n: '', j: '' }; out.push(c); } else if (b[0] === '>' && c) c.n = b.slice(1).trim(); else if (b[0] === '=' && c) c.j = b.slice(1).trim();
    });
    return out;
  };
  SC.alatWawancara = function () {
    var root = app(); root.innerHTML = '<p class="loading wrap">Memuat pertanyaan…</p>';
    fetch(SC.BASE + 'soal/wawancara.txt').then(function (x) { if (!x.ok) throw new Error('wawancara.txt ' + x.status); return x.text(); }).then(function (teks) {
      var S = SC.bacaWawancara(teks), G = [], st = SC.store.get('wawancara', { g: [], n: 5, siap: 15, jawab: 90, rekam: 'tidak' }), jam = null, arus = null, rek = null;
      S.forEach(function (x) { if (G.indexOf(x.g) < 0) G.push(x.g); });
      function matikan() { clearInterval(jam); if (rek && rek.state !== 'inactive') { try { rek.stop(); } catch (e) { /* abaikan */ } } rek = null; if (arus) { arus.getTracks().forEach(function (t) { t.stop(); }); arus = null; } }
      function atur(pesan) {
        matikan(); fokus(false);
        root.innerHTML = '<section class="wrap alat sempit-isi"><form class="alat-isi" id="w-form"><fieldset class="fs-mat"><legend>Topik pertanyaan</legend><div class="mat-chips">' + G.map(function (g) { return '<label class="mchip"><input type="checkbox" name="w-g" value="' + esc(g) + '"' + (!st.g.length || st.g.indexOf(g) >= 0 ? ' checked' : '') + '><span>' + esc(g) + ' <small>' + S.filter(function (x) { return x.g === g; }).length + '</small></span></label>'; }).join('') + '</div></fieldset>' +
          '<div class="dua"><label for="w-n">Jumlah pertanyaan<select id="w-n">' + opsi([3, 5, 8, 12].map(function (n) { return [n, n]; }), st.n) + '</select></label><label for="w-j">Waktu menjawab<select id="w-j">' + opsi([[60, '1 menit'], [90, '1,5 menit'], [120, '2 menit'], [180, '3 menit']], st.jawab) + '</select></label></div>' +
          '<div class="dua"><label for="w-s">Waktu berpikir<select id="w-s">' + opsi([[5, '5 detik'], [15, '15 detik'], [30, '30 detik']], st.siap) + '</select></label><label for="w-r">Rekam jawaban<select id="w-r">' + opsi([['tidak', 'Tanpa rekaman'], ['suara', 'Suara'], ['video', 'Suara dan kamera']], st.rekam) + '</select></label></div>' +
          '<p class="muted">Rekaman hanya ada di halaman ini dan hilang setelah halaman ditutup. Tidak ada yang diunggah.</p>' + (pesan ? '<p class="no">' + esc(pesan) + '</p>' : '') + '<button class="btn btn-ink btn-big">Mulai wawancara</button></form></section>';
        $('#w-form').onsubmit = function (e) {
          e.preventDefault(); var g = $$('[name="w-g"]').filter(function (c) { return c.checked; }).map(function (c) { return c.value; }); if (!g.length) { SC.toast('Pilih minimal satu topik.'); return; }
          st = { g: g.length === G.length ? [] : g, n: +$('#w-n').value, siap: +$('#w-s').value, jawab: +$('#w-j').value, rekam: $('#w-r').value }; SC.store.set('wawancara', st);
          var daftar = acak(S.filter(function (x) { return g.indexOf(x.g) >= 0; })).slice(0, st.n).map(function (x) { return { s: x, url: '', cek: {} }; });
          if (st.rekam === 'tidak') return tanya(daftar, 0);
          if (!navigator.mediaDevices || !w.MediaRecorder) return atur('Peramban ini belum mendukung perekaman. Pilih “Tanpa rekaman”.');
          navigator.mediaDevices.getUserMedia({ audio: true, video: st.rekam === 'video' ? { width: { ideal: 640 }, facingMode: 'user' } : false }).then(function (m) { arus = m; tanya(daftar, 0); }, function () { atur('Izin mikrofon atau kamera belum diberikan. Izinkan di peramban, atau pilih “Tanpa rekaman”.'); });
        };
      }
      function tanya(D, i) {
        var x = D[i], sisa = st.siap, fase = 'siap', bagian = [];
        root.innerHTML = '<section class="wrap alat sempit-isi ww"><p class="kartu-atas"><button type="button" class="link-btn" id="w-batal">Hentikan</button><span>' + esc(x.s.g) + '</span><span>' + (i + 1) + '/' + D.length + '</span></p><h2 class="ww-q">' + esc(x.s.q) + '</h2><p class="ww-t"><span id="w-fase">Susun jawabanmu</span> <b id="w-jam" role="timer"></b></p>' + (st.rekam === 'video' ? '<video id="w-kaca" muted playsinline autoplay></video>' : '') + '<button type="button" class="btn btn-ink btn-big" id="w-maju">Jawab sekarang</button></section>';
        if (st.rekam === 'video') $('#w-kaca').srcObject = arus;
        function tulis() { $('#w-jam').textContent = Math.floor(sisa / 60) + '.' + String(sisa % 60).padStart(2, '0'); }
        function jawab() {
          fase = 'jawab'; sisa = st.jawab; $('#w-fase').textContent = st.rekam === 'tidak' ? 'Jawab dengan suara lantang' : 'Merekam jawaban'; $('.ww').classList.add('jawab'); $('#w-maju').textContent = i + 1 < D.length ? 'Selesai, pertanyaan berikutnya' : 'Selesai'; tulis();
          if (arus) { rek = new w.MediaRecorder(arus); rek.ondataavailable = function (e) { if (e.data && e.data.size) bagian.push(e.data); }; rek.onstop = function () { if (bagian.length) { x.url = URL.createObjectURL(new Blob(bagian, { type: bagian[0].type || (st.rekam === 'video' ? 'video/webm' : 'audio/webm') })); var t = $('[data-putar="' + i + '"]'); if (t) pasangPutar(t, x); } }; rek.start(); }
        }
        function lanjut() { clearInterval(jam); if (rek && rek.state !== 'inactive') rek.stop(); if (i + 1 < D.length) tanya(D, i + 1); else usai(D); }
        $('#w-maju').onclick = function () { if (fase === 'siap') jawab(); else lanjut(); };
        $('#w-batal').onclick = function () { atur(); };
        clearInterval(jam); jam = setInterval(function () { sisa--; if (sisa <= 0) { if (fase === 'siap') jawab(); else lanjut(); return; } tulis(); }, 1000); tulis(); fokus(true);
      }
      function pasangPutar(t, x) { t.innerHTML = st.rekam === 'video' ? '<video controls playsinline src="' + x.url + '"></video>' : '<audio controls src="' + x.url + '"></audio>'; }
      var CEK = ['Menjawab langsung pertanyaannya', 'Menyebut contoh nyata', 'Menyebut hasil atau pelajaran', 'Bicara jelas dan tidak terburu-buru'];
      function usai(D) {
        root.innerHTML = '<section class="wrap alat"><h2>Nilai jawabanmu</h2><p>Dengarkan lagi atau ingat jawabanmu, lalu centang yang sudah terpenuhi.</p><ol class="ww-hasil">' + D.map(function (x, i) {
          return '<li><h3>' + esc(x.s.q) + '</h3>' + (st.rekam !== 'tidak' ? '<div data-putar="' + i + '"><p class="muted">Menyiapkan rekaman…</p></div>' : '') + '<div class="ww-cek">' + CEK.map(function (c) { return '<label class="cek"><input type="checkbox"> ' + c + '</label>'; }).join('') + '</div><details><summary>Yang dinilai dan kerangka jawaban</summary><p><b>Yang dinilai:</b> ' + esc(x.s.n) + '</p><p><b>Kerangka jawaban:</b> ' + esc(x.s.j) + '</p></details></li>';
        }).join('') + '</ol><p><b id="w-skor"></b></p><div class="hasil-act"><button type="button" class="btn btn-ink" id="w-lagi">Wawancara lagi</button></div></section>';
        D.forEach(function (x, i) { var t = $('[data-putar="' + i + '"]'); if (t && x.url) pasangPutar(t, x); });
        var hit = function () { var c = $$('.ww-cek input'); $('#w-skor').textContent = c.filter(function (y) { return y.checked; }).length + ' dari ' + c.length + ' ukuran terpenuhi.'; };
        $('.ww-hasil').addEventListener('change', hit); hit(); $('#w-lagi').onclick = function () { D.forEach(function (x) { if (x.url) URL.revokeObjectURL(x.url); }); atur(); }; w.scrollTo(0, 0);
        setTimeout(function () { if (arus) { arus.getTracks().forEach(function (t) { t.stop(); }); arus = null; } }, 600);
      }
      w.addEventListener('pagehide', matikan); atur();
    }).catch(gagal);
  };

  /* ================= ceklis (isi daftarnya ada di halaman) ================= */
  SC.alatCeklis = function (nama) {
    var KS = 'ceklis.' + nama, st = SC.store.get(KS, {}), box = $$('.ceklis li');
    box.forEach(function (li, i) { var t = li.innerHTML, id = SC.hash(li.textContent); li.innerHTML = '<label><input type="checkbox" data-c="' + id + '"' + (st[id] ? ' checked' : '') + '><span>' + t + '</span></label>'; });
    function maju() { var c = $$('[data-c]'), n = c.filter(function (x) { return x.checked; }).length; $('#ck-maju').textContent = n + ' dari ' + c.length + ' siap'; $('.kemajuan .mini span').style.width = (n / c.length * 100).toFixed(1) + '%'; }
    d.addEventListener('change', function (e) { var id = e.target.getAttribute && e.target.getAttribute('data-c'); if (!id) return; if (e.target.checked) st[id] = 1; else delete st[id]; SC.store.set(KS, st); maju(); });
    var b = $('#ck-ulang'); if (b) b.onclick = function () { st = {}; SC.store.set(KS, st); $$('[data-c]').forEach(function (x) { x.checked = false; }); maju(); };
    maju();
  };
})(window, document);

/* SiapCPNS — utilitas bersama: aturan SKD, penyimpanan lokal, pemuat bank soal, tema. */
(function (w, d) {
  'use strict';
  var SC = w.SC = w.SC || {};
  var meta = d.querySelector('meta[name="sc-base"]');
  SC.BASE = meta ? meta.content : './';

  SC.LINK = {
    saweria: 'https://saweria.co/raditsalju',
    alatku: 'https://urusanku.id/alatku/',
    kompresPdf: 'https://urusanku.id/alatku/kompres-pdf.html',
    pasFoto: 'https://urusanku.id/alatku/ubah-ukuran-gambar.html',
    kompresGambar: 'https://urusanku.id/alatku/kompres-gambar.html',
    jpgKePdf: 'https://urusanku.id/alatku/jpg-ke-pdf.html',
    gabungPdf: 'https://urusanku.id/alatku/gabung-pdf.html',
    tandaTangan: 'https://urusanku.id/alatku/tanda-tangan.html'
  };

  /* Aturan SKD CPNS TA 2026 — KepmenPANRB No. 674 Tahun 2026 (ditetapkan 20 November 2026) */
  SC.RULES = {
    ref: 'KepmenPANRB No. 674 Tahun 2026',
    durasi: 100,
    durasiTunanetra: 130,
    jumlah: { twk: 30, tiu: 35, tkp: 45 },
    maks: { twk: 150, tiu: 175, tkp: 225, total: 550 },
    kategori: {
      umum: { label: 'Kebutuhan umum', twk: 65, tiu: 80, tkp: 166 },
      cumlaude: { label: 'Cum laude dan diaspora', total: 311, tiu: 85 },
      khusus: { label: 'Penyandang disabilitas dan putra/putri Papua', total: 286, tiu: 60 },
      kedinasan: { label: 'Sekolah kedinasan', twk: 65, tiu: 80, tkp: 156, ref: 'KepmenPANRB No. 406 Tahun 2026' }
    }
  };
  SC.SUBTES = { twk: 'Tes Wawasan Kebangsaan', tiu: 'Tes Intelegensia Umum', tkp: 'Tes Karakteristik Pribadi', skb: 'Seleksi Kompetensi Bidang' };
  SC.MATERI = {
    twk: { pancasila: 'Pancasila', uud: 'UUD 1945', nkri: 'NKRI', bhinneka: 'Bhinneka Tunggal Ika', nasionalisme: 'Nasionalisme', integritas: 'Integritas', belanegara: 'Bela negara', bahasa: 'Bahasa Indonesia' },
    tiu: { silogisme: 'Silogisme', induktif: 'Penalaran induktif', analitis: 'Analitis', berhitung: 'Berhitung', deret: 'Deret angka', perbandingan: 'Perbandingan kuantitatif', cerita: 'Soal cerita', serial: 'Serial gambar', analogi: 'Analogi gambar', matriks: 'Penalaran matriks' },
    skb: { asn: 'Pengetahuan umum ASN', polhut: 'Polisi Kehutanan', manggala: 'Manggala Agni', statistisi: 'Statistisi', prakom: 'Pranata Komputer', auditor: 'Auditor', pemasyarakatan: 'Pengaman Pemasyarakatan', dosen: 'Dosen', dokter: 'Dokter', penyuluh: 'Penyuluh Kehutanan', guru: 'Guru' },
    tkp: { pelayanan: 'Pelayanan publik', jejaring: 'Jejaring kerja', sosbud: 'Sosial budaya', tik: 'Adaptasi TIK', profesionalisme: 'Profesionalisme', antiradikalisme: 'Anti radikalisme' }
  };
  /* Latihan SKB: kunci bank soal, alamat halaman, dan bagian soal pengetahuan umum ASN yang dicampurkan. */
  SC.SKB = {
    polhut: { slug: 'polisi-kehutanan', umum: 8 }, statistisi: { slug: 'statistisi', umum: 6 }, manggala: { slug: 'manggala-agni', umum: 6 }, dosen: { slug: 'dosen', umum: 5 }, dokter: { slug: 'dokter', umum: 5 },
    pemasyarakatan: { slug: 'pengaman-pemasyarakatan', umum: 6 }, auditor: { slug: 'auditor', umum: 6 }, guru: { slug: 'guru', umum: 5 }, penyuluh: { slug: 'penyuluh-kehutanan', umum: 6 }, prakom: { slug: 'pranata-komputer', umum: 6 }, asn: { slug: 'pengetahuan-umum-asn', umum: 0 }
  };
  /* Nama materi untuk tabel hasil: soal SKB memakai topik, soal SKD memakai materi. */
  SC.namaMateri = function (s, m, tp) { return tp || (SC.MATERI[s] && SC.MATERI[s][m]) || ''; };
  SC.KELOMPOK_TIU = { verbal: ['silogisme', 'induktif', 'analitis'], numerik: ['berhitung', 'deret', 'perbandingan', 'cerita'], figural: ['serial', 'analogi', 'matriks'] };
  SC.GEN_MATERI = ['berhitung', 'deret', 'perbandingan', 'cerita', 'serial', 'analogi', 'matriks'];
  /* Komposisi satu paket tryout (30 + 35 + 45 = 110 soal) */
  SC.BLUEPRINT = {
    twk: { pancasila: 4, uud: 4, nkri: 3, bhinneka: 3, nasionalisme: 4, integritas: 4, belanegara: 4, bahasa: 4 },
    tiu: { silogisme: 4, induktif: 3, analitis: 3, berhitung: 4, deret: 4, perbandingan: 3, cerita: 4, serial: 4, analogi: 3, matriks: 3 },
    tkp: { pelayanan: 8, jejaring: 7, sosbud: 7, tik: 7, profesionalisme: 8, antiradikalisme: 8 }
  };

  /* ---------- penyimpanan lokal ---------- */
  SC.store = {
    get: function (k, def) { try { var v = localStorage.getItem('sc.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set: function (k, v) { try { localStorage.setItem('sc.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem('sc.' + k); } catch (e) { /* abaikan */ } }
  };

  /* ---------- format ---------- */
  var nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 4 });
  SC.num = function (n) { return nf.format(n).replace('-', '−'); };
  SC.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  SC.tanggal = function (t, jam) {
    var x = new Date(t); var s = x.getDate() + ' ' + BULAN[x.getMonth()] + ' ' + x.getFullYear();
    if (jam) s += ', ' + String(x.getHours()).padStart(2, '0') + '.' + String(x.getMinutes()).padStart(2, '0');
    return s;
  };
  SC.durasi = function (ms) {
    var s = Math.max(0, Math.round(ms / 1000)); var h = Math.floor(s / 3600); var m = Math.floor(s % 3600 / 60); var x = s % 60;
    return (h ? h + ' jam ' : '') + m + ' menit' + (h ? '' : ' ' + x + ' detik');
  };
  SC.jam = function (ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(function (v) { return String(v).padStart(2, '0'); }).join(':');
  };

  /* ---------- markdown mini untuk teks soal ---------- */
  SC.md = function (text) {
    var t = SC.esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/__(.+?)__/g, '<u>$1</u>');
    return t.split(/\n{2,}/).map(function (p) { return '<p>' + p.replace(/\n/g, '<br>') + '</p>'; }).join('');
  };
  SC.mdInline = function (text) {
    return SC.esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/__(.+?)__/g, '<u>$1</u>').replace(/\n/g, '<br>');
  };

  /* ---------- hash stabil untuk ID soal ---------- */
  SC.hash = function (s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36);
  };

  /* ---------- parser bank soal (format teks, lihat soal/README.md) ---------- */
  SC.parseSoal = function (text, file) {
    var items = [], warn = [], paket = null, cur = null;
    var lines = String(text).replace(/\r/g, '').split('\n');
    function flush() {
      if (!cur) return;
      var res = finalize(cur);
      if (res.err) warn.push(file + ' baris ' + cur.line + ': ' + res.err); else items.push(res);
      cur = null;
    }
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i], line = raw.trim();
      if (/^@paket\b/i.test(line)) { flush(); paket = parseInt(line.replace(/\D+/g, ''), 10) || null; continue; }
      if (line.indexOf('##') === 0) {
        flush();
        var parts = line.slice(2).split('|').map(function (s) { return s.trim(); });
        var sm = parts[0].toLowerCase().split('.');
        cur = { s: sm[0], m: sm[1], flags: parts.slice(1).map(function (x) { return x.toLowerCase(); }), tp: parts.slice(1).filter(function (x) { return x.toLowerCase() !== 'tetap'; })[0] || '', q: [], o: [], p: [], line: i + 1, paket: paket };
        continue;
      }
      if (line.charAt(0) === '#') continue;
      if (!cur) continue;
      if (/^[-*] /.test(line)) { cur.o.push({ t: line.slice(2).trim(), star: line.charAt(0) === '*' }); continue; }
      if (line.charAt(0) === '>') { cur.p.push(line.slice(1).trim()); continue; }
      if (!cur.o.length) cur.q.push(raw.replace(/\s+$/, ''));
    }
    flush();
    return { items: items, warn: warn };
  };
  function finalize(c) {
    var M = SC.MATERI[c.s];
    if (!M || !M[c.m]) return { err: 'materi tidak dikenal "' + c.s + '.' + c.m + '"' };
    if (c.o.length !== 5) return { err: 'jumlah opsi harus 5 (tertulis ' + c.o.length + ')' };
    var stem = c.q.join('\n').replace(/^\n+|\n+$/g, '');
    if (!stem.trim()) return { err: 'teks soal kosong' };
    var it = { s: c.s, m: c.m, q: SC.md(stem), o: [], p: SC.md(c.p.join('\n')), tp: c.tp, pk: c.paket, fix: c.flags.indexOf('tetap') >= 0, raw: stem };
    if (c.s === 'tkp') {
      var sc = [];
      for (var i = 0; i < 5; i++) {
        var mm = c.o[i].t.match(/\[([1-5])\]\s*$/);
        if (!mm) return { err: 'opsi TKP ke-' + (i + 1) + ' belum diberi skor [1-5]' };
        sc.push(+mm[1]);
        it.o.push(SC.mdInline(c.o[i].t.replace(/\[([1-5])\]\s*$/, '').trim()));
      }
      if (sc.slice().sort().join('') !== '12345') return { err: 'skor TKP harus memakai 1, 2, 3, 4, 5 masing-masing sekali' };
      it.sc = sc;
    } else {
      var kunci = c.o.filter(function (o) { return o.star; }).length;
      if (kunci !== 1) return { err: 'kunci jawaban (*) harus tepat satu, tertulis ' + kunci };
      for (var j = 0; j < 5; j++) { if (c.o[j].star) it.a = j; it.o.push(SC.mdInline(c.o[j].t)); }
    }
    it.id = c.s + '-' + SC.hash(c.s + '|' + c.m + '|' + stem);
    return it;
  }

  /* Bank soal SKD dibaca dari satu berkas gabungan (dibuat _src/build.py dari soal/p*.txt). */
  function ambilTeks(u) { return fetch(SC.BASE + u).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); }); }
  SC.susunBank = function (teks, nama) {
    var p = SC.parseSoal(teks, nama), bank = { items: [], byId: {}, paket: {}, warn: p.warn.slice() };
    p.items.forEach(function (it) {
      if (bank.byId[it.id]) { bank.warn.push('soal ganda dilewati: ' + it.raw.slice(0, 60)); return; }
      bank.byId[it.id] = it; bank.items.push(it);
      if (it.pk) { var P = bank.paket[it.pk] = bank.paket[it.pk] || {}; (P[it.s] = P[it.s] || []).push(it); }
    });
    if (bank.warn.length && w.console) console.warn('[SiapCPNS] catatan bank soal:', bank.warn);
    return bank;
  };
  var bankPromise = null, faktaPromise = null, skbPromise = {};
  SC.muatFakta = function () {
    if (!SC.FAKTA) return Promise.resolve(null);
    if (!faktaPromise) faktaPromise = ambilTeks('soal/fakta.txt').then(function (t) { SC.FAKTA.muat(t); return SC.FAKTA; }).catch(function (e) { faktaPromise = null; throw e; });
    return faktaPromise;
  };
  SC.loadBank = function () {
    if (!bankPromise) bankPromise = Promise.all([ambilTeks('soal/bank.txt'), SC.muatFakta()])
      .then(function (r) { return SC.susunBank(r[0], 'bank.txt'); })
      .catch(function (e) { bankPromise = null; throw e; });
    return bankPromise;
  };
  /* Bank SKB per jabatan dimuat hanya bila dibuka. */
  SC.muatSkb = function (j) {
    if (!skbPromise[j]) skbPromise[j] = ambilTeks('soal/skb-' + j + '.txt').then(function (t) { return SC.susunBank(t, 'skb-' + j + '.txt'); }).catch(function (e) { delete skbPromise[j]; throw e; });
    return skbPromise[j];
  };
  SC.resolve = function (bank, ref) {
    if (!ref) return null;
    if (ref.indexOf('f1:') === 0) return SC.FAKTA ? SC.FAKTA.dariRef(ref) : null;
    if (ref.indexOf(':') > 0) return SC.GEN ? SC.GEN.fromRef(ref) : null;
    return bank.byId[ref] || null;
  };

  /* ---------- riwayat ---------- */
  SC.history = {
    all: function () { return SC.store.get('history', []); },
    get: function (id) { return this.all().filter(function (a) { return a.id === id; })[0] || null; },
    add: function (a) { var h = this.all(); h.unshift(a); if (h.length > 40) h.length = 40; SC.store.set('history', h); },
    remove: function (id) { SC.store.set('history', this.all().filter(function (a) { return a.id !== id; })); }
  };

  /* ---------- tema & tampilan ---------- */
  SC.applyTheme = function (t) {
    if (t === 'light' || t === 'dark') d.documentElement.setAttribute('data-theme', t); else d.documentElement.removeAttribute('data-theme');
  };
  SC.toast = function (msg) {
    var el = d.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    d.body.appendChild(el); setTimeout(function () { el.classList.add('show'); }, 10);
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 300); }, 3200);
  };
  SC.hariMenuju = function (iso) {
    var target = new Date(iso + 'T00:00:00+07:00').getTime();
    return Math.ceil((target - Date.now()) / 86400000);
  };
  SC.kapan = function (mulai, selesai) {
    var n = SC.hariMenuju(mulai);
    if (n > 1) return n + ' hari lagi';
    if (n === 1) return 'besok';
    if (n > -1) return selesai && selesai !== mulai ? 'mulai hari ini' : 'hari ini';
    return selesai && SC.hariMenuju(selesai) > -1 ? 'sedang berlangsung' : 'sudah lewat';
  };
  // Tahap CPNS 2026 menurut Surat Kepala BKN 7758/2026, dengan pendaftaran yang diperpanjang lewat Surat 9002/2026.
  // SKD tidak ditulis di sini karena sudah punya hitung mundur sendiri di beranda.
  SC.TAHAP = [
    ['2026-12-27', '2026-12-27', 'Pendaftaran CPNS 2026 ditutup', '27 Des 2026'],
    ['2027-01-05', '2027-01-08', 'Hasil seleksi administrasi', '5–8 Jan 2027'],
    ['2027-01-09', '2027-01-11', 'Masa sanggah administrasi', '9–11 Jan 2027'],
    ['2027-01-14', '2027-01-16', 'Pengumuman pascasanggah', '14–16 Jan 2027'],
    ['2027-01-27', '2027-02-01', 'Jadwal dan lokasi SKD diumumkan', '27 Jan–1 Feb 2027'],
    ['2027-03-01', '2027-03-07', 'Hasil SKD diumumkan', '1–7 Mar 2027'],
    ['2027-03-18', '2027-03-20', 'Pemilihan lokasi SKB', '18–20 Mar 2027'],
    ['2027-03-24', '2027-03-29', 'Jadwal dan lokasi SKB diumumkan', '24–29 Mar 2027'],
    ['2027-03-30', '2027-04-06', 'SKB dengan CAT', '30 Mar–6 Apr 2027'],
    ['2027-04-15', '2027-04-20', 'Hasil akhir seleksi', '15–20 Apr 2027'],
    ['2027-04-21', '2027-04-23', 'Masa sanggah hasil akhir', '21–23 Apr 2027'],
    ['2027-05-03', '2027-05-17', 'Pengisian DRH', '3–17 Mei 2027']
  ];

  function init() {
    var tb = d.getElementById('btn-tema');
    Array.prototype.forEach.call(d.querySelectorAll('[data-cetak]'), function (b) { b.addEventListener('click', function () { w.print(); }); });
    if (tb) tb.addEventListener('click', function () {
      var cur = d.documentElement.getAttribute('data-theme');
      var dark = cur ? cur === 'dark' : w.matchMedia('(prefers-color-scheme: dark)').matches;
      var next = dark ? 'light' : 'dark'; SC.store.set('theme', next); SC.applyTheme(next);
    });
    Array.prototype.forEach.call(d.querySelectorAll('[data-countdown]'), function (el) {
      el.textContent = SC.kapan(el.getAttribute('data-countdown'), el.getAttribute('data-sampai'));
    });
    var tahap = SC.TAHAP.filter(function (t) { return SC.hariMenuju(t[1]) > -1; })[0];
    Array.prototype.forEach.call(d.querySelectorAll('[data-tahap]'), function (el) {
      if (!tahap) { (el.closest('[data-tahap-baris]') || el).hidden = true; return; }
      [tahap[2], tahap[3], SC.kapan(tahap[0], tahap[1])].forEach(function (t, i) { if (el.children[i]) el.children[i].textContent = t; });
    });
    var last = SC.history.all()[0];
    Array.prototype.forEach.call(d.querySelectorAll('[data-papan-terakhir]'), function (el) {
      if (last && last.mode === 'simulasi' && SC.renderPapan) el.innerHTML = SC.renderPapan(last.skor, last.kategori, true) + '<p class="papan-cap">Simulasi terakhir: ' + SC.esc(last.title) + ', ' + SC.tanggal(last.date) + '</p>';
    });
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      w.addEventListener('load', function () { navigator.serviceWorker.register(SC.BASE + 'sw.js').catch(function () { /* abaikan */ }); });
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();

  /* ---------- papan nilai (dipakai beranda, hasil, riwayat) ---------- */
  SC.renderPapan = function (skor, kategori, ringkas) {
    var R = SC.RULES, K = R.kategori[kategori || 'umum'] || R.kategori.umum;
    var rows = ['twk', 'tiu', 'tkp'].map(function (s) {
      var v = skor[s] || 0, max = R.maks[s], pg = K[s];
      var ok = pg != null ? v >= pg : null;
      var mark = pg != null ? '<span class="pg" style="left:' + (pg / max * 100).toFixed(2) + '%"><span>' + pg + '</span></span>' : '';
      return '<div class="papan-row ' + (ok === null ? '' : ok ? 'ok' : 'no') + '">' +
        '<span class="papan-lbl">' + s.toUpperCase() + '</span>' +
        '<span class="papan-track" role="img" aria-label="' + s.toUpperCase() + ' ' + v + ' dari ' + max + (pg != null ? ', ambang batas ' + pg : '') + '"><span class="papan-fill" style="--w:' + (v / max * 100).toFixed(2) + '%"></span>' + mark + '</span>' +
        '<span class="papan-val"><b>' + v + '</b>/' + max + '</span></div>';
    }).join('');
    var ev = SC.evaluasi(skor, kategori);
    return '<div class="papan' + (ringkas ? ' ringkas' : '') + '">' + rows +
      '<div class="papan-total"><span>Total</span><b>' + skor.total + '</b><span>/550</span>' +
      '<span class="status ' + (ev.lulus ? 'ok' : 'no') + '">' + (ev.lulus ? 'Memenuhi ambang batas' : 'Belum memenuhi ambang batas') + '</span></div></div>';
  };
  SC.evaluasi = function (skor, kategori) {
    var K = SC.RULES.kategori[kategori || 'umum'] || SC.RULES.kategori.umum;
    var kurang = [];
    if (K.total != null) {
      if (skor.total < K.total) kurang.push('total kurang ' + (K.total - skor.total) + ' poin');
      if (skor.tiu < K.tiu) kurang.push('TIU kurang ' + (K.tiu - skor.tiu) + ' poin');
    } else {
      ['twk', 'tiu', 'tkp'].forEach(function (s) { if (skor[s] < K[s]) kurang.push(s.toUpperCase() + ' kurang ' + (K[s] - skor[s]) + ' poin'); });
    }
    return { lulus: kurang.length === 0, kurang: kurang };
  };
})(window, document);

// Statistik kunjungan anonim (GoatCounter, tanpa cookie, tanpa isian). Kodenya: /alatku/assets/stat.js
;(function () { try { if (location.hostname === 'urusanku.id' && !window.__rStatMuat) { window.__rStatMuat = 1; var s = document.createElement('script'); s.src = '/alatku/assets/stat.js?v=1'; s.async = true; (document.head || document.documentElement).appendChild(s); } } catch (e) { /* abaikan */ } })();

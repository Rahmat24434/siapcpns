/* SiapCPNS — soal hafalan otomatis dan kartu hafalan dari tabel fakta (soal/fakta.txt).
   Rujukan soal menyimpan sidik tiap baris, jadi pembahasan lama tetap cocok walaupun tabel bertambah. */
(function (w) {
  'use strict';
  var SC = w.SC = w.SC || {};
  var G = {}, URUT = [], perSidik = {};
  var VERSI = 'f1';
  function esc(s) { return SC.esc(s); }
  function P(t) { return '<p>' + t + '</p>'; }
  function besar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function kecil(s) { return /^(NKRI|MPR|DPR|DPD|BPK|APBN|RUU|HAM|UUD|UU|KPK|Presiden|Mahkamah|Komisi|Tuhan|Allah|Garuda|Indonesia|Pancasila|Anggota BPK)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); }
  var SILA = ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'];
  var NILAI_BN = ['cinta tanah air', 'sadar berbangsa dan bernegara', 'setia pada Pancasila sebagai ideologi negara', 'rela berkorban untuk bangsa dan negara', 'kemampuan awal bela negara'];

  /* Setiap bentuk soal: q = pertanyaan, a = jawaban (dipakai juga untuk pengecoh dari baris lain), p = pembahasan.
     beda = kolom yang tidak boleh sama dengan baris benar; dekat = pengecoh diambil dari baris berdekatan (tanggal, tahun). */
  var BENTUK = {
    pasal: [
      { q: function (r) { return P('“' + esc(r[1]) + '.”') + P('Ketentuan tersebut terdapat dalam UUD 1945 Pasal ….'); }, a: 0, dekat: 14, p: function (r) { return 'Pasal ' + r[0] + ' UUD 1945: ' + r[1] + '.'; } },
      { q: function (r) { return P('UUD 1945 Pasal ' + esc(r[0]) + ' memuat ketentuan bahwa ….'); }, a: 1, kecil: 1, dekat: 22, p: function (r) { return 'Pasal ' + r[0] + ' UUD 1945: ' + r[1] + '.'; } }],
    bab: [
      { q: function (r) { return P('Bab dalam UUD 1945 yang berjudul “' + esc(r[1]) + '” adalah Bab ….'); }, a: 0, dekat: 9, p: function (r) { return 'Bab ' + r[0] + ' UUD 1945 berjudul ' + r[1] + '.'; } },
      { q: function (r) { return P('Bab ' + esc(r[0]) + ' UUD 1945 mengatur tentang ….'); }, a: 1, p: function (r) { return 'Bab ' + r[0] + ' UUD 1945 berjudul ' + r[1] + '.'; } }],
    lembaga: [
      { q: function (r) { return P('Lembaga yang berwenang ' + esc(r[1]) + ' adalah ….'); }, a: 0, p: function (r) { return r[0] + ' berwenang ' + r[1] + '.'; } },
      { q: function (r) { return P('Salah satu wewenang atau tugas ' + esc(r[0]) + ' adalah ….'); }, a: 1, beda: 0, p: function (r) { return r[0] + ' berwenang ' + r[1] + '.'; } }],
    alinea: [
      { q: function (r) { return P('Pernyataan tentang ' + esc(r[1]) + ' terkandung dalam Pembukaan UUD 1945 alinea ….'); }, a: 0, pasti: ['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'], p: function (r) { return 'Pembukaan UUD 1945 terdiri atas empat alinea. Alinea ' + r[0] + ' memuat ' + r[1] + '.'; } }],
    amendemen: [
      { q: function (r) { return P(besar(esc(r[1])) + ' ditetapkan pada tanggal ….'); }, a: 0, lain: ['5 Juli 1959', '17 Agustus 1950', '1 Oktober 2001', '21 Mei 1998'], p: function (r) { return besar(r[1]) + ' ditetapkan pada ' + r[0] + '. Keempat perubahan berlangsung berturut-turut dari 1999 sampai 2002.'; } }],
    uu: [
      { q: function (r) { return P('Undang-undang yang mengatur tentang ' + esc(r[1]) + ' adalah ….'); }, a: 0, p: function (r) { return r[0] + ' mengatur tentang ' + r[1] + '.'; } },
      { q: function (r) { return P(esc(r[0]) + ' mengatur tentang ….'); }, a: 1, p: function (r) { return r[0] + ' mengatur tentang ' + r[1] + '.'; } }],
    sila: [
      { q: function (r) { return /^lambang /.test(r[1]) ? P('Pada perisai Garuda Pancasila, ' + esc(r[1]) + ' mewakili sila ….') : P('Sikap “' + esc(r[1]) + '” merupakan pengamalan Pancasila sila ….'); }, a: 0, pasti: SILA, p: function (r) { return (/^lambang /.test(r[1]) ? besar(r[1]) + ' mewakili' : 'Sikap itu termasuk pengamalan') + ' sila ' + r[0] + ', ' + ['Ketuhanan Yang Maha Esa', 'Kemanusiaan yang adil dan beradab', 'Persatuan Indonesia', 'Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan', 'Keadilan sosial bagi seluruh rakyat Indonesia'][SILA.indexOf(r[0])] + '.'; } },
      { q: function (r) { return P('Sikap yang merupakan pengamalan sila ' + esc(r[0]) + ' Pancasila adalah ….'); }, a: 1, beda: 0, saring: function (r) { return !/^lambang /.test(r[1]); }, p: function (r) { return besar(r[1]) + ' adalah pengamalan sila ' + r[0] + '. Pilihan lain termasuk pengamalan sila yang berbeda.'; } }],
    rumusan: [
      { q: function (r) { return P('Peristiwa “' + esc(r[1]) + '” berlangsung pada tanggal ….'); }, a: 0, p: function (r) { return 'Pada ' + r[0] + ', ' + r[1] + '.'; } },
      { q: function (r) { return P('Peristiwa penting pada tanggal ' + esc(r[0]) + ' adalah ….'); }, a: 1, p: function (r) { return 'Pada ' + r[0] + ', ' + r[1] + '.'; } }],
    tanggal: [
      { q: function (r) { return P('Peristiwa “' + esc(r[1]) + '” terjadi pada tanggal ….'); }, a: 0, dekat: 9, p: function (r) { return r[0] + ': ' + r[1] + '.'; } },
      { q: function (r) { return P('Peristiwa bersejarah yang terjadi pada ' + esc(r[0]) + ' adalah ….'); }, a: 1, dekat: 12, p: function (r) { return r[0] + ': ' + r[1] + '.'; } }],
    tokoh: [
      { q: function (r) { return P('Tokoh yang dikenal sebagai ' + esc(r[1]) + ' adalah ….'); }, a: 0, p: function (r) { return r[0] + ' dikenal sebagai ' + r[1] + '.'; } },
      { q: function (r) { return P('Dalam sejarah Indonesia, ' + esc(r[0]) + ' dikenal sebagai ….'); }, a: 1, beda: 0, p: function (r) { return r[0] + ' dikenal sebagai ' + r[1] + '.'; } }],
    pahlawan: [
      { q: function (r) { return P('Tokoh yang berjuang dalam ' + esc(r[1]) + ' adalah ….'); }, a: 0, p: function (r) { return r[0] + ' dikenang karena ' + r[1] + '.'; } },
      { q: function (r) { return P(esc(r[0]) + ' dikenang karena perannya dalam ….'); }, a: 1, p: function (r) { return r[0] + ' dikenang karena ' + r[1] + '.'; } }],
    organisasi: [
      { q: function (r) { return P(esc(r[1]) + ' didirikan pada tahun ….'); }, a: 0, dekat: 7, p: function (r) { return r[1] + ' berdiri pada tahun ' + r[0] + '.'; } },
      { q: function (r) { return P('Organisasi yang berdiri pada tahun ' + esc(r[0]) + ' adalah ….'); }, a: 1, p: function (r) { return r[1] + ' berdiri pada tahun ' + r[0] + '.'; } }],
    kerajaan: [
      { q: function (r) { return P(besar(esc(r[1])) + ' adalah ….'); }, a: 0, p: function (r) { return r[0] + ' adalah ' + r[1] + '.'; } },
      { q: function (r) { return P('Kerajaan ' + esc(r[0]) + ' dikenal sebagai ….'); }, a: 1, p: function (r) { return r[0] + ' adalah ' + r[1] + '.'; } }],
    hari: [
      { q: function (r) { return P(esc(r[1]) + ' diperingati setiap tanggal ….'); }, a: 0, dekat: 10, p: function (r) { return r[1] + ' diperingati setiap ' + r[0] + '.'; } },
      { q: function (r) { return P('Tanggal ' + esc(r[0]) + ' diperingati sebagai ….'); }, a: 1, p: function (r) { return r[0] + ' diperingati sebagai ' + r[1] + '.'; } }],
    provinsi: [
      { q: function (r) { return P('Ibu kota Provinsi ' + esc(r[0]) + ' adalah ….'); }, a: 1, dekat: 9, p: function (r) { return 'Ibu kota Provinsi ' + r[0] + ' adalah ' + r[1] + '.'; } },
      { q: function (r) { return P(esc(r[1]) + ' adalah ibu kota Provinsi ….'); }, a: 0, dekat: 9, p: function (r) { return r[1] + ' adalah ibu kota Provinsi ' + r[0] + '.'; } }],
    wilayah: istilah(), keragaman: istilah(), integritas: istilah(),
    budaya: [
      { q: function (r) { return P(r[1] === 'suku' ? 'Masyarakat ' + esc(r[2]) + ' secara tradisional tinggal di ….' : (r[1] === 'tradisi' ? 'Tradisi ' + esc(r[2]) : esc(besar(r[2])) + ' adalah ' + esc(r[1]) + ' yang') + ' berasal dari ….'); }, a: 0, sama: 1, p: function (r) { return besar(r[2]) + (r[1] === 'suku' ? ' tinggal di ' : r[1] === 'tradisi' ? ' adalah tradisi dari ' : ' adalah ' + r[1] + ' dari ') + r[0] + '.'; } },
      { q: function (r) { return P(besar(r[1] === 'suku' ? 'suku asli' : esc(r[1])) + ' yang berasal dari ' + esc(r[0]) + ' adalah ….'); }, a: 2, beda: 0, sama: 1, p: function (r) { return besar(r[2]) + ' berasal dari ' + r[0] + '.'; } }],
    akhlak: [
      { q: function (r) { return P('Perilaku “' + esc(r[1]) + '” merupakan panduan perilaku dari nilai dasar ASN ….'); }, a: 0, p: function (r) { return 'Dalam nilai dasar BerAKHLAK, ' + r[1] + ' adalah panduan perilaku nilai ' + r[0] + '.'; } },
      { q: function (r) { return P('Perilaku ASN yang sesuai dengan nilai ' + esc(r[0]) + ' adalah ….'); }, a: 1, beda: 0, p: function (r) { return besar(r[1]) + ' adalah panduan perilaku nilai ' + r[0] + '. Pilihan lain termasuk nilai BerAKHLAK yang berbeda.'; } }],
    belanegara: [
      { q: function (r) { return P('Sikap ' + esc(r[1]) + ' paling mencerminkan nilai dasar bela negara ….'); }, a: 0, pasti: NILAI_BN, p: function (r) { return 'Sikap ' + r[1] + ' termasuk nilai ' + r[0] + '. Lima nilai dasar bela negara tercantum dalam UU Nomor 23 Tahun 2019.'; } },
      { q: function (r) { return P('Contoh sikap yang mencerminkan nilai dasar bela negara “' + esc(r[0]) + '” adalah ….'); }, a: 1, beda: 0, p: function (r) { return besar(r[1]) + ' mencerminkan nilai ' + r[0] + '. Pilihan lain mencerminkan nilai dasar yang berbeda.'; } }],
    baku: [
      { q: function () { return P('Penulisan kata yang baku adalah ….'); }, a: 0, lawan: 1, p: function (r, l) { return 'Bentuk baku menurut KBBI: ' + [r].concat(l).map(function (x) { return x[0] + ' (bukan ' + x[1] + ')'; }).join(', ') + '.'; } },
      { q: function () { return P('Kata berikut yang penulisannya tidak baku adalah ….'); }, a: 1, lawan: 0, p: function (r) { return 'Bentuk bakunya adalah ' + r[0] + ', bukan ' + r[1] + '. Pilihan lain sudah baku.'; } },
      { q: function (r, l) { return P('Kalimat berikut memuat satu kata tidak baku: “Catat kata ' + campur(r, l) + '.” Kata yang harus diperbaiki adalah ….'); }, a: 1, lawan: 0, p: function (r) { return 'Kata ' + r[1] + ' harus ditulis ' + r[0] + '. Kata lainnya sudah baku.'; } }],
    padanan: [
      { q: function (r) { return P('Padanan istilah asing “' + esc(r[1]) + '” dalam bahasa Indonesia adalah ….'); }, a: 0, p: function (r) { return 'Padanan ' + r[1] + ' adalah ' + r[0] + '.'; } },
      { q: function (r) { return P('Kata “' + esc(r[0]) + '” adalah padanan dari istilah asing ….'); }, a: 1, p: function (r) { return besar(r[0]) + ' adalah padanan dari ' + r[1] + '.'; } }]
  };
  function istilah() {
    return [
      { q: function (r) { return P(besar(esc(r[1])) + ' disebut ….'); }, a: 0, p: function (r) { return besar(r[0]) + ' adalah ' + r[1] + '.'; } },
      { q: function (r) { return P('Yang dimaksud dengan ' + esc(r[0]) + ' adalah ….'); }, a: 1, p: function (r) { return besar(r[0]) + ' adalah ' + r[1] + '.'; } }];
  }
  function campur(r, l) {
    var k = [r[1]].concat(l.map(function (x) { return x[0]; })).sort(function (a, b) { return SC.hash(a + r[0]) < SC.hash(b + r[0]) ? -1 : 1; });
    return esc(k.slice(0, -1).join(', ') + ', dan ' + k[k.length - 1]);
  }
  /* Kartu hafalan: sisi depan dan belakang tiap kelompok. */
  var KARTU = {
    pasal: function (r) { return [r[1] + '.', 'Pasal ' + r[0]]; },
    bab: function (r) { return ['Bab ' + r[0] + ' UUD 1945', r[1]]; },
    lembaga: function (r) { return ['Berwenang ' + r[1], r[0]]; },
    alinea: function (r) { return ['Alinea ' + r[0] + ' Pembukaan UUD 1945', besar(r[1])]; },
    amendemen: function (r) { return [besar(r[1]), r[0]]; },
    uu: function (r) { return [r[1], r[0]]; },
    sila: function (r) { return [besar(r[1]), 'Sila ' + r[0]]; },
    rumusan: function (r) { return [besar(r[1]), r[0]]; },
    tanggal: function (r) { return [besar(r[1]), r[0]]; },
    tokoh: function (r) { return [besar(r[1]), r[0]]; },
    pahlawan: function (r) { return [besar(r[1]), r[0]]; },
    organisasi: function (r) { return [r[1], 'Berdiri tahun ' + r[0]]; },
    kerajaan: function (r) { return [besar(r[1]), r[0]]; },
    hari: function (r) { return [r[1], r[0]]; },
    provinsi: function (r) { return [r[0], r[1]]; },
    budaya: function (r) { return [besar(r[2]) + (r[1] === 'suku' ? '' : ' (' + r[1] + ')'), r[0]]; },
    baku: function (r) { return ['Mana yang baku: ' + (r[0] < r[1] ? r[0] + ' atau ' + r[1] : r[1] + ' atau ' + r[0]) + '?', r[0]]; },
    padanan: function (r) { return [r[1], r[0]]; },
    akhlak: function (r) { return [besar(r[1]), besar(r[0])]; },
    belanegara: function (r) { return [besar(r[1]), besar(r[0])]; }
  };
  function kartuIstilah(r) { return [besar(r[1]), besar(r[0])]; }

  function muat(teks) {
    G = {}; URUT = []; perSidik = {};
    var g = null;
    String(teks).replace(/\r/g, '').split('\n').forEach(function (b) {
      b = b.trim(); if (!b || b.charAt(0) === '#') return;
      var k = b.split('|').map(function (x) { return x.trim(); });
      if (b.charAt(0) === '@') { g = { kunci: k[0].slice(1), m: k[1], judul: k[2], baris: [] }; G[g.kunci] = g; URUT.push(g.kunci); return; }
      if (!g || k.length < 2) return;
      k.h = SC.hash(k.join('|')); k.i = g.baris.length;
      g.baris.push(k); perSidik[g.kunci + '.' + k.h] = k;
    });
    return G;
  }
  /* Pilih empat pengecoh yang jawabannya berbeda dan bukan bagian dari kelompok yang sama. */
  function pengecoh(rng, g, f, r) {
    var kol = f.lawan != null ? f.lawan : f.a, pakai = {}, out = [];
    pakai[r[f.a]] = 1; if (f.lawan != null) pakai[r[f.lawan]] = 1;
    var calon = g.baris.filter(function (x) {
      return x !== r && (f.beda == null || x[f.beda] !== r[f.beda]) && (f.sama == null || x[f.sama] === r[f.sama]) && (!f.saring || f.saring(x));
    });
    if (f.dekat) calon = calon.sort(function (a, b) { return Math.abs(a.i - r.i) - Math.abs(b.i - r.i); }).slice(0, f.dekat);
    rng.shuffle(calon).forEach(function (x) { if (out.length < 4 && !pakai[x[kol]]) { pakai[x[kol]] = 1; out.push(x.h); } });
    for (var i = 0; f.lain && out.length < 4 && i < f.lain.length; i++) if (!pakai[f.lain[i]]) { pakai[f.lain[i]] = 1; out.push('x' + i); }
    return out.length === 4 ? out : null;
  }
  function buat(rng, kunci) {
    var g = G[kunci], B = BENTUK[kunci]; if (!g || !B) return null;
    for (var c = 0; c < 12; c++) {
      var fi = Math.floor(rng.f() * B.length), f = B[fi], r = rng.pick(g.baris);
      if (f.saring && !f.saring(r)) continue;
      if (f.pasti) return [VERSI, kunci, fi, r.h].join(':');
      var p = pengecoh(rng, g, f, r); if (p) return [VERSI, kunci, fi, [r.h].concat(p).join('.')].join(':');
    }
    return null;
  }
  function dariRef(ref) {
    var b = String(ref).split(':'), g = G[b[1]], f = g && BENTUK[b[1]] && BENTUK[b[1]][+b[2]]; if (b[0] !== VERSI || !f) return null;
    var h = String(b[3]).split('.'), r = perSidik[b[1] + '.' + h[0]]; if (!r) return null;
    var tulis = function (t) { return esc(f.kecil ? kecil(t) : t); };
    if (f.pasti) return { id: ref, s: 'twk', m: g.m, q: f.q(r), o: f.pasti.map(esc), a: f.pasti.indexOf(r[f.a]), p: P(esc(f.p(r))), fix: true, gen: true, fakta: b[1] };
    var lain = [], teks = [], kol = f.lawan != null ? f.lawan : f.a;
    for (var i = 1; i < 5; i++) {
      if (/^x\d$/.test(h[i])) { teks.push(f.lain[+h[i].slice(1)]); continue; }
      var x = perSidik[b[1] + '.' + h[i]]; if (!x) return null; lain.push(x); teks.push(x[kol]);
    }
    return { id: ref, s: 'twk', m: g.m, q: f.q(r, lain), o: [r[f.a]].concat(teks).map(tulis), a: 0, p: P(esc(f.p(r, lain))), fix: false, gen: true, fakta: b[1] };
  }
  SC.FAKTA = {
    versi: VERSI, muat: muat, dariRef: dariRef, buat: buat,
    kelompok: function () { return URUT.map(function (k) { return G[k]; }); },
    grup: function (k) { return G[k]; },
    jumlah: function () { return URUT.reduce(function (n, k) { return n + G[k].baris.length; }, 0); },
    kartu: function (k) { var f = KARTU[k] || kartuIstilah; return G[k].baris.map(function (r) { var x = f(r); return { h: k + '.' + r.h, d: x[0], b: x[1] }; }); },
    /* n soal hafalan untuk satu materi TWK (kelompok besar lebih sering keluar, tetapi tidak mendominasi) */
    materi: function (rng, m, n, pakai) {
      var ks = URUT.filter(function (k) { return G[k].m === m && BENTUK[k]; }), out = []; pakai = pakai || {};
      if (!ks.length) return out;
      var bobot = ks.map(function (k) { return Math.sqrt(G[k].baris.length); }), jml = bobot.reduce(function (a, b) { return a + b; }, 0);
      for (var c = 0; out.length < n && c < n * 14; c++) {
        var u = rng.f() * jml, i = 0; while (i < ks.length - 1 && (u -= bobot[i]) > 0) i++;
        var ref = buat(rng, ks[i]); if (!ref) continue;
        var inti = ref.split(':').slice(1, 4).join(':').split('.')[0]; if (pakai[inti]) continue;
        pakai[inti] = 1; out.push(ref);
      }
      return out;
    }
  };
})(window);

/* SiapCPNS — generator soal TIU (numerik, figural, silogisme).
   Setiap soal ditentukan oleh seed, jadi paket tryout selalu sama dan pembahasan bisa dibuat ulang. */
(function (w) {
  'use strict';
  var SC = w.SC = w.SC || {};
  var VERSION = 'g1';

  function mulberry32(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function Rng(seed) {
    var f = mulberry32(seed);
    var r = {
      f: f,
      int: function (a, b) { return a + Math.floor(f() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
      chance: function (p) { return f() < p; },
      shuffle: function (arr) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
    };
    return r;
  }
  SC.Rng = Rng;

  var nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 4 });
  function F(n) { return nf.format(n).replace('-', '−'); }
  function rp(n) { return 'Rp' + nf.format(n); }
  function k6(n) { return String(Math.round(n * 1e6) / 1e6); }
  function r4(n) { return Math.round(n * 1e4) / 1e4; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function frac(n, d) { return '<span class="fr"><span>' + n + '</span><span>' + d + '</span></span>'; }

  /* pilih 5 opsi unik; cands = kandidat pengecoh, fill(i) = cadangan */
  function pick5(r, correct, cands, fmt, keyf, fill) {
    keyf = keyf || function (x) { return String(x); };
    var seen = {}; seen[keyf(correct)] = 1; var vals = [correct];
    function add(c) { if (c == null || vals.length >= 5) return; var k = keyf(c); if (k == null || seen[k]) return; seen[k] = 1; vals.push(c); }
    cands.forEach(add);
    for (var g = 1; vals.length < 5 && fill && g < 200; g++) add(fill(g));
    r.shuffle(vals);
    return { o: vals.map(fmt), a: vals.map(keyf).indexOf(keyf(correct)) };
  }
  /* opsi angka: positif/bulat bila diminta */
  function numOpts(r, ans, cands, o) {
    o = o || {};
    var step = o.step || Math.max(1, Math.round(Math.abs(ans) * 0.08));
    var valid = function (v) { return typeof v === 'number' && isFinite(v) && (!o.pos || v > 0) && (!o.int || Number.isInteger(r4(v))) ? r4(v) : null; };
    return pick5(r, r4(ans), cands.map(valid), o.fmt || F, k6, function (g) { return valid(ans + (g % 2 ? 1 : -1) * Math.ceil(g / 2) * step); });
  }
  function item(m, q, opt, p, extra) {
    var it = { s: 'tiu', m: m, q: q, o: opt.o, a: opt.a, p: p };
    if (extra) for (var k in extra) it[k] = extra[k];
    return it;
  }
  function P(t) { return '<p>' + t + '</p>'; }

  /* ===================== BERHITUNG ===================== */
  var BERHITUNG = [
    function persenDesimal(r) {
      var p = r.pick([10, 15, 20, 25, 30, 35, 40, 45, 60, 75, 80]), X = 20 * r.int(3, 30), t1 = p * X / 100;
      var d = r.pick([0.25, 0.5, 0.75, 0.125, 0.2, 0.4, 0.6, 0.8, 1.5, 2.5]), Y = 40 * r.int(2, 12), t2 = r4(d * Y);
      var plus = r.chance(0.6) || t1 <= t2, ans = plus ? t1 + t2 : t1 - t2;
      return item('berhitung', P('Hasil dari ' + p + '% × ' + F(X) + (plus ? ' + ' : ' − ') + F(d) + ' × ' + F(Y) + ' adalah ….'),
        numOpts(r, ans, [plus ? t1 - t2 : t1 + t2, ans + 10, ans - 10, ans + 5, ans - 15, ans + 20], { pos: true, int: true, step: 5 }),
        P(p + '% × ' + F(X) + ' = ' + F(t1) + ' dan ' + F(d) + ' × ' + F(Y) + ' = ' + F(t2) + '. Jadi ' + F(t1) + (plus ? ' + ' : ' − ') + F(t2) + ' = <b>' + F(ans) + '</b>.'));
    },
    function akarKuadrat(r) {
      var a = r.int(13, 39), b = r.int(11, 25), A = a * a, minus = r.chance(0.35) && b * b > a, ans = minus ? b * b - a : a + b * b;
      var q = minus ? b + '² − √' + F(A) : '√' + F(A) + ' + ' + b + '²';
      return item('berhitung', P('Nilai dari ' + q + ' adalah ….'),
        numOpts(r, ans, minus ? [b * b + a, b * b - a + 2, b * 2 - a + 400, (b + 1) * (b + 1) - a, b * b - a - 10] : [a + 2 * b, a + 1 + b * b, a + b * b + 10, a - 1 + b * b, a + (b + 1) * (b + 1)], { pos: true, int: true }),
        P('√' + F(A) + ' = ' + a + ' karena ' + a + ' × ' + a + ' = ' + F(A) + ', dan ' + b + '² = ' + F(b * b) + '. Jadi ' + (minus ? F(b * b) + ' − ' + a : a + ' + ' + F(b * b)) + ' = <b>' + F(ans) + '</b>.'));
    },
    function urutanOperasi(r) {
      var b = r.int(3, 9), c = r.int(4, 12), a = b * c, d = r.int(2, 6), e = r.int(10, 60), f = r.int(2, 9), g = r.int(2, 9);
      if (c * d + e - f * g <= 0) e += f * g;
      var ans = c * d + e - f * g, salah = (c * d + e - f) * g;
      return item('berhitung', P(a + ' : ' + b + ' × ' + d + ' + ' + e + ' − ' + f + ' × ' + g + ' = ….'),
        numOpts(r, ans, [salah, ans + f * g, ans - g, ans + 2 * g, ans + 10], { pos: true, int: true }),
        P('Kerjakan perkalian dan pembagian lebih dulu dari kiri: ' + a + ' : ' + b + ' × ' + d + ' = ' + c + ' × ' + d + ' = ' + c * d + ', dan ' + f + ' × ' + g + ' = ' + f * g + '. Kemudian ' + c * d + ' + ' + e + ' − ' + f * g + ' = <b>' + ans + '</b>.'));
    },
    function pecahan(r) {
      var gcd = function (x, y) { x = Math.abs(x); y = Math.abs(y); while (y) { var t = y; y = x % y; x = t; } return x || 1; };
      var simp = function (n, d) { var g = gcd(n, d); return [n / g, d / g]; };
      var pf = function () { var d = r.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]); return simp(r.int(1, d - 1), d); };
      var x = pf(), y = pf(), z = pf(), tries = 0;
      while ((x[0] / x[1] + y[0] / y[1] - z[0] / z[1] <= 0 || x[1] === y[1]) && tries++ < 30) { x = pf(); y = pf(); z = pf(); }
      var n = x[0] * y[1] * z[1] + y[0] * x[1] * z[1] - z[0] * x[1] * y[1], dd = x[1] * y[1] * z[1], res = simp(n, dd);
      var show = function (fr) { if (fr[1] === 1) return F(fr[0]); if (fr[0] > fr[1]) { var wh = Math.floor(fr[0] / fr[1]); return wh + ' ' + frac(fr[0] - wh * fr[1], fr[1]); } return frac(fr[0], fr[1]); };
      var naive = simp(Math.max(1, x[0] + y[0] - z[0]), x[1] + y[1] - z[1] > 0 ? x[1] + y[1] - z[1] : x[1] + y[1]);
      var cands = [naive, simp(res[0] + 1, res[1]), simp(Math.abs(res[0] - 1) || 1, res[1]), simp(res[0], res[1] + 1), simp(x[0] * y[1] * z[1] + y[0] * x[1] * z[1] + z[0] * x[1] * y[1], dd)];
      var opt = pick5(r, res, cands, show, function (fr) { return k6(fr[0] / fr[1]); }, function (g) { return simp(res[0] + g, res[1]); });
      return item('berhitung', P('Hasil dari ' + frac(x[0], x[1]) + ' + ' + frac(y[0], y[1]) + ' − ' + frac(z[0], z[1]) + ' adalah ….'), opt,
        P('Samakan penyebut: ' + frac(x[0] * y[1] * z[1], dd) + ' + ' + frac(y[0] * x[1] * z[1], dd) + ' − ' + frac(z[0] * x[1] * y[1], dd) + ' = ' + frac(n, dd) + ' = <b>' + show(res) + '</b>.'));
    },
    function desimal(r) {
      var pairs = [[2.5, 4.8], [1.25, 3.2], [0.75, 2.4], [1.5, 6.4], [0.25, 8.8], [3.5, 1.2], [0.4, 7.5], [0.6, 4.5], [2.4, 1.5], [0.8, 3.75], [1.6, 2.5], [0.12, 25]];
      var A = r.pick(pairs), B = r.pick(pairs); while (B === A) B = r.pick(pairs);
      var t1 = r4(A[0] * A[1]), t2 = r4(B[0] * B[1]), plus = r.chance(0.5) || t1 <= t2, ans = r4(plus ? t1 + t2 : t1 - t2);
      return item('berhitung', P(F(A[0]) + ' × ' + F(A[1]) + (plus ? ' + ' : ' − ') + F(B[0]) + ' × ' + F(B[1]) + ' = ….'),
        numOpts(r, ans, [r4(ans * 10), r4(ans / 10), r4(plus ? t1 - t2 : t1 + t2), r4(ans + 1), r4(ans - 0.5), r4(ans + 0.2)], { pos: true, step: 0.5 }),
        P(F(A[0]) + ' × ' + F(A[1]) + ' = ' + F(t1) + ' dan ' + F(B[0]) + ' × ' + F(B[1]) + ' = ' + F(t2) + '. Jadi ' + F(t1) + (plus ? ' + ' : ' − ') + F(t2) + ' = <b>' + F(ans) + '</b>.'));
    },
    function substitusi(r) {
      var x = r.pick([-4, -3, -2, 2, 3, 4, 5]), y = r.pick([-3, -2, -1, 1, 2, 3]), a = r.int(2, 4), b = r.int(2, 5), c = r.int(1, 3);
      var ans = a * x * x - b * x * y + c * y * y;
      var ex = a + 'x² − ' + b + 'xy + ' + (c === 1 ? '' : c) + 'y²';
      return item('berhitung', P('Jika x = ' + F(x) + ' dan y = ' + F(y) + ', nilai dari ' + ex + ' adalah ….'),
        numOpts(r, ans, [a * x * x + b * x * y + c * y * y, a * x * x - b * x * y - c * y * y, ans + 2, ans - 4, a * a * x * x - b * x * y + c * y * y], { int: true, step: 3 }),
        P(a + '(' + F(x) + ')² − ' + b + '(' + F(x) + ')(' + F(y) + ') + ' + c + '(' + F(y) + ')² = ' + F(a * x * x) + ' − (' + F(b * x * y) + ') + ' + F(c * y * y) + ' = <b>' + F(ans) + '</b>. Perhatikan tanda negatif saat mengalikan.'));
    },
    function persenBertingkat(r) {
      var p1, p2, N, ans, t = 0;
      do { p1 = r.pick([20, 25, 40, 50, 60, 75]); p2 = r.pick([10, 20, 25, 30, 40, 50]); N = r.pick([480, 640, 720, 800, 960, 1200, 1440, 1600, 2000, 2400]); ans = p1 * p2 * N / 10000; } while (!Number.isInteger(ans) && t++ < 50);
      return item('berhitung', P(p1 + '% dari ' + p2 + '% dari ' + F(N) + ' adalah ….'),
        numOpts(r, ans, [(p1 + p2) * N / 100, p1 * N / 100, p2 * N / 100, ans * 10, ans + ans / 2], { pos: true }),
        P(p2 + '% dari ' + F(N) + ' = ' + F(p2 * N / 100) + '. Lalu ' + p1 + '% dari ' + F(p2 * N / 100) + ' = <b>' + F(ans) + '</b>.'));
    },
    function persenBalik(r) {
      var p, p2, n, v1, t = 0;
      do { p = r.pick([12, 15, 20, 25, 30, 35, 45]); p2 = r.pick([10, 40, 50, 60, 75, 80]); n = 20 * r.int(6, 60); v1 = p * n / 100; } while ((!Number.isInteger(v1) || p === p2) && t++ < 60);
      var ans = p2 * n / 100;
      return item('berhitung', P('Jika ' + p + '% dari suatu bilangan adalah ' + F(v1) + ', maka ' + p2 + '% dari bilangan tersebut adalah ….'),
        numOpts(r, ans, [n, v1 + (p2 - p), v1 * p2 / 10, ans + v1, ans - p], { pos: true }),
        P('Bilangan itu = ' + F(v1) + ' × 100/' + p + ' = ' + F(n) + '. Maka ' + p2 + '% × ' + F(n) + ' = <b>' + F(ans) + '</b>.'));
    }
  ];

  /* ===================== DERET ANGKA ===================== */
  function deret(r) {
    var type = r.pick(['aritmetika', 'tingkat2', 'tingkat2', 'geometri', 'selang', 'selang', 'operasiGanti', 'fibonacci', 'kuadrat', 'kaliTambah', 'selisihGeometri', 'naikTurun']);
    var t = [], L = 10, ex = '', a, d0, e, m, k, c, i;
    switch (type) {
      case 'aritmetika':
        d0 = r.pick([3, 4, 6, 7, 8, 9, 11, 12, 13, 15]) * (r.chance(0.3) ? -1 : 1); a = d0 < 0 ? r.int(-d0 * 10, -d0 * 10 + 40) : r.int(2, 60);
        for (i = 0; i < L; i++) t.push(a + i * d0);
        ex = 'Setiap suku ' + (d0 > 0 ? 'bertambah ' + d0 : 'berkurang ' + (-d0)) + '.'; break;
      case 'tingkat2':
        a = r.int(1, 30); d0 = r.int(1, 8); e = r.int(1, 4); t.push(a);
        for (i = 1; i < L; i++) t.push(t[i - 1] + d0 + (i - 1) * e);
        ex = 'Selisih antarsuku adalah ' + [0, 1, 2, 3].map(function (j) { return '+' + (d0 + j * e); }).join(', ') + ', … (selisihnya bertambah ' + e + ').'; break;
      case 'geometri':
        a = r.int(1, 5); k = r.pick([2, 2, 3]); L = k === 3 ? 8 : 10;
        for (i = 0; i < L; i++) t.push(a * Math.pow(k, i));
        ex = 'Setiap suku dikali ' + k + '.'; break;
      case 'selang':
        var a1 = r.int(1, 20), d1 = r.int(2, 9), b1 = r.int(2, 30), g2 = r.chance(0.5), d2 = g2 ? 2 : r.int(3, 11) * (r.chance(0.4) ? -1 : 1);
        if (!g2 && d2 < 0) b1 = r.int(-d2 * 6, -d2 * 6 + 30);
        if (g2) b1 = r.int(1, 6);
        for (i = 0; i < L; i++) t.push(i % 2 === 0 ? a1 + (i / 2) * d1 : g2 ? b1 * Math.pow(2, (i - 1) / 2) : b1 + ((i - 1) / 2) * d2);
        ex = 'Ada dua deret yang berselang-seling. Suku ke-1, 3, 5, … bertambah ' + d1 + '; suku ke-2, 4, 6, … ' + (g2 ? 'dikali 2' : (d2 > 0 ? 'bertambah ' + d2 : 'berkurang ' + (-d2))) + '.'; break;
      case 'operasiGanti':
        a = r.int(1, 6); k = r.int(1, 5); m = r.pick([2, 3]); L = m === 3 ? 9 : 10; t.push(a);
        for (i = 1; i < L; i++) t.push(i % 2 ? t[i - 1] + k : t[i - 1] * m);
        ex = 'Polanya bergantian: +' + k + ', ×' + m + ', +' + k + ', ×' + m + ', …'; break;
      case 'fibonacci':
        a = r.int(1, 6); var b = r.int(a, 10); t.push(a, b);
        for (i = 2; i < L; i++) t.push(t[i - 1] + t[i - 2]);
        ex = 'Setiap suku adalah jumlah dua suku sebelumnya.'; break;
      case 'kuadrat':
        var s0 = r.int(2, 9), pw = r.chance(0.25) ? 3 : 2; c = r.int(-3, 5); if (pw === 3) s0 = r.int(1, 4);
        for (i = 0; i < L; i++) t.push(Math.pow(s0 + i, pw) + c);
        ex = 'Suku-sukunya adalah ' + [0, 1, 2].map(function (j) { return (s0 + j) + (pw === 2 ? '²' : '³') + (c ? (c > 0 ? ' + ' + c : ' − ' + (-c)) : ''); }).join(', ') + ', … (bilangan ' + (pw === 2 ? 'kuadrat' : 'kubik') + (c ? (c > 0 ? ' ditambah ' + c : ' dikurangi ' + (-c)) : '') + ').'; break;
      case 'kaliTambah':
        m = r.pick([2, 2, 3]); c = r.pick([-1, 1, 2, 3, -2]); a = r.int(c < 0 ? 3 : 1, 6); L = m === 3 ? 8 : 10; t.push(a);
        for (i = 1; i < L; i++) t.push(t[i - 1] * m + c);
        ex = 'Setiap suku = suku sebelumnya × ' + m + (c > 0 ? ' + ' + c : ' − ' + (-c)) + '.'; break;
      case 'selisihGeometri':
        a = r.int(1, 20); d0 = r.int(1, 4); k = r.pick([2, 2, 3]); L = k === 3 ? 8 : 10; t.push(a);
        for (i = 1; i < L; i++) t.push(t[i - 1] + d0 * Math.pow(k, i - 1));
        ex = 'Selisih antarsuku adalah ' + [0, 1, 2, 3].map(function (j) { return d0 * Math.pow(k, j); }).join(', ') + ', … (selisihnya dikali ' + k + ').'; break;
      case 'naikTurun':
        var up = r.int(5, 12), dn = r.int(2, up - 1); a = r.int(5, 40); t.push(a);
        for (i = 1; i < L; i++) t.push(i % 2 ? t[i - 1] + up : t[i - 1] - dn);
        ex = 'Polanya bergantian: +' + up + ', −' + dn + ', +' + up + ', −' + dn + ', …'; break;
    }
    var n = type === 'selang' ? 8 : r.pick([6, 7, 7]);
    if (n > L - 2) n = L - 2;
    var mode = r.pick(['next', 'next', 'next', 'next', 'missing', 'missing', 'next2']);
    var last = t[n - 1], dlast = t[n - 1] - t[n - 2];
    var shown, ans, opt, q, pb;
    if (mode === 'missing') {
      var pos = r.int(2, n - 2);
      shown = t.slice(0, n).map(function (v, j) { return j === pos ? '?' : F(v); });
      ans = t[pos];
      opt = numOpts(r, ans, [ans + (t[pos] - t[pos - 1]), ans - 1, ans + 1, t[pos - 1] + (t[pos - 1] - t[pos - 2]), ans + 2, ans - 2], { int: true });
      q = P('Bilangan yang tepat untuk mengganti tanda tanya pada deret berikut adalah ….') + '<p class="deret">' + shown.join(', ') + '</p>';
      pb = P(ex + ' Jadi bilangan pengganti tanda tanya adalah <b>' + F(ans) + '</b>.');
    } else if (mode === 'next2') {
      var x = t[n], y = t[n + 1];
      shown = t.slice(0, n).map(F);
      var fmt = function (v) { return F(v[0]) + ', ' + F(v[1]); };
      opt = pick5(r, [x, y], [[x, y + dlast], [x + 1, y + 1], [last + dlast, last + 2 * dlast], [x, y - 1], [x - 1, y], [y, x]], fmt, function (v) { return v[0] + '|' + v[1]; }, function (g) { return [x + g, y + g * 2]; });
      q = P('Dua bilangan berikutnya dari deret di bawah ini adalah ….') + '<p class="deret">' + shown.join(', ') + ', …, …</p>';
      pb = P(ex + ' Dua suku berikutnya: <b>' + F(x) + ' dan ' + F(y) + '</b>.');
    } else {
      ans = t[n];
      shown = t.slice(0, n).map(F);
      opt = numOpts(r, ans, [last + dlast, ans + 1, ans - 1, ans + dlast, ans - 2, ans + 2 * Math.abs(dlast) + 1], { int: true });
      q = P('Bilangan berikutnya dari deret di bawah ini adalah ….') + '<p class="deret">' + shown.join(', ') + ', …</p>';
      pb = P(ex + ' Jadi suku berikutnya adalah <b>' + F(ans) + '</b>.');
    }
    return item('deret', q, opt, pb);
  }

  /* ===================== PERBANDINGAN KUANTITATIF ===================== */
  var PQ = ['P &gt; Q', 'P &lt; Q', 'P = Q', 'P = 2Q', 'Hubungan P dan Q tidak dapat ditentukan'];
  function rel(p, q) { return p > q + 1e-9 ? 0 : p < q - 1e-9 ? 1 : 2; }
  var SYM = ['&gt;', '&lt;', '='];
  var PERB = [
    function persenPecahan(r) {
      var p = r.pick([15, 20, 25, 30, 35, 40, 45, 60, 75]), X = 20 * r.int(4, 30), Pv = p * X / 100;
      var fr = [[1, 4], [3, 4], [2, 5], [3, 5], [3, 8], [5, 8], [2, 3], [5, 6], [1, 6], [4, 5]];
      var f, Y, Q, t = 0, eq = r.chance(0.3);
      do { f = r.pick(fr); Y = eq && (Pv * f[1]) % f[0] === 0 ? Pv * f[1] / f[0] : f[1] * r.int(Math.max(2, Math.floor(Pv / f[0]) - 3), Math.floor(Pv / f[0]) + 3); Q = f[0] * Y / f[1]; } while ((Q <= 0 || Math.abs(Pv - 2 * Q) < 1e-9) && t++ < 40);
      var a = rel(Pv, Q);
      return item('perbandingan', P('P = ' + p + '% dari ' + F(X)) + P('Q = ' + frac(f[0], f[1]) + ' dari ' + F(Y)) + P('Hubungan yang tepat antara P dan Q adalah ….'), { o: PQ.slice(), a: a },
        P('P = ' + p + '/100 × ' + F(X) + ' = ' + F(Pv) + '. Q = ' + f[0] + '/' + f[1] + ' × ' + F(Y) + ' = ' + F(Q) + '. Karena ' + F(Pv) + ' ' + SYM[a] + ' ' + F(Q) + ', maka <b>' + PQ[a] + '</b>.'), { fix: true });
    },
    function akarDesimal(r) {
      var k = r.int(11, 29), Pv = k / 100, sq = r4(k * k / 10000), form = r.pick(['dekat', 'persen', 'pecahan']), Qtxt, Qv;
      var g = function (x, y) { while (y) { var t = y; y = x % y; x = t; } return x; };
      if (form === 'pecahan') { var gg = g(k, 100); Qtxt = frac(k / gg, 100 / gg); Qv = Pv; }
      else if (form === 'persen') { var dk = r.pick([0, 0, 1, -1]); Qtxt = (k + dk) + '%'; Qv = (k + dk) / 100; }
      else { var dd = r.pick([1, -1, 10, -2]); Qv = (k + dd) / 100; if (dd === 10) Qv = k / 1000 * 10 + 0.01; Qtxt = F(r4(Qv)); }
      var a = rel(Pv, Qv);
      return item('perbandingan', P('P = √' + F(sq)) + P('Q = ' + Qtxt) + P('Hubungan yang tepat antara P dan Q adalah ….'), { o: PQ.slice(), a: a },
        P('√' + F(sq) + ' = ' + F(Pv) + ' karena ' + F(Pv) + ' × ' + F(Pv) + ' = ' + F(sq) + '. Q = ' + F(r4(Qv)) + '. Jadi <b>' + PQ[a] + '</b>.'), { fix: true });
    },
    function variabelKuadrat(r) {
      if (r.chance(0.45)) {
        var n = r.int(3, 15), neg = r.chance(0.3);
        return item('perbandingan', P('Diketahui x² = ' + n * n + ' dan y = ' + F(neg ? -n : n) + '.') + P('P = x') + P('Q = y') + P('Hubungan yang tepat antara P dan Q adalah ….'), { o: PQ.slice(), a: 4 },
          P('Dari x² = ' + n * n + ' diperoleh x = ' + n + ' atau x = −' + n + '. Nilai x bisa sama atau berbeda dengan y, sehingga <b>hubungan P dan Q tidak dapat ditentukan</b>.'), { fix: true });
      }
      var a1 = r.int(1, 8), b1 = a1 + r.int(1, 6), c = r.pick([a1 - r.int(1, 3), b1 + r.int(1, 3), r.int(a1, b1)]);
      var ai = c < a1 ? 0 : c > b1 ? 1 : 4;
      return item('perbandingan', P('Diketahui x² − ' + (a1 + b1) + 'x + ' + a1 * b1 + ' = 0 dan y = ' + F(c) + '.') + P('P = x') + P('Q = y') + P('Hubungan yang tepat antara P dan Q adalah ….'), { o: PQ.slice(), a: ai },
        P('Faktorkan: (x − ' + a1 + ')(x − ' + b1 + ') = 0, sehingga x = ' + a1 + ' atau x = ' + b1 + '. ' + (ai === 0 ? 'Kedua nilai x lebih besar dari ' + F(c) + ', jadi <b>P &gt; Q</b>.' : ai === 1 ? 'Kedua nilai x lebih kecil dari ' + F(c) + ', jadi <b>P &lt; Q</b>.' : 'Nilai y = ' + F(c) + ' berada di antara atau sama dengan salah satu nilai x, jadi <b>hubungan P dan Q tidak dapat ditentukan</b>.')), { fix: true });
    },
    function pangkat(r) {
      var L = [['2<sup>10</sup>', 1024, '10<sup>3</sup>', 1000], ['4<sup>5</sup>', 1024, '2<sup>10</sup>', 1024], ['3<sup>5</sup>', 243, '5<sup>3</sup>', 125], ['2<sup>7</sup>', 128, '5<sup>3</sup>', 125],
        ['(0,5)<sup>2</sup>', 0.25, '0,5', 0.5], ['(−2)<sup>3</sup>', -8, '(−3)<sup>2</sup>', 9], ['9<sup>3</sup>', 729, '3<sup>6</sup>', 729], ['2<sup>12</sup>', 4096, '4<sup>6</sup>', 4096],
        ['6<sup>3</sup>', 216, '3<sup>5</sup>', 243], ['(0,2)<sup>3</sup>', 0.008, '(0,1)<sup>2</sup>', 0.01], ['8<sup>2/3</sup>', 4, '√16', 4], ['27<sup>1/3</sup>', 3, '√8', Math.sqrt(8)], ['5<sup>4</sup>', 625, '25<sup>2</sup>', 625], ['7<sup>2</sup> − 2<sup>5</sup>', 17, '3<sup>2</sup> + 2<sup>3</sup>', 17]];
      var x = r.pick(L), sw = r.chance(0.5), pt = sw ? x[2] : x[0], pv = sw ? x[3] : x[1], qt = sw ? x[0] : x[2], qv = sw ? x[1] : x[3], a = rel(pv, qv);
      return item('perbandingan', P('P = ' + pt) + P('Q = ' + qt) + P('Hubungan yang tepat antara P dan Q adalah ….'), { o: PQ.slice(), a: a },
        P('P = ' + pt + ' = ' + F(r4(pv)) + ' dan Q = ' + qt + ' = ' + F(r4(qv)) + '. Jadi <b>' + PQ[a] + '</b>.'), { fix: true });
    },
    function jarakWaktu(r) {
      var v, tm, dist, t = 0;
      do { v = r.pick([40, 45, 48, 50, 54, 60, 72, 75, 80, 90]); tm = r.pick([20, 40, 45, 50, 75, 80, 90, 100]); dist = v * tm / 60; } while (!Number.isInteger(dist * 2) && t++ < 40);
      var Q = dist + r.pick([0, 0, 1, -1, 2, -3, 5]);
      if (Math.abs(dist - 2 * Q) < 1e-9) Q += 1;
      var a = rel(dist, Q);
      return item('perbandingan', P('P = jarak yang ditempuh mobil berkecepatan tetap ' + v + ' km/jam selama ' + tm + ' menit') + P('Q = ' + F(Q) + ' km') + P('Hubungan yang tepat antara P dan Q adalah ….'), { o: PQ.slice(), a: a },
        P('P = ' + v + ' × ' + tm + '/60 = ' + F(dist) + ' km. Q = ' + F(Q) + ' km. Jadi <b>' + PQ[a] + '</b>.'), { fix: true });
    },
    function pecahanBanding(r) {
      var a1, b1, a2, b2, t = 0;
      do { b1 = r.int(5, 15); a1 = r.int(2, b1 - 1); if (r.chance(0.25)) { var m = r.int(2, 3); a2 = a1 * m; b2 = b1 * m; } else { b2 = r.int(5, 15); a2 = Math.max(1, Math.round(a1 / b1 * b2) + r.pick([0, 1, -1])); } }
      while ((a2 >= b2 || a2 < 1 || a1 * b2 === 2 * a2 * b1) && t++ < 50);
      var a = rel(a1 / b1, a2 / b2);
      return item('perbandingan', P('P = ' + frac(a1, b1)) + P('Q = ' + frac(a2, b2)) + P('Hubungan yang tepat antara P dan Q adalah ….'), { o: PQ.slice(), a: a },
        P('Kali silang: ' + a1 + ' × ' + b2 + ' = ' + a1 * b2 + ' dan ' + a2 + ' × ' + b1 + ' = ' + a2 * b1 + '. Karena ' + a1 * b2 + ' ' + SYM[a] + ' ' + a2 * b1 + ', maka <b>' + PQ[a] + '</b>.'), { fix: true });
    },
    function rataRata(r) {
      var nums = [r.int(10, 99), r.int(10, 99), r.int(10, 99), r.int(10, 99)], s = nums.reduce(function (x, y) { return x + y; }, 0), mean = s / 4;
      var so = nums.slice().sort(function (x, y) { return x - y; }), med = (so[1] + so[2]) / 2;
      if (Math.abs(mean - 2 * med) < 1e-9) nums[0] += 1;
      s = nums.reduce(function (x, y) { return x + y; }, 0); mean = s / 4; so = nums.slice().sort(function (x, y) { return x - y; }); med = (so[1] + so[2]) / 2;
      var a = rel(mean, med);
      return item('perbandingan', P('Diketahui data: ' + nums.join(', ') + '.') + P('P = rata-rata data') + P('Q = median data') + P('Hubungan yang tepat antara P dan Q adalah ….'), { o: PQ.slice(), a: a },
        P('Rata-rata = ' + s + ' : 4 = ' + F(mean) + '. Data urut: ' + so.join(', ') + ', median = (' + so[1] + ' + ' + so[2] + ') : 2 = ' + F(med) + '. Jadi <b>' + PQ[a] + '</b>.'), { fix: true });
    }
  ];

  /* ===================== SOAL CERITA ===================== */
  function jamStr(m) { return 'pukul ' + String(Math.floor(m / 60) % 24).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); }
  var NAMA = ['Rina', 'Dimas', 'Sari', 'Bayu', 'Nanda', 'Fikri', 'Wulan', 'Hendra', 'Ayu', 'Rudi', 'Lina', 'Arif'];
  var CERITA = [
    function bertemu(r) {
      var v1, v2, tt, D, t = 0;
      do { v1 = r.pick([40, 45, 50, 60, 64, 70, 72, 80]); v2 = r.pick([30, 36, 40, 48, 50, 56, 60]); tt = r.pick([1.5, 2, 2.5, 3, 1.25, 1.75, 2.25]); D = (v1 + v2) * tt; } while (!Number.isInteger(D) && t++ < 60);
      var st = r.int(6, 9) * 60 + r.pick([0, 15, 30]), meet = st + tt * 60, A = r.pick(NAMA), B = r.pick(NAMA.filter(function (x) { return x !== A; }));
      var opt = pick5(r, meet, [meet + 15, meet - 15, meet + 30, meet - 30, st + Math.round(D / v1 * 60), meet + 45], jamStr, String, function (g) { return meet + g * 10; });
      return item('cerita', P('Jarak kota P dan kota Q adalah ' + F(D) + ' km. ' + A + ' berangkat dari P menuju Q dengan kecepatan rata-rata ' + v1 + ' km/jam, sedangkan ' + B + ' berangkat dari Q menuju P dengan kecepatan rata-rata ' + v2 + ' km/jam. Keduanya berangkat ' + jamStr(st) + ' melalui jalan yang sama. Mereka akan berpapasan ….'), opt,
        P('Karena saling mendekat, kecepatan dijumlahkan: ' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + ' km/jam. Waktu berpapasan = ' + F(D) + ' : ' + (v1 + v2) + ' = ' + F(tt) + ' jam = ' + tt * 60 + ' menit. Jadi mereka berpapasan <b>' + jamStr(meet) + '</b>.'));
    },
    function kerjaBersama(r) {
      var pr = r.pick([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30], [15, 30], [8, 24], [9, 18], [14, 35], [18, 36], [20, 5], [21, 28], [30, 45], [24, 40], [36, 45], [40, 60]]);
      var a = pr[0], b = pr[1], ans = a * b / (a + b), task = r.pick([['mengecat pagar kantor', 'hari'], ['mengetik naskah laporan', 'jam'], ['memanen kebun jagung', 'hari'], ['menginput data arsip', 'jam']]);
      var A = r.pick(NAMA), B = r.pick(NAMA.filter(function (x) { return x !== A; }));
      return item('cerita', P(A + ' dapat ' + task[0] + ' sendirian dalam ' + a + ' ' + task[1] + ', sedangkan ' + B + ' dapat menyelesaikan pekerjaan yang sama dalam ' + b + ' ' + task[1] + '. Jika mereka bekerja bersama, pekerjaan itu selesai dalam waktu … ' + task[1] + '.'),
        numOpts(r, ans, [(a + b) / 2, a + b, ans + 1, ans - 1, Math.abs(a - b), ans + 2], { pos: true, int: true }),
        P('Dalam 1 ' + task[1] + ', ' + A + ' menyelesaikan 1/' + a + ' bagian dan ' + B + ' 1/' + b + ' bagian. Bersama: 1/' + a + ' + 1/' + b + ' = ' + (a + b) + '/' + a * b + '. Waktu = ' + a * b + '/' + (a + b) + ' = <b>' + ans + ' ' + task[1] + '</b>.'));
    },
    function tambahPekerja(r) {
      var n, dd, d2, tot, t = 0;
      do { n = r.int(6, 24); dd = r.int(10, 40); d2 = r.int(Math.ceil(dd / 2), dd - 2); tot = n * dd / d2; } while ((!Number.isInteger(tot) || tot <= n) && t++ < 200);
      var ex = tot - n;
      return item('cerita', P('Sebuah proyek perbaikan jalan dapat diselesaikan oleh ' + n + ' pekerja dalam ' + dd + ' hari. Agar proyek selesai dalam ' + d2 + ' hari, banyak pekerja tambahan yang diperlukan adalah … orang.'),
        numOpts(r, ex, [tot, ex + 1, ex - 1, ex + 2, Math.round(n * (dd - d2) / dd)], { pos: true, int: true }),
        P('Beban kerja = ' + n + ' × ' + dd + ' = ' + n * dd + ' hari-orang. Pekerja yang dibutuhkan = ' + n * dd + ' : ' + d2 + ' = ' + tot + ' orang. Tambahan = ' + tot + ' − ' + n + ' = <b>' + ex + ' orang</b>.'));
    },
    function umur(r) {
      var c, y, k, f, S, t = 0;
      do { c = r.int(8, 20); y = r.int(2, 6); k = r.pick([3, 4]); f = k * (c - y) + y; S = f + c; } while ((f - c < 20 || f > 62) && t++ < 100);
      var N = r.pick(NAMA);
      return item('cerita', P(y + ' tahun yang lalu, umur ayah ' + k + ' kali umur ' + N + '. Jika jumlah umur mereka sekarang ' + S + ' tahun, umur ' + N + ' sekarang adalah … tahun.'),
        numOpts(r, c, [Math.round(S / (k + 1)), c + y, c - y, c + 2, c - 2], { pos: true, int: true }),
        P('Misal umur ' + N + ' sekarang x, maka umur ayah ' + S + ' − x. ' + y + ' tahun lalu: (' + S + ' − x − ' + y + ') = ' + k + '(x − ' + y + '), sehingga ' + (S - y) + ' − x = ' + k + 'x − ' + k * y + ', lalu ' + (S - y + k * y) + ' = ' + (k + 1) + 'x dan x = <b>' + c + '</b>.'));
    },
    function diskon(r) {
      var X = 50000 * r.int(4, 40), p1 = r.pick([10, 20, 25, 30, 40]), p2 = r.pick([5, 10, 15, 20]), X1 = X * (100 - p1) / 100, fin = X1 * (100 - p2) / 100;
      var barang = r.pick(['tas', 'sepatu', 'jaket', 'kompor', 'kipas angin']);
      return item('cerita', P('Sebuah toko memberi diskon ' + p1 + '% untuk ' + barang + ' seharga ' + rp(X) + ', lalu diskon tambahan ' + p2 + '% dari harga setelah diskon pertama. Harga yang harus dibayar adalah ….'),
        numOpts(r, fin, [X * (100 - p1 - p2) / 100, X1, fin + 10000, fin - 5000, X - X * p2 / 100], { pos: true, int: true, step: 5000, fmt: rp }),
        P('Setelah diskon ' + p1 + '%: ' + rp(X) + ' × ' + (100 - p1) + '% = ' + rp(X1) + '. Setelah diskon ' + p2 + '%: ' + rp(X1) + ' × ' + (100 - p2) + '% = <b>' + rp(fin) + '</b>. Diskon bertingkat tidak sama dengan diskon ' + (p1 + p2) + '% sekaligus.'));
    },
    function hargaBeli(r) {
      var p = r.pick([10, 20, 25, 40, 50]), B = 10000 * r.int(5, 60), J = B * (100 + p) / 100;
      return item('cerita', P('Seorang pedagang menjual sepeda seharga ' + rp(J) + ' dan memperoleh keuntungan ' + p + '% dari harga beli. Harga beli sepeda tersebut adalah ….'),
        numOpts(r, B, [J * (100 - p) / 100, J - p * 10000, B + 50000, B - 25000, J * 100 / (100 + p) + 10000], { pos: true, int: true, step: 10000, fmt: rp }),
        P('Harga jual = (100% + ' + p + '%) × harga beli. Harga beli = ' + rp(J) + ' × 100/' + (100 + p) + ' = <b>' + rp(B) + '</b>.'));
    },
    function bagiUang(r) {
      var ratios = [[2, 3, 5], [1, 2, 4], [3, 4, 5], [2, 5, 7], [1, 3, 4], [4, 5, 6], [2, 3, 7]], R = r.shuffle(r.pick(ratios).slice()), sum = R[0] + R[1] + R[2], unit = 5000 * r.int(4, 40), T = sum * unit;
      var mx = Math.max.apply(null, R), mn = Math.min.apply(null, R), ans = (mx - mn) * unit;
      return item('cerita', P('Uang ' + rp(T) + ' dibagikan kepada Ani, Budi, dan Citra dengan perbandingan ' + R.join(' : ') + '. Selisih bagian terbesar dan terkecil adalah ….'),
        numOpts(r, ans, [mx * unit, mn * unit, (mx - mn) * unit * 2, ans + unit, ans - unit], { pos: true, int: true, step: unit, fmt: rp }),
        P('Jumlah perbandingan ' + R.join(' + ') + ' = ' + sum + '. Satu bagian = ' + rp(T) + ' : ' + sum + ' = ' + rp(unit) + '. Selisih = (' + mx + ' − ' + mn + ') × ' + rp(unit) + ' = <b>' + rp(ans) + '</b>.'));
    },
    function rataRataBaru(r) {
      var n, m, k, ans, t = 0;
      do { n = r.int(8, 30); m = r.int(65, 82); k = r.pick([1, 2]); ans = m + k * (n + 1); } while (ans > 100 && t++ < 60);
      return item('cerita', P('Rata-rata nilai ' + n + ' siswa adalah ' + m + '. Setelah seorang siswa baru ikut ujian susulan, rata-rata nilai seluruhnya menjadi ' + (m + k) + '. Nilai siswa baru tersebut adalah ….'),
        numOpts(r, ans, [m + k, m + k * n, ans - k, ans + k, ans + 2], { pos: true, int: true }),
        P('Jumlah nilai awal = ' + n + ' × ' + m + ' = ' + n * m + '. Jumlah nilai akhir = ' + (n + 1) + ' × ' + (m + k) + ' = ' + (n + 1) * (m + k) + '. Nilai siswa baru = ' + (n + 1) * (m + k) + ' − ' + n * m + ' = <b>' + ans + '</b>.'));
    },
    function skalaPeta(r) {
      var S = r.pick([50000, 100000, 200000, 250000, 500000, 1500000, 2000000]), d = r.pick([2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7.5, 8, 12]), ans = r4(d * S / 100000);
      return item('cerita', P('Jarak dua kota pada peta berskala 1 : ' + F(S) + ' adalah ' + F(d) + ' cm. Jarak sebenarnya kedua kota tersebut adalah … km.'),
        numOpts(r, ans, [ans * 10, ans / 10, ans * 100, ans + 1, ans + 0.5], { pos: true, step: 1 }),
        P('Jarak sebenarnya = ' + F(d) + ' × ' + F(S) + ' cm = ' + F(d * S) + ' cm. Karena 1 km = 100.000 cm, jaraknya <b>' + F(ans) + ' km</b>.'));
    },
    function bungaTunggal(r) {
      var M, pr, tm, bunga, t = 0;
      do { M = r.pick([1200000, 1500000, 2000000, 2400000, 3000000, 3600000, 4800000, 6000000]); pr = r.pick([4, 5, 6, 8, 9, 10, 12]); tm = r.pick([3, 4, 6, 8, 9, 10, 18]); bunga = M * pr / 100 * tm / 12; } while (!Number.isInteger(bunga) && t++ < 80);
      var ans = M + bunga, N = r.pick(['Pak Hadi', 'Bu Ratna', 'Mas Joko', 'Kak Mira']);
      return item('cerita', P(N + ' menabung ' + rp(M) + ' di koperasi dengan bunga tunggal ' + pr + '% per tahun. Besar tabungan ' + N + ' setelah ' + tm + ' bulan adalah ….'),
        numOpts(r, ans, [M + M * pr / 100, bunga, ans + 10000, M + bunga * 2, ans - 20000], { pos: true, int: true, step: 10000, fmt: rp }),
        P('Bunga = ' + rp(M) + ' × ' + pr + '% × ' + tm + '/12 = ' + rp(bunga) + '. Tabungan akhir = ' + rp(M) + ' + ' + rp(bunga) + ' = <b>' + rp(ans) + '</b>.'));
    },
    function naikTurun(r) {
      var c = r.pick([[20, 25], [25, 20], [10, 10], [50, 20], [20, 20], [25, 40], [40, 25], [60, 25], [50, 50], [30, 10]]), p = c[0], q = c[1], fin = r4((100 + p) * (100 - q) / 100), net = r4(fin - 100);
      var desc = function (v) { return v === 0 ? 'tetap (sama dengan harga awal)' : v > 0 ? 'naik ' + F(v) + '%' : 'turun ' + F(-v) + '%'; };
      var opt = pick5(r, net, [p - q, q - p, -net, net === 0 ? 5 : 0, net + 5, net - 5], desc, k6, function (g) { return net + g; });
      return item('cerita', P('Harga sebuah barang dinaikkan ' + p + '%, kemudian diturunkan ' + q + '% dari harga setelah kenaikan. Dibandingkan harga awal, harga akhir barang tersebut ….'), opt,
        P('Misal harga awal 100. Setelah naik ' + p + '% menjadi ' + (100 + p) + '. Setelah turun ' + q + '%: ' + (100 + p) + ' × ' + (100 - q) + '% = ' + F(fin) + '. Jadi harga akhir <b>' + desc(net) + '</b>.'));
    }
  ];

  /* ===================== SILOGISME ===================== */
  var TRIP = [
    ['rajin berolahraga', 'memiliki daya tahan tubuh yang baik', 'bugar saat bekerja'],
    ['mengikuti pelatihan dasar', 'memperoleh sertifikat', 'dapat mengajukan kenaikan jabatan'],
    ['gemar membaca', 'memiliki wawasan luas', 'mudah menulis laporan'],
    ['lulus seleksi administrasi', 'mendapat kartu ujian', 'mengikuti SKD'],
    ['menabung setiap bulan', 'memiliki dana darurat', 'tenang menghadapi keadaan mendesak'],
    ['menguasai bahasa asing', 'ditugaskan ke luar negeri', 'mendapat uang harian perjalanan'],
    ['bekerja di bagian pelayanan', 'mengikuti pelatihan komunikasi', 'melayani pengunjung dengan ramah'],
    ['memiliki SIM A', 'boleh mengemudikan mobil dinas', 'mengikuti uji keselamatan berkendara'],
    ['menanam padi varietas unggul', 'panen lebih cepat', 'mendapat harga jual lebih baik'],
    ['tinggal di dekat sungai', 'mengikuti simulasi banjir', 'memahami jalur evakuasi'],
    ['menjadi anggota koperasi', 'berhak atas sisa hasil usaha', 'menghadiri rapat anggota tahunan'],
    ['berprestasi di sekolah', 'mendapat beasiswa', 'mengikuti program pertukaran pelajar'],
    ['memahami SOP', 'menyelesaikan tugas tepat waktu', 'mendapat penilaian kinerja baik']
  ];
  var SUBJ = ['pegawai Dinas Kominfo', 'peserta pelatihan itu', 'warga Desa Sukamaju', 'siswa kelas XII', 'karyawan pabrik tersebut', 'anggota karang taruna', 'mahasiswa semester akhir', 'petani di Kecamatan Tanjung', 'peserta seleksi tahun ini', 'staf bagian umum'];
  var TDK = 'Tidak dapat ditarik kesimpulan yang pasti.';
  function silogisme(r) {
    var T = r.pick(TRIP), p1 = T[0], p2 = T[1], p3 = T[2], S = r.pick(SUBJ), N = r.pick(NAMA);
    var f = r.pick(['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'f13']);
    var prem = [], ans, ds, pb, ask = 'Kesimpulan yang tepat dari pernyataan-pernyataan tersebut adalah ….', jika = function (a, b) { return 'Jika ' + N + ' ' + a + ', maka ia ' + b + '.'; };
    switch (f) {
      case 'f1': prem = ['Semua ' + S + ' ' + p1 + '.', 'Semua orang yang ' + p1 + ' ' + p2 + '.']; ans = 'Semua ' + S + ' ' + p2 + '.';
        ds = ['Sebagian ' + S + ' tidak ' + p2 + '.', 'Semua orang yang ' + p2 + ' adalah ' + S + '.', 'Sebagian ' + S + ' tidak ' + p1 + '.', TDK, 'Semua ' + S + ' tidak ' + p2 + '.'];
        pb = 'Semua ' + S + ' termasuk orang yang ' + p1 + ', dan semua orang yang ' + p1 + ' pasti ' + p2 + '. Jadi <b>semua ' + S + ' ' + p2 + '</b>.'; break;
      case 'f2': prem = ['Semua orang yang ' + p1 + ' ' + p2 + '.', 'Sebagian ' + S + ' ' + p1 + '.']; ans = 'Sebagian ' + S + ' ' + p2 + '.';
        ds = ['Semua ' + S + ' ' + p2 + '.', 'Sebagian ' + S + ' tidak ' + p2 + '.', 'Semua orang yang ' + p2 + ' adalah ' + S + '.', TDK, 'Semua ' + S + ' ' + p1 + '.'];
        pb = 'Sebagian ' + S + ' termasuk orang yang ' + p1 + ', dan setiap orang yang ' + p1 + ' pasti ' + p2 + '. Jadi <b>sebagian ' + S + ' ' + p2 + '</b>. Kelompok lainnya tidak diketahui.'; break;
      case 'f3': prem = ['Semua orang yang ' + p1 + ' ' + p2 + '.', 'Sebagian ' + S + ' tidak ' + p2 + '.']; ans = 'Sebagian ' + S + ' tidak ' + p1 + '.';
        ds = ['Sebagian ' + S + ' ' + p1 + '.', 'Semua ' + S + ' tidak ' + p1 + '.', 'Semua ' + S + ' ' + p2 + '.', TDK, 'Sebagian ' + S + ' ' + p1 + ' tetapi tidak ' + p2 + '.'];
        pb = 'Setiap orang yang ' + p1 + ' pasti ' + p2 + '. Mereka yang tidak ' + p2 + ' pasti tidak ' + p1 + '. Karena sebagian ' + S + ' tidak ' + p2 + ', maka <b>sebagian ' + S + ' tidak ' + p1 + '</b>.'; break;
      case 'f4': prem = ['Semua orang yang ' + p1 + ' tidak ' + p2 + '.', 'Semua ' + S + ' ' + p1 + '.']; ans = 'Semua ' + S + ' tidak ' + p2 + '.';
        ds = ['Sebagian ' + S + ' ' + p2 + '.', 'Semua ' + S + ' ' + p2 + '.', 'Semua orang yang tidak ' + p2 + ' adalah ' + S + '.', TDK, 'Sebagian ' + S + ' tidak ' + p1 + '.'];
        pb = 'Semua ' + S + ' ' + p1 + ', sedangkan semua yang ' + p1 + ' tidak ' + p2 + '. Jadi <b>semua ' + S + ' tidak ' + p2 + '</b>.'; break;
      case 'f5': prem = ['Semua orang yang ' + p1 + ' tidak ' + p2 + '.', 'Sebagian ' + S + ' ' + p1 + '.']; ans = 'Sebagian ' + S + ' tidak ' + p2 + '.';
        ds = ['Semua ' + S + ' tidak ' + p2 + '.', 'Sebagian ' + S + ' ' + p2 + '.', 'Semua ' + S + ' ' + p1 + '.', TDK, 'Semua orang yang tidak ' + p2 + ' adalah ' + S + '.'];
        pb = 'Sebagian ' + S + ' ' + p1 + ', dan setiap orang yang ' + p1 + ' tidak ' + p2 + '. Jadi <b>sebagian ' + S + ' tidak ' + p2 + '</b>.'; break;
      case 'f6': prem = [jika(p1, p2), N + ' ' + p1 + '.']; ans = N + ' ' + p2 + '.';
        ds = [N + ' tidak ' + p2 + '.', N + ' tidak ' + p1 + '.', 'Jika ' + N + ' ' + p2 + ', maka ia ' + p1 + '.', TDK, N + ' ' + p1 + ' tetapi tidak ' + p2 + '.'];
        pb = 'Pola modus ponens: jika p maka q; p benar; maka q benar. Jadi <b>' + N + ' ' + p2 + '</b>.'; break;
      case 'f7': prem = [jika(p1, p2), N + ' tidak ' + p2 + '.']; ans = N + ' tidak ' + p1 + '.';
        ds = [N + ' ' + p1 + '.', N + ' ' + p2 + '.', TDK, 'Jika ' + N + ' tidak ' + p1 + ', maka ia tidak ' + p2 + '.', N + ' ' + p1 + ' dan tidak ' + p2 + '.'];
        pb = 'Pola modus tollens: jika p maka q; q salah; maka p salah. Jadi <b>' + N + ' tidak ' + p1 + '</b>.'; break;
      case 'f8': prem = [jika(p1, p2), jika(p2, p3)]; ans = 'Jika ' + N + ' ' + p1 + ', maka ia ' + p3 + '.';
        ds = ['Jika ' + N + ' ' + p3 + ', maka ia ' + p1 + '.', 'Jika ' + N + ' tidak ' + p1 + ', maka ia tidak ' + p3 + '.', N + ' ' + p1 + ' dan ' + p3 + '.', TDK, 'Jika ' + N + ' tidak ' + p3 + ', maka ia ' + p1 + '.'];
        pb = 'Pola silogisme hipotetis: jika p maka q, jika q maka r, sehingga jika p maka r. Jadi <b>jika ' + N + ' ' + p1 + ', maka ia ' + p3 + '</b>.'; break;
      case 'f9': prem = [jika(p1, p2), jika(p2, p3), N + ' tidak ' + p3 + '.']; ans = N + ' tidak ' + p1 + '.';
        ds = [N + ' ' + p1 + '.', N + ' ' + p2 + '.', N + ' tidak ' + p2 + ' tetapi ' + p1 + '.', TDK, N + ' ' + p1 + ' dan ' + p2 + '.'];
        pb = 'Dua premis pertama menghasilkan: jika ' + N + ' ' + p1 + ', maka ia ' + p3 + '. Karena ' + N + ' tidak ' + p3 + ', dengan modus tollens <b>' + N + ' tidak ' + p1 + '</b>.'; break;
      case 'f10': prem = [N + ' ' + p1 + ' atau ' + N + ' ' + p2 + '.', N + ' tidak ' + p1 + '.']; ans = N + ' ' + p2 + '.';
        ds = [N + ' tidak ' + p2 + '.', N + ' ' + p1 + '.', N + ' tidak ' + p1 + ' dan tidak ' + p2 + '.', TDK, N + ' ' + p1 + ' dan ' + p2 + '.'];
        pb = 'Pola silogisme disjungtif: p atau q; p salah; maka q benar. Jadi <b>' + N + ' ' + p2 + '</b>.'; break;
      case 'f11': prem = [jika(p1, p2), N + ' ' + p2 + '.']; ans = TDK;
        ds = [N + ' ' + p1 + '.', N + ' tidak ' + p1 + '.', N + ' tidak ' + p2 + '.', 'Jika ' + N + ' ' + p2 + ', maka ia ' + p1 + '.', N + ' ' + p1 + ' dan ' + p2 + '.'];
        pb = 'Premis kedua membenarkan akibatnya (' + p2 + '), bukan sebabnya. Orang yang ' + p2 + ' belum tentu ' + p1 + ', jadi <b>tidak dapat ditarik kesimpulan yang pasti</b> tentang ' + N + '.'; break;
      case 'f12':
        var disj = r.chance(0.4); ask = 'Pernyataan yang setara (ekuivalen) dengan pernyataan tersebut adalah ….'; prem = [jika(p1, p2)];
        ans = disj ? N + ' tidak ' + p1 + ' atau ia ' + p2 + '.' : 'Jika ' + N + ' tidak ' + p2 + ', maka ia tidak ' + p1 + '.';
        ds = ['Jika ' + N + ' ' + p2 + ', maka ia ' + p1 + '.', 'Jika ' + N + ' tidak ' + p1 + ', maka ia tidak ' + p2 + '.', N + ' ' + p1 + ' dan ia tidak ' + p2 + '.', N + ' ' + p1 + ' dan ia ' + p2 + '.', N + ' tidak ' + p1 + ' dan ia tidak ' + p2 + '.'];
        pb = '"Jika p maka q" setara dengan "jika tidak q maka tidak p" (kontraposisi) dan dengan "tidak p atau q". Jadi jawabannya <b>' + ans.replace(/\.$/, '') + '</b>.'; break;
      default:
        ask = 'Ingkaran (negasi) dari pernyataan tersebut adalah ….'; prem = [jika(p1, p2)]; ans = N + ' ' + p1 + ' dan ia tidak ' + p2 + '.';
        ds = ['Jika ' + N + ' tidak ' + p1 + ', maka ia tidak ' + p2 + '.', N + ' tidak ' + p1 + ' dan ia ' + p2 + '.', 'Jika ' + N + ' ' + p2 + ', maka ia ' + p1 + '.', N + ' tidak ' + p1 + ' atau ia ' + p2 + '.', 'Jika ' + N + ' tidak ' + p2 + ', maka ia tidak ' + p1 + '.'];
        pb = 'Ingkaran dari "jika p maka q" adalah "p dan tidak q". Jadi <b>' + ans.replace(/\.$/, '') + '</b>.';
    }
    var opt = pick5(r, ans, r.shuffle(ds.slice()), esc);
    return item('silogisme', prem.map(function (s) { return P(esc(s)); }).join('') + P(ask), opt, P(pb));
  }

  /* ===================== FIGURAL ===================== */
  var GLYPH = {
    L: '-18,-30 -4,-30 -4,16 22,16 22,30 -18,30',
    F: '-16,-30 20,-30 20,-18 -4,-18 -4,-4 12,-4 12,8 -4,8 -4,30 -16,30',
    B: '-20,-30 -12,-30 22,-17 -12,-4 -12,30 -20,30',
    S: '-20,-28 -20,28 16,28'
  };
  var BG = '<rect x="2" y="2" width="96" height="96" rx="6" class="fig-bg"/>';
  function norm(a) { return ((a % 360) + 360) % 360; }
  function stKey(s) { return [s.g, s.m, norm(s.r), s.f, s.d, s.n].join('|'); }
  function fig(s) {
    var h = '<svg viewBox="0 0 100 100" class="fig" aria-hidden="true">' + BG;
    h += '<g transform="translate(50 50) rotate(' + norm(s.r) + ') scale(' + (s.m ? -0.88 : 0.88) + ' 0.88)"><polygon points="' + GLYPH[s.g] + '" class="' + (s.f ? 'fs' : 'fo') + '"/></g>';
    if (s.d >= 0) { var c = [[16, 16], [84, 16], [84, 84], [16, 84]][s.d]; h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="6" class="fd"/>'; }
    for (var i = 0; i < s.n; i++) h += '<circle cx="' + (50 + (i - (s.n - 1) / 2) * 9) + '" cy="92" r="3" class="fd"/>';
    return h + '</svg>';
  }
  function figQ() { return '<span class="fig fig-q" aria-label="tanda tanya">?</span>'; }
  function rotDesc(t) { return t > 0 ? 'berputar ' + t + '° searah jarum jam' : 'berputar ' + (-t) + '° berlawanan arah jarum jam'; }
  function figOpts(r, ans, alts) {
    return pick5(r, ans, r.shuffle(alts.filter(function (a) { return a.n >= 0; })), fig, stKey, function () { var a = clone(ans); a.r = ans.r + 45 * r.int(1, 7); a.m = r.int(0, 1); return a; });
  }
  function clone(s) { return { g: s.g, m: s.m, r: s.r, f: s.f, d: s.d, n: s.n }; }
  function mod(s, ch) { var c = clone(s); for (var k in ch) c[k] = ch[k]; return c; }
  var GKEYS = ['L', 'F', 'B', 'S'];

  function serial(r) {
    var g = r.pick(GKEYS), th = r.pick([45, 90, 135, -45, -90]), base = { g: g, m: r.int(0, 1), r: 45 * r.int(0, 7), f: r.int(0, 1), d: -1, n: 0 };
    var rule = r.pick(['fill', 'dot', 'count', 'none', 'fill', 'dot']), dir = r.pick([1, -1]), d0 = r.int(0, 3), n0 = r.int(1, 2);
    var at = function (i) { return { g: g, m: base.m, r: base.r + th * i, f: rule === 'fill' ? (base.f + i) % 2 : base.f, d: rule === 'dot' ? ((d0 + dir * i) % 4 + 4) % 4 : -1, n: rule === 'count' ? n0 + i : 0 }; };
    var ans = at(4), alts = [mod(ans, { r: ans.r + th }), mod(ans, { r: ans.r - th }), mod(ans, { m: 1 - ans.m }), mod(ans, { r: ans.r + 180 })];
    if (rule === 'fill') alts.push(mod(ans, { f: 1 - ans.f }), mod(ans, { f: 1 - ans.f, r: ans.r + th }));
    if (rule === 'dot') alts.push(mod(ans, { d: (ans.d + 1) % 4 }), mod(ans, { d: (ans.d + 3) % 4 }), mod(ans, { d: (ans.d + 2) % 4 }));
    if (rule === 'count') alts.push(mod(ans, { n: ans.n + 1 }), mod(ans, { n: ans.n - 1 }));
    var desc = 'Bangun ' + rotDesc(th) + ' pada setiap langkah' + (rule === 'fill' ? ', dan warnanya bergantian hitam dan putih' : rule === 'dot' ? ', dan titik besar berpindah satu sudut ' + (dir > 0 ? 'searah' : 'berlawanan arah') + ' jarum jam' : rule === 'count' ? ', dan jumlah titik kecil di bawah bertambah satu' : '') + '.';
    return item('serial', P('Perhatikan rangkaian gambar berikut.') + '<div class="figrow">' + [0, 1, 2, 3].map(function (i) { return fig(at(i)); }).join('') + figQ() + '</div>' + P('Gambar yang tepat untuk menggantikan tanda tanya adalah ….'),
      figOpts(r, ans, alts), P(desc + ' Gambar kelima mengikuti pola yang sama.'), { fig: true });
  }

  var TRANS = [
    { d: 'diputar 90° searah jarum jam', f: function (s) { return mod(s, { r: s.r + 90 }); } },
    { d: 'diputar 90° berlawanan arah jarum jam', f: function (s) { return mod(s, { r: s.r - 90 }); } },
    { d: 'diputar 180°', f: function (s) { return mod(s, { r: s.r + 180 }); } },
    { d: 'dicerminkan terhadap garis tegak (kiri jadi kanan)', f: function (s) { return mod(s, { m: 1 - s.m, r: -s.r }); } },
    { d: 'dicerminkan terhadap garis mendatar (atas jadi bawah)', f: function (s) { return mod(s, { m: 1 - s.m, r: 180 - s.r }); } },
    { d: 'diputar 90° searah jarum jam lalu warnanya dibalik', f: function (s) { return mod(s, { r: s.r + 90, f: 1 - s.f }); } },
    { d: 'dicerminkan kiri-kanan lalu warnanya dibalik', f: function (s) { return mod(s, { m: 1 - s.m, r: -s.r, f: 1 - s.f }); } },
    { d: 'diputar 45° searah jarum jam', f: function (s) { return mod(s, { r: s.r + 45 }); } },
    { d: 'diputar 135° berlawanan arah jarum jam', f: function (s) { return mod(s, { r: s.r - 135 }); } }
  ];
  function analogi(r) {
    var gs = r.shuffle(GKEYS.slice()), T = r.pick(TRANS);
    var A = { g: gs[0], m: r.int(0, 1), r: 45 * r.int(0, 7), f: r.int(0, 1), d: -1, n: 0 }, C = { g: gs[1], m: r.int(0, 1), r: 45 * r.int(0, 7), f: r.int(0, 1), d: -1, n: 0 };
    var ans = T.f(C), alts = TRANS.filter(function (t) { return t !== T; }).map(function (t) { return t.f(C); });
    alts.unshift(clone(C));
    return item('analogi', P('Hubungan gambar pertama dengan gambar kedua sama dengan hubungan gambar ketiga dengan gambar keempat.') +
      '<div class="figrow">' + fig(A) + '<span class="figop">:</span>' + fig(T.f(A)) + '<span class="figop">=</span>' + fig(C) + '<span class="figop">:</span>' + figQ() + '</div>' + P('Gambar yang tepat untuk menggantikan tanda tanya adalah ….'),
      figOpts(r, ans, alts), P('Gambar kedua adalah gambar pertama yang ' + T.d + '. Perlakuan yang sama diterapkan pada gambar ketiga.'), { fig: true });
  }

  var SHP = {
    o: function (x, y, s, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + s + '" class="' + c + '"/>'; },
    k: function (x, y, s, c) { return '<rect x="' + (x - s) + '" y="' + (y - s) + '" width="' + 2 * s + '" height="' + 2 * s + '" class="' + c + '"/>'; },
    t: function (x, y, s, c) { return '<polygon points="' + x + ',' + (y - s) + ' ' + (x + s) + ',' + (y + s * 0.85) + ' ' + (x - s) + ',' + (y + s * 0.85) + '" class="' + c + '"/>'; },
    b: function (x, y, s, c) { return '<polygon points="' + x + ',' + (y - s) + ' ' + (x + s) + ',' + y + ' ' + x + ',' + (y + s) + ' ' + (x - s) + ',' + y + '" class="' + c + '"/>'; }
  };
  var SHPNAMA = { o: 'lingkaran', k: 'persegi', t: 'segitiga', b: 'belah ketupat' };
  function shapeCell(c) {
    var pos = { 1: [[50, 50]], 2: [[30, 50], [70, 50]], 3: [[50, 28], [28, 70], [72, 70]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]] }[c.n], sz = c.n === 1 ? 20 : 12;
    return '<svg viewBox="0 0 100 100" class="fig" aria-hidden="true">' + BG + pos.map(function (p) { return SHP[c.s](p[0], p[1], sz, c.f ? 'fs' : 'fo'); }).join('') + '</svg>';
  }
  var SEG = { H: [14, 50, 86, 50], V: [50, 14, 50, 86], D1: [14, 14, 86, 86], D2: [86, 14, 14, 86], T: [14, 28, 86, 28], B: [14, 72, 86, 72], O: null };
  var SEGK = Object.keys(SEG);
  function lineCell(set) {
    var h = '<svg viewBox="0 0 100 100" class="fig" aria-hidden="true">' + BG;
    SEGK.forEach(function (k) { if (set.indexOf(k) < 0) return; if (k === 'O') h += '<circle cx="50" cy="50" r="13" class="fo"/>'; else { var s = SEG[k]; h += '<line x1="' + s[0] + '" y1="' + s[1] + '" x2="' + s[2] + '" y2="' + s[3] + '" class="fl"/>'; } });
    return h + '</svg>';
  }
  function grid(cells) { return '<div class="figgrid">' + cells.join('') + figQ() + '</div>'; }
  var MATRIKS = [
    function bentukJumlah(r) {
      var sh = r.shuffle(['o', 'k', 't', 'b']).slice(0, 3), rows = r.shuffle([0, 1, 2]), fills = [r.int(0, 1), r.int(0, 1), r.int(0, 1)];
      var cell = function (i, j) { return { s: sh[(rows[i] + j) % 3], n: j + 1, f: fills[i] }; };
      var cells = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (!(i === 2 && j === 2)) cells.push(shapeCell(cell(i, j)));
      var ans = cell(2, 2), ck = function (c) { return c.s + c.n + c.f; };
      var alts = sh.filter(function (s) { return s !== ans.s; }).map(function (s) { return { s: s, n: 3, f: ans.f }; }).concat([{ s: ans.s, n: 2, f: ans.f }, { s: ans.s, n: 3, f: 1 - ans.f }, { s: ans.s, n: 1, f: ans.f }, { s: ans.s, n: 4, f: ans.f }]);
      return item('matriks', P('Perhatikan susunan gambar berikut.') + grid(cells) + P('Gambar yang tepat untuk mengisi tanda tanya adalah ….'),
        pick5(r, ans, r.shuffle(alts), shapeCell, ck), P('Setiap baris dan kolom memuat ' + sh.map(function (s) { return SHPNAMA[s]; }).join(', ') + ' masing-masing satu kali. Jumlah bangun pada kolom pertama, kedua, dan ketiga berturut-turut 1, 2, dan 3, sedangkan warna bangun mengikuti barisnya. Jadi tanda tanya diisi <b>3 ' + SHPNAMA[ans.s] + ' ' + (ans.f ? 'hitam' : 'putih') + '</b>.'), { fig: true });
    },
    function rotasi(r) {
      var g = r.pick(GKEYS), th = r.pick([45, 90, -45, -90]), ph = r.pick([90, 180, -90, 135].filter(function (x) { return x !== th; })), m = r.int(0, 1), f = r.int(0, 1), r0 = 45 * r.int(0, 7);
      var st = function (i, j) { return { g: g, m: m, r: r0 + i * ph + j * th, f: f, d: -1, n: 0 }; };
      var cells = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (!(i === 2 && j === 2)) cells.push(fig(st(i, j)));
      var ans = st(2, 2), alts = [mod(ans, { r: ans.r + th }), mod(ans, { r: ans.r - th }), mod(ans, { r: ans.r + ph }), mod(ans, { m: 1 - m }), mod(ans, { r: ans.r + 180 }), mod(ans, { f: 1 - f })];
      return item('matriks', P('Perhatikan susunan gambar berikut.') + grid(cells) + P('Gambar yang tepat untuk mengisi tanda tanya adalah ….'),
        figOpts(r, ans, alts), P('Dari kolom ke kolom, bangun ' + rotDesc(th) + '. Baris berikutnya diawali bangun dari baris sebelumnya yang ' + rotDesc(ph) + '. Gambar terakhir pada baris ketiga mengikuti kedua aturan tersebut.'), { fig: true });
    },
    function garisXor(r) {
      var rand = function () { var k = r.shuffle(SEGK.slice()).slice(0, r.int(1, 3)); return k; };
      var xor = function (a, b) { return SEGK.filter(function (k) { return (a.indexOf(k) >= 0) !== (b.indexOf(k) >= 0); }); };
      var or = function (a, b) { return SEGK.filter(function (k) { return a.indexOf(k) >= 0 || b.indexOf(k) >= 0; }); };
      var and = function (a, b) { return SEGK.filter(function (k) { return a.indexOf(k) >= 0 && b.indexOf(k) >= 0; }); };
      var rows = [], t = 0;
      for (var i = 0; i < 3; i++) { var a, b, c; do { a = rand(); b = rand(); c = xor(a, b); } while ((c.length === 0 || (i === 2 && and(a, b).length === 0 && r.chance(0.7))) && t++ < 200); rows.push([a, b, c]); }
      var cells = []; rows.forEach(function (rw, ii) { rw.forEach(function (s, jj) { if (!(ii === 2 && jj === 2)) cells.push(lineCell(s)); }); });
      var A = rows[2][0], B = rows[2][1], ans = rows[2][2], key = function (s) { return s.slice().sort().join(',') || '-'; };
      var flip = function (s, k) { return s.indexOf(k) >= 0 ? s.filter(function (x) { return x !== k; }) : s.concat([k]); };
      var alts = [or(A, B), and(A, B), flip(ans, r.pick(SEGK)), flip(ans, r.pick(SEGK)), A, B, flip(or(A, B), r.pick(SEGK))].filter(function (s) { return s.length; });
      return item('matriks', P('Perhatikan susunan gambar berikut.') + grid(cells) + P('Gambar yang tepat untuk mengisi tanda tanya adalah ….'),
        pick5(r, ans, alts, lineCell, key, function () { return flip(ans, r.pick(SEGK)); }), P('Pada setiap baris, gambar ketiga adalah gabungan gambar pertama dan kedua, tetapi garis atau bentuk yang muncul pada keduanya dihilangkan.'), { fig: true });
    }
  ];

  /* ===================== REGISTRI ===================== */
  var GEN = {
    berhitung: function (r) { return r.pick(BERHITUNG)(r); },
    deret: deret,
    perbandingan: function (r) { return r.pick(PERB)(r); },
    cerita: function (r) { return r.pick(CERITA)(r); },
    serial: serial,
    analogi: analogi,
    matriks: function (r) { return r.pick(MATRIKS)(r); },
    silogisme: silogisme
  };
  /* Alat bantu untuk gen2.js */
  SC._H = { F: F, rp: rp, k6: k6, r4: r4, esc: esc, frac: frac, pick5: pick5, numOpts: numOpts, item: item, P: P, NAMA: NAMA, jamStr: jamStr, BG: BG, figQ: figQ };
  SC.GEN = {
    version: VERSION,
    types: Object.keys(GEN),
    make: function (type, seed) {
      var it = GEN[type](Rng(seed >>> 0));
      it.id = VERSION + ':' + type + ':' + (seed >>> 0); it.gen = true; it.fix = true;
      return it;
    },
    fromRef: function (ref) {
      var p = String(ref).split(':');
      if (p[0] !== VERSION || !GEN[p[1]]) return null;
      return this.make(p[1], +p[2]);
    },
    seed: function () {
      if (w.crypto && w.crypto.getRandomValues) { var a = new Uint32Array(1); w.crypto.getRandomValues(a); return a[0]; }
      return Math.floor(Math.random() * 4294967295);
    }
  };
})(window);

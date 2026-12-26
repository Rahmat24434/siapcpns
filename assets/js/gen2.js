/* SiapCPNS — pola soal tambahan (versi g2): hitungan, deret, perbandingan, cerita, analitis, tabel data, dan gambar.
   Paket 1 sampai 6 tetap memakai pola g1 supaya isinya tidak berubah. */
(function (w) {
  'use strict';
  var SC = w.SC, H = SC._H, F = H.F, rp = H.rp, P = H.P, frac = H.frac, item = H.item, numOpts = H.numOpts, pick5 = H.pick5, r4 = H.r4, k6 = H.k6, esc = H.esc;
  var VERSI = 'g2';
  function fpb(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function kpk(a, b) { return a / fpb(a, b) * b; }
  function sed(n, d) { var g = fpb(n, d); return [n / g, d / g]; }
  function pec(f) { return f[1] === 1 ? F(f[0]) : frac(F(f[0]), F(f[1])); }
  function teksOpsi(r, benar, salah) { return pick5(r, benar, r.shuffle(salah.slice()), function (x) { return x; }); }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  var ORANG = ['Adi', 'Beni', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hana', 'Indra', 'Joko', 'Kirana', 'Laras', 'Maya', 'Nadia', 'Oki', 'Putri', 'Raka', 'Sinta', 'Tono', 'Umar', 'Vina', 'Wawan', 'Yuni', 'Zaki'];

  /* ===================== BERHITUNG ===================== */
  var BERHITUNG = [
    function kpkFpb(r) {
      var g = r.pick([4, 6, 8, 12, 14, 15, 18]), x = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7]]), a = g * x[0], b = g * x[1], K = kpk(a, b), T = fpb(a, b), ans = K + T;
      return item('berhitung', P('KPK dari ' + a + ' dan ' + b + ' ditambah FPB kedua bilangan itu adalah ….'),
        numOpts(r, ans, [K, K - T, a * b, a + b, ans + g, K + 2 * T], { pos: true, int: true }),
        P(a + ' = ' + g + ' × ' + x[0] + ' dan ' + b + ' = ' + g + ' × ' + x[1] + '. FPB = ' + T + ' dan KPK = ' + g + ' × ' + x[0] + ' × ' + x[1] + ' = ' + F(K) + '. Jumlahnya <b>' + F(ans) + '</b>.'));
    },
    function pangkatSama(r) {
      var b = r.pick([2, 2, 3, 5]), m = r.int(3, 6), n = r.int(2, 5), hasil = b === 2 ? r.int(2, 5) : b === 3 ? r.int(1, 3) : r.int(1, 2), k = m + n - hasil, ans = Math.pow(b, hasil);
      return item('berhitung', P('Hasil dari (' + b + '<sup>' + m + '</sup> × ' + b + '<sup>' + n + '</sup>) : ' + b + '<sup>' + k + '</sup> adalah ….'),
        numOpts(r, ans, [Math.pow(b, hasil + 1), Math.pow(b, hasil - 1), b * hasil, ans + b, ans - 1, Math.pow(b, hasil + 2)], { pos: true, int: true }),
        P('Pangkat dijumlahkan saat dikali dan dikurangkan saat dibagi: ' + b + '<sup>' + m + ' + ' + n + ' − ' + k + '</sup> = ' + b + '<sup>' + hasil + '</sup> = <b>' + F(ans) + '</b>.'));
    },
    function kurung(r) {
      var a = r.int(3, 9), b = r.int(6, 25), c = r.int(4, 20), e = r.int(3, 9), q = r.int(4, 15), d = e * q, ans = a * (b + c) - q;
      return item('berhitung', P(a + ' × (' + b + ' + ' + c + ') − ' + d + ' : ' + e + ' = ….'),
        numOpts(r, ans, [a * b + c - q, r4((a * (b + c) - d) / e), a * (b + c) + q, ans + 10, ans - a, ans + q], { pos: true, int: true }),
        P('Selesaikan isi kurung, lalu kali dan bagi: ' + a + ' × ' + (b + c) + ' = ' + F(a * (b + c)) + ' dan ' + d + ' : ' + e + ' = ' + q + '. Jadi ' + F(a * (b + c)) + ' − ' + q + ' = <b>' + F(ans) + '</b>.'));
    },
    function operasiBaru(r) {
      var a = r.int(2, 7), b = r.int(2, 6), t = r.pick([
        ['a ⊕ b = 2a + b²', 2 * a + b * b, '2 × ' + a + ' + ' + b + '²', 2 * b + a * a],
        ['a ⊕ b = a² − 2b', a * a - 2 * b, a + '² − 2 × ' + b, b * b - 2 * a],
        ['a ⊕ b = 3a − b', 3 * a - b, '3 × ' + a + ' − ' + b, 3 * b - a],
        ['a ⊕ b = ab + a + b', a * b + a + b, a + ' × ' + b + ' + ' + a + ' + ' + b, a * b],
        ['a ⊕ b = (a + b)²', (a + b) * (a + b), '(' + a + ' + ' + b + ')²', a * a + b * b]]);
      return item('berhitung', P('Sebuah operasi ditentukan sebagai ' + t[0] + '. Nilai dari ' + a + ' ⊕ ' + b + ' adalah ….'),
        numOpts(r, t[1], [t[3], t[1] + 2, t[1] - 3, t[1] + b, t[1] + 2 * a, a + b], { int: true }),
        P('Ganti a dengan ' + a + ' dan b dengan ' + b + ': ' + t[2] + ' = <b>' + F(t[1]) + '</b>.'));
    },
    function selisihKuadrat(r) {
      var b = r.int(12, 48), s = r.int(2, 9), a = b + s, ans = a * a - b * b;
      return item('berhitung', P('Nilai dari ' + a + '² − ' + b + '² adalah ….'),
        numOpts(r, ans, [s * s, (a + b) * (s + 1), (a + b) * (s - 1), ans + 10, ans - s, a + b], { pos: true, int: true }),
        P('Gunakan a² − b² = (a + b)(a − b): (' + a + ' + ' + b + ') × (' + a + ' − ' + b + ') = ' + (a + b) + ' × ' + s + ' = <b>' + F(ans) + '</b>.'));
    },
    function kaliCepat(r) {
      var t = r.pick([
        function () { var n = 4 * r.int(6, 28); return ['25 × ' + n, 25 * n, '25 × ' + n + ' = 100 × ' + n / 4]; },
        function () { var n = 8 * r.int(4, 16); return ['125 × ' + n, 125 * n, '125 × ' + n + ' = 1.000 × ' + n / 8]; },
        function () { var n = r.int(23, 87); return ['99 × ' + n, 99 * n, '99 × ' + n + ' = 100 × ' + n + ' − ' + n]; },
        function () { var n = 2 * r.int(17, 64); return ['15 × ' + n, 15 * n, '15 × ' + n + ' = 10 × ' + n + ' + 5 × ' + n + ' = ' + F(10 * n) + ' + ' + F(5 * n)]; },
        function () { var n = r.int(12, 45), a = r.int(11, 39), b = 50 - a; return [a + ' × ' + n + ' + ' + b + ' × ' + n, 50 * n, '(' + a + ' + ' + b + ') × ' + n + ' = 50 × ' + n]; }])();
      return item('berhitung', P('Hasil dari ' + t[0] + ' adalah ….'),
        numOpts(r, t[1], [t[1] + 10, t[1] - 10, t[1] + 100, t[1] - 25, t[1] + 25, t[1] - 100], { pos: true, int: true }),
        P('Cara cepat: ' + t[2] + ' = <b>' + F(t[1]) + '</b>.'));
    },
    function jumlahBeruntun(r) {
      var ganjil = r.chance(0.4), n = ganjil ? r.int(8, 20) : 10 * r.int(2, 8), ans = ganjil ? n * n : n * (n + 1) / 2, ak = 2 * n - 1;
      return item('berhitung', P('Hasil dari ' + (ganjil ? '1 + 3 + 5 + … + ' + ak : '1 + 2 + 3 + … + ' + n) + ' adalah ….'),
        numOpts(r, ans, ganjil ? [ak * (ak + 1) / 2, n * (n + 1), (n + 1) * (n + 1), (n - 1) * (n - 1), n * ak] : [n * n / 2, n * (n + 1), n * (n - 1) / 2, ans + n, ans - 10], { pos: true, int: true }),
        P(ganjil ? 'Jumlah n bilangan ganjil pertama adalah n². Banyak sukunya (' + ak + ' + 1) : 2 = ' + n + ', jadi ' + n + '² = <b>' + F(ans) + '</b>.' : 'Jumlah n bilangan asli pertama adalah n(n + 1) : 2 = ' + n + ' × ' + (n + 1) + ' : 2 = <b>' + F(ans) + '</b>.'));
    },
    function pecahanBeruntun(r) {
      var f = r.pick([[[2, 3], [3, 4]], [[3, 5], [5, 8]], [[1, 2], [4, 5]], [[3, 4], [2, 5]], [[2, 7], [7, 9]], [[5, 6], [3, 10]]]), k = r.int(3, 14), d = f[0][1] * f[1][1], N = d * k, ans = f[0][0] * f[1][0] * k, s = N * f[1][0] / f[1][1];
      return item('berhitung', P(frac(f[0][0], f[0][1]) + ' dari ' + frac(f[1][0], f[1][1]) + ' dari ' + F(N) + ' adalah ….'),
        numOpts(r, ans, [s, N * f[0][0] / f[0][1], ans + k, ans * 2, ans - k, s - ans], { pos: true, int: true }),
        P(frac(f[1][0], f[1][1]) + ' × ' + F(N) + ' = ' + F(s) + '. Lalu ' + frac(f[0][0], f[0][1]) + ' × ' + F(s) + ' = <b>' + F(ans) + '</b>.'));
    },
    function akarKali(r) {
      var a = r.pick([4, 9, 16, 25, 36, 49]), b = r.pick([64, 81, 100, 121, 144, 169, 196, 225, 256]), A = Math.sqrt(a), B = Math.sqrt(b), ans = A * B;
      return item('berhitung', P('Nilai dari √(' + a + ' × ' + b + ') adalah ….'),
        numOpts(r, ans, [A + B, ans * 10, ans + A, ans - A, ans / 2, ans + B], { pos: true, int: true }),
        P('√(' + a + ' × ' + b + ') = √' + a + ' × √' + b + ' = ' + A + ' × ' + B + ' = <b>' + F(ans) + '</b>.'));
    },
    function bagiDesimal(r) {
      var q = r.int(12, 90), d = r.pick([0.4, 0.5, 0.12, 0.25, 0.08, 0.6, 0.15]), n = r4(q * d);
      return item('berhitung', P('Hasil dari ' + F(n) + ' : ' + F(d) + ' adalah ….'),
        numOpts(r, q, [q * 10, r4(q / 10), q + 5, q - 4, q + 10, q * 2], { pos: true }),
        P('Kalikan pembilang dan penyebut dengan 100: ' + F(r4(n * 100)) + ' : ' + F(r4(d * 100)) + ' = <b>' + F(q) + '</b>.'));
    },
    function urutPecahan(r) {
      var set = r.pick([[[3, 5], 0.55, 58], [[2, 3], 0.6, 65], [[5, 8], 0.65, 61], [[4, 7], 0.6, 54], [[7, 9], 0.75, 80], [[3, 7], 0.45, 40], [[5, 6], 0.8, 85], [[4, 9], 0.4, 47]]);
      var v = [{ t: frac(set[0][0], set[0][1]), n: set[0][0] / set[0][1] }, { t: F(set[1]), n: set[1] }, { t: set[2] + '%', n: set[2] / 100 }];
      var naik = r.chance(0.6), u = v.slice().sort(function (a, b) { return naik ? a.n - b.n : b.n - a.n; });
      var per = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(function (p) { return p.map(function (i) { return u[i].t; }).join('; '); });
      return item('berhitung', P('Urutan bilangan ' + v.map(function (x) { return x.t; }).join('; ') + ' dari yang ' + (naik ? 'terkecil' : 'terbesar') + ' adalah ….'),
        pick5(r, per[0], r.shuffle(per.slice(1)), function (x) { return x; }),
        P('Ubah semua ke desimal: ' + v.map(function (x) { return x.t + ' ≈ ' + F(Math.round(x.n * 1000) / 1000); }).join(', ') + '. Urutannya <b>' + per[0] + '</b>.'));
    }
  ];

  /* ===================== DERET ===================== */
  var AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function huruf(i) { return AB.charAt(((i % 26) + 26) % 26); }
  function tanyaDeret(r, suku, n, ex, o) {
    var ans = suku[n], last = suku[n - 1], beda = last - suku[n - 2];
    return item('deret', P('Bilangan berikutnya dari deret di bawah ini adalah ….') + '<p class="deret">' + suku.slice(0, n).map(F).join(', ') + ', …</p>',
      numOpts(r, ans, [last + beda, ans + 1, ans - 1, ans + beda, ans - 2, ans + 3].concat(o || []), { int: Number.isInteger(ans) }), P(ex + ' Jadi suku berikutnya adalah <b>' + F(ans) + '</b>.'));
  }
  function tanyaHuruf(r, suku, n, ex, geser) {
    var ans = suku[n];
    return item('deret', P('Huruf berikutnya dari deret di bawah ini adalah ….') + '<p class="deret">' + suku.slice(0, n).join(', ') + ', …</p>',
      pick5(r, ans, r.shuffle([1, -1, 2, -2, 3].map(function (g) { return geser(g); })), function (x) { return x; }), P(ex + ' Jadi huruf berikutnya adalah <b>' + ans + '</b>. Ingat urutan A = 1, E = 5, J = 10, O = 15, T = 20, Z = 26.'));
  }
  var DERET = [
    function hurufLompat(r) {
      var a = r.int(0, 5), d = r.int(2, 4), i, t = []; for (i = 0; i < 8; i++) t.push(a + i * d);
      var n = 5; return tanyaHuruf(r, t.map(huruf), n, 'Setiap huruf melompat ' + d + ' langkah ke depan.', function (g) { return huruf(t[n] + g); });
    },
    function hurufMakinJauh(r) {
      var a = r.int(0, 3), t = [a]; for (var i = 1; i < 7; i++) t.push(t[i - 1] + i);
      return tanyaHuruf(r, t.map(huruf), 6, 'Lompatannya bertambah satu: +1, +2, +3, +4, +5, lalu +6.', function (g) { return huruf(t[6] + g); });
    },
    function hurufDuaArah(r) {
      var a = r.int(0, 4), t = []; for (var i = 0; i < 8; i++) t.push(i % 2 ? 25 - a - (i - 1) / 2 : a + i / 2);
      var n = r.pick([6, 7]); return tanyaHuruf(r, t.map(huruf), n, 'Ada dua deret berselang-seling: satu maju dari ' + huruf(t[0]) + ', satu mundur dari ' + huruf(t[1]) + '.', function (g) { return huruf(t[n] + g); });
    },
    function angkaHuruf(r) {
      var a = r.int(1, 5), d = r.int(2, 5), h = r.int(0, 6), l = r.int(1, 3), f = function (i) { return (a + i * d) + huruf(h + i * l); }, n = 5, x = a + n * d, y = h + n * l;
      return item('deret', P('Suku berikutnya dari deret di bawah ini adalah ….') + '<p class="deret">' + range(0, n - 1).map(f).join(', ') + ', …</p>',
        pick5(r, f(n), r.shuffle([x + huruf(y + 1), (x + 1) + huruf(y), (x - 1) + huruf(y), x + huruf(y - 1), (x + d) + huruf(y + l)]), function (z) { return z; }),
        P('Angkanya bertambah ' + d + ' dan hurufnya maju ' + l + ' langkah. Jadi suku berikutnya adalah <b>' + f(n) + '</b>.'));
    },
    function tigaSelang(r) {
      var a = [r.int(1, 12), r.int(15, 40), r.int(50, 80)], d = [r.int(2, 5), r.int(3, 7) * r.pick([1, -1]), r.int(2, 8) * r.pick([1, -1])], t = []; for (var i = 0; i < 12; i++) t.push(a[i % 3] + Math.floor(i / 3) * d[i % 3]);
      var n = r.pick([7, 8]); return tanyaDeret(r, t, n, 'Ada tiga deret berselang-seling. Bandingkan suku yang berjarak tiga: ' + F(t[n % 3]) + ', ' + F(t[n % 3 + 3]) + ', … ' + (d[n % 3] > 0 ? 'bertambah ' : 'berkurang ') + Math.abs(d[n % 3]) + '.', [t[n - 3], t[n - 3] + 2 * d[n % 3]]);
    },
    function prima(r) {
      var p = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31], c = r.int(0, 6), s = r.int(0, 3), t = p.slice(s, s + 8).map(function (x) { return x + c; });
      return tanyaDeret(r, t, 6, c ? 'Setiap suku adalah bilangan prima ditambah ' + c + ': ' + p.slice(s, s + 4).join(', ') + ', ….' : 'Suku-sukunya adalah bilangan prima berurutan.');
    },
    function kaliUrut(r) {
      var a = r.int(1, 4), t = [a]; for (var i = 1; i < 7; i++) t.push(t[i - 1] * i);
      return tanyaDeret(r, t, r.pick([5, 6]), 'Pengalinya naik satu: ×1, ×2, ×3, ×4, ….');
    },
    function bagiTerus(r) {
      var k = r.pick([2, 2, 3]), ak = r.int(3, 9), n = k === 3 ? 5 : 6, t = []; for (var i = 0; i < 8; i++) t.push(ak * Math.pow(k, n - i));
      return tanyaDeret(r, t, n, 'Setiap suku dibagi ' + k + '.', [ak / k, ak * k]);
    },
    function selisihNaikTurun(r) {
      var a = r.int(3, 30), t = [a], d = r.int(1, 4); for (var i = 1; i < 9; i++) t.push(t[i - 1] + (i % 2 ? 1 : -1) * (d + i));
      return tanyaDeret(r, t, 6, 'Polanya bergantian naik dan turun dengan besar yang bertambah satu: +' + (d + 1) + ', −' + (d + 2) + ', +' + (d + 3) + ', −' + (d + 4) + ', ….');
    },
    function kuadratSelisih(r) {
      var a = r.int(1, 20), t = [a]; for (var i = 1; i < 8; i++) t.push(t[i - 1] + i * i);
      return tanyaDeret(r, t, r.pick([5, 6]), 'Selisih antarsuku adalah bilangan kuadrat: +1, +4, +9, +16, ….');
    },
    function kaliDuaSuku(r) {
      var a = r.int(1, 3), b = r.int(2, 4), t = [a, b]; for (var i = 2; i < 7; i++) t.push(t[i - 1] * t[i - 2]);
      return tanyaDeret(r, t, a * b < 5 ? 5 : 4, 'Setiap suku adalah hasil kali dua suku sebelumnya.', [t[3] + t[2]]);
    },
    function pecahanNaik(r) {
      var a = r.int(1, 3), b = a + r.int(1, 3), p = r.int(1, 2), q = r.int(1, 3), n = 4, f = function (i) { return [a + i * p, b + i * q]; }, ans = f(n);
      return item('deret', P('Pecahan berikutnya dari deret di bawah ini adalah ….') + '<p class="deret">' + range(0, n - 1).map(function (i) { return frac(f(i)[0], f(i)[1]); }).join(', ') + ', …</p>',
        pick5(r, ans, [[ans[0] + 1, ans[1]], [ans[0], ans[1] + 1], [ans[0] + p, ans[1] + q], [ans[0], ans[1] - 1], [ans[0] + 1, ans[1] + 2]], function (x) { return frac(x[0], x[1]); }, function (x) { return x[0] + '/' + x[1]; }),
        P('Pembilang bertambah ' + p + ' dan penyebut bertambah ' + q + '. Jadi pecahan berikutnya <b>' + ans[0] + '/' + ans[1] + '</b>.'));
    }
  ];

  /* ===================== PERBANDINGAN KUANTITATIF ===================== */
  var PQ = ['P &gt; Q', 'P &lt; Q', 'P = Q', 'P = 2Q', 'Hubungan P dan Q tidak dapat ditentukan'];
  /* P tepat dua kali Q ditolak (null) supaya “P > Q” dan “P = 2Q” tidak sama-sama benar. */
  function banding(p, q) { return Math.abs(p - 2 * q) < 1e-9 ? null : p > q + 1e-9 ? 0 : p < q - 1e-9 ? 1 : 2; }
  function soalPQ(awal, p, q, a, bahas) {
    if (a == null) return null;
    return item('perbandingan', (awal ? P(awal) : '') + '<p class="pq"><b>P</b> = ' + p + '<br><b>Q</b> = ' + q + '</p>' + P('Hubungan antara P dan Q yang benar adalah ….'), { o: PQ.slice(), a: a }, P(bahas + ' Jadi <b>' + PQ[a] + '</b>.'));
  }
  var PERB = [
    function persenBolakBalik(r) {
      var a = r.pick([12, 16, 24, 35, 45, 18, 64]), b = r.pick([25, 50, 75, 20, 40]), geser = r.pick([0, 0, 5, -5]), v = a * b / 100, w2 = r4((b + geser) * a / 100);
      return soalPQ('', a + '% dari ' + b, (b + geser) + '% dari ' + a, banding(v, w2), a + '% dari ' + b + ' = ' + F(v) + ' dan ' + (b + geser) + '% dari ' + a + ' = ' + F(w2) + '.' + (geser ? '' : ' Nilai a% dari b selalu sama dengan b% dari a.'));
    },
    function satuanKecepatan(r) {
      var m = r.int(8, 25), g = r.pick([0, 3.6, -3.6, 1.8]), km = r4(m * 3.6 + g);
      return soalPQ('', 'kecepatan ' + F(km) + ' km/jam', 'kecepatan ' + m + ' m/detik', banding(km, m * 3.6), m + ' m/detik = ' + m + ' × 3,6 = ' + F(r4(m * 3.6)) + ' km/jam, sedangkan P = ' + F(km) + ' km/jam.');
    },
    function diskonGanda(r) {
      var a = r.pick([20, 10, 30, 25]), b = r.pick([10, 20]), h = r.pick([200000, 400000, 500000]), p = h * (100 - a) / 100 * (100 - b) / 100, q = h * (100 - a - b) / 100;
      return soalPQ('Harga sebuah tas ' + rp(h) + '.', 'harga tas setelah diskon ' + a + '% lalu diskon lagi ' + b + '%', 'harga tas setelah diskon ' + (a + b) + '%', banding(p, q), 'Diskon kedua dihitung dari harga yang sudah turun: ' + rp(h) + ' × ' + (100 - a) + '% × ' + (100 - b) + '% = ' + rp(p) + '. Diskon ' + (a + b) + '% sekaligus menghasilkan ' + rp(q) + '.');
    },
    function rentangBilangan(r) {
      var a = r.int(3, 20), n = r.int(3, 7), b = a + n, jenis = r.pick(['tengah', 'atas', 'bawah']), q = jenis === 'tengah' ? a + r.int(1, n - 1) : jenis === 'atas' ? b : a;
      return soalPQ('x adalah bilangan bulat dengan ' + a + ' &lt; x &lt; ' + b + '.', 'x', String(q), jenis === 'tengah' ? (n === 2 ? 2 : 4) : jenis === 'atas' ? 1 : 0, jenis === 'tengah' ? 'Nilai x yang mungkin adalah ' + range(a + 1, b - 1).join(', ') + '. Nilainya bisa lebih kecil, sama, atau lebih besar daripada ' + q + '.' : 'Nilai x yang mungkin adalah ' + range(a + 1, b - 1).join(', ') + '. Semuanya lebih ' + (jenis === 'atas' ? 'kecil' : 'besar') + ' daripada ' + q + '.');
    },
    function duaPersamaan(r) {
      var x = r.int(6, 25), y = r.int(2, x - 1), k = r.pick([1, 2]), q = k * y + r.pick([0, 0, 1, -1]);
      if (k * y > x + 6) k = 1; q = k * y;
      if (x === 2 * q) { y += 1; q = k * y; }
      return soalPQ('Diketahui x + y = ' + (x + y) + ' dan x − y = ' + (x - y) + '.', 'x', k === 1 ? 'y' : k + 'y', banding(x, q), 'Jumlahkan kedua persamaan: 2x = ' + 2 * x + ', jadi x = ' + x + ' dan y = ' + y + '. Maka P = ' + x + ' dan Q = ' + q + '.');
    },
    function luasBangun(r) {
      var s = r.int(6, 15), g = r.int(1, 4), a = s + g, b = s - g, k = r.pick(['luas', 'keliling']);
      return soalPQ('Persegi A memiliki sisi ' + s + ' cm. Persegi panjang B berukuran ' + a + ' cm × ' + b + ' cm.', k + ' persegi A', k + ' persegi panjang B', k === 'luas' ? 0 : 2, k === 'luas' ? 'Luas A = ' + s + ' × ' + s + ' = ' + s * s + ' cm² dan luas B = ' + a + ' × ' + b + ' = ' + a * b + ' cm². Bila kelilingnya sama, persegi selalu lebih luas.' : 'Keliling A = 4 × ' + s + ' = ' + 4 * s + ' cm dan keliling B = 2 × (' + a + ' + ' + b + ') = ' + 2 * (a + b) + ' cm.');
    },
    function umurTakTentu(r) {
      var n = r.shuffle(H.NAMA.slice()).slice(0, 3), bentuk = r.chance(0.5);
      return bentuk ? soalPQ(n[0] + ' lebih tua daripada ' + n[1] + '. ' + n[2] + ' juga lebih tua daripada ' + n[1] + '.', 'umur ' + n[0], 'umur ' + n[2], 4, n[0] + ' dan ' + n[2] + ' sama-sama lebih tua daripada ' + n[1] + ', tetapi tidak ada keterangan yang membandingkan keduanya.')
        : soalPQ(n[0] + ' lebih tua daripada ' + n[1] + ', dan ' + n[1] + ' lebih tua daripada ' + n[2] + '.', 'umur ' + n[0], 'umur ' + n[2], 0, 'Dari yang tertua: ' + n[0] + ', ' + n[1] + ', ' + n[2] + '.');
    },
    function rataMedian(r) {
      var a = r.int(3, 9), d = [a, a + r.int(1, 3), a + r.int(4, 6), a + r.int(7, 9), a + r.pick([10, 12, 15, 20])], j = d.reduce(function (x, y) { return x + y; }, 0), rt = r4(j / 5), sh = r.shuffle(d.slice());
      return soalPQ('Data: ' + sh.join(', ') + '.', 'rata-rata data', 'median (nilai tengah) data', banding(rt, d[2]), 'Rata-rata = ' + j + ' : 5 = ' + F(rt) + '. Setelah diurutkan (' + d.join(', ') + '), nilai tengahnya ' + d[2] + '.');
    },
    function pangkatTukar(r) {
      var t = r.pick([[2, 3], [2, 4], [2, 5], [3, 4], [3, 5], [2, 6]]), p = Math.pow(t[0], t[1]), q = Math.pow(t[1], t[0]), balik = r.chance(0.5);
      return soalPQ('', balik ? t[1] + '<sup>' + t[0] + '</sup>' : t[0] + '<sup>' + t[1] + '</sup>', balik ? t[0] + '<sup>' + t[1] + '</sup>' : t[1] + '<sup>' + t[0] + '</sup>', balik ? banding(q, p) : banding(p, q), t[0] + '<sup>' + t[1] + '</sup> = ' + F(p) + ' dan ' + t[1] + '<sup>' + t[0] + '</sup> = ' + F(q) + '.');
    },
    function kaliTanda(r) {
      var a = r.int(3, 9);
      return r.chance(0.5) ? soalPQ('x adalah bilangan nyata selain 0.', 'x²', '−x²', 0, 'x² selalu positif untuk x selain 0, sedangkan −x² selalu negatif.') : soalPQ('x adalah bilangan nyata.', a + 'x', (a + 2) + 'x', 4, 'Bila x positif, ' + (a + 2) + 'x lebih besar. Bila x negatif, ' + a + 'x lebih besar. Bila x = 0, keduanya sama.');
    }
  ];

  /* ===================== SOAL CERITA ===================== */
  var HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  var CERITA = [
    function menyusul(r) {
      var v1, v2, t, s; do { v1 = 10 * r.int(4, 6); v2 = v1 + r.pick([10, 15, 20, 30]); t = r.pick([1, 2]); s = v1 * t / (v2 - v1); } while (!Number.isInteger(s * 2));
      var n = r.shuffle(H.NAMA.slice()), brk = r.int(6, 8) * 60, tiba = brk + t * 60 + s * 60;
      return item('cerita', P(n[0] + ' berangkat pukul ' + H.jamStr(brk).slice(6) + ' dengan kecepatan ' + v1 + ' km/jam. ' + n[1] + ' berangkat dari tempat yang sama ' + t + ' jam kemudian dengan kecepatan ' + v2 + ' km/jam melewati jalan yang sama. ' + n[1] + ' menyusul ' + n[0] + ' pada ….'),
        pick5(r, tiba, [tiba - 60, tiba + 60, tiba + 30, tiba - 30, tiba + 90], H.jamStr),
        P(n[0] + ' sudah berada ' + v1 + ' × ' + t + ' = ' + v1 * t + ' km di depan. Selisih kecepatannya ' + (v2 - v1) + ' km/jam, jadi disusul setelah ' + v1 * t + ' : ' + (v2 - v1) + ' = ' + F(s) + ' jam sejak ' + n[1] + ' berangkat, yaitu <b>' + H.jamStr(tiba) + '</b>.'));
    },
    function himpunan(r) {
      var dua = r.int(5, 15), a = dua + r.int(8, 25), b = dua + r.int(8, 25), tdk = r.int(2, 9), n = a + b - dua + tdk, x = r.pick([['menguasai Excel', 'menguasai desain grafis'], ['menyukai kopi', 'menyukai teh'], ['mengikuti pelatihan daring', 'mengikuti pelatihan luring'], ['memakai sepeda motor', 'memakai kereta']]), mode = r.chance(0.5);
      return item('cerita', P('Dari ' + n + ' pegawai, ' + a + ' orang ' + x[0] + ' dan ' + b + ' orang ' + x[1] + '. ' + (mode ? dua + ' orang memenuhi keduanya. Banyak pegawai yang tidak memenuhi keduanya adalah ….' : tdk + ' orang tidak memenuhi keduanya. Banyak pegawai yang memenuhi keduanya adalah ….')),
        numOpts(r, mode ? tdk : dua, mode ? [n - a - b + 2 * dua, tdk + dua, tdk + 3, tdk - 1, tdk + 5] : [dua + tdk, a + b - n, dua + 4, dua - 2, dua + 7], { pos: true, int: true, step: 2, fmt: function (v) { return F(v) + ' orang'; } }),
        P(mode ? 'Yang memenuhi paling sedikit satu: ' + a + ' + ' + b + ' − ' + dua + ' = ' + (a + b - dua) + '. Sisanya ' + n + ' − ' + (a + b - dua) + ' = <b>' + tdk + ' orang</b>.' : 'Yang memenuhi paling sedikit satu: ' + n + ' − ' + tdk + ' = ' + (n - tdk) + '. Yang memenuhi keduanya ' + a + ' + ' + b + ' − ' + (n - tdk) + ' = <b>' + dua + ' orang</b>.'));
    },
    function peluang(r) {
      var a = r.int(2, 8), b = r.int(2, 8), c = r.int(2, 6), n = a + b + c, w2 = r.shuffle([['merah', a], ['biru', b], ['hijau', c]]), bukan = r.chance(0.4), k = bukan ? n - w2[0][1] : w2[0][1], f = sed(k, n);
      return item('cerita', P('Sebuah kotak berisi ' + a + ' bola merah, ' + b + ' bola biru, dan ' + c + ' bola hijau. Satu bola diambil secara acak. Peluang terambil bola yang ' + (bukan ? 'bukan berwarna ' : 'berwarna ') + w2[0][0] + ' adalah ….'),
        pick5(r, f, [sed(n - k, n), sed(1, w2[0][1]), sed(k, n - k), sed(k + 1, n), sed(1, 3), sed(k, n + 1)], pec, function (x) { return k6(x[0] / x[1]); }, function (g) { return sed(k, n + g + 1); }),
        P('Jumlah bola ' + n + '. Bola yang dimaksud ada ' + k + ', jadi peluangnya ' + frac(k, n) + (f[1] !== n ? ' = <b>' + f[0] + '/' + f[1] + '</b>' : '') + '.'));
    },
    function susunanPengurus(r) {
      var n = r.int(5, 9), tiga = r.chance(0.6), ans = tiga ? n * (n - 1) * (n - 2) : n * (n - 1);
      return item('cerita', P('Dari ' + n + ' calon akan dipilih ' + (tiga ? 'ketua, sekretaris, dan bendahara' : 'ketua dan wakil ketua') + ' tanpa jabatan rangkap. Banyak susunan yang mungkin adalah ….'),
        numOpts(r, ans, [ans / (tiga ? 6 : 2), n * (tiga ? 3 : 2), Math.pow(n, tiga ? 3 : 2), n * (n - 1), ans + n, (n - 1) * (n - 2)], { pos: true, int: true }),
        P('Ketua bisa dipilih dari ' + n + ' orang, jabatan berikutnya dari ' + (n - 1) + ' orang' + (tiga ? ', dan yang terakhir dari ' + (n - 2) + ' orang' : '') + ': ' + (tiga ? n + ' × ' + (n - 1) + ' × ' + (n - 2) : n + ' × ' + (n - 1)) + ' = <b>' + ans + '</b>.'));
    },
    function jabatTangan(r) {
      var n = r.int(7, 20), ans = n * (n - 1) / 2;
      return item('cerita', P('Dalam sebuah rapat hadir ' + n + ' orang. Setiap orang berjabat tangan satu kali dengan semua peserta lain. Banyak jabat tangan yang terjadi adalah ….'),
        numOpts(r, ans, [n * (n - 1), n * n / 2, n * (n + 1) / 2, 2 * n, ans - n], { pos: true, int: true }),
        P('Rumus kombinasi 2 dari ' + n + ': ' + n + ' × ' + (n - 1) + ' : 2 = <b>' + ans + '</b>. Dibagi 2 karena jabat tangan A dengan B sama dengan B dengan A.'));
    },
    function campuran(r) {
      var h1 = 1000 * r.int(10, 14), h2 = h1 + 1000 * r.pick([2, 3, 4, 5, 6]), a, b, ans; do { a = r.int(2, 8) * 5; b = r.int(2, 8) * 5; ans = (a * h1 + b * h2) / (a + b); } while (ans % 50 !== 0 || a === b);
      return item('cerita', P('Pedagang mencampur ' + a + ' kg beras seharga ' + rp(h1) + '/kg dengan ' + b + ' kg beras seharga ' + rp(h2) + '/kg. Harga pokok campuran per kg adalah ….'),
        numOpts(r, ans, [(h1 + h2) / 2, ans + 500, ans - 500, ans + 200, h2], { pos: true, int: true, step: 250, fmt: rp }),
        P('Total harga: ' + a + ' × ' + rp(h1) + ' + ' + b + ' × ' + rp(h2) + ' = ' + rp(a * h1 + b * h2) + '. Dibagi ' + (a + b) + ' kg = <b>' + rp(ans) + '</b>.'));
    },
    function rataGabungan(r) {
      var a, b, x, y, ans; do { a = r.int(10, 25); b = r.int(10, 25); x = r.int(65, 80); y = r.int(70, 90); ans = (a * x + b * y) / (a + b); } while (!Number.isInteger(ans * 2) || a === b || x === y);
      return item('cerita', P('Rata-rata nilai ' + a + ' peserta laki-laki adalah ' + x + ', sedangkan rata-rata nilai ' + b + ' peserta perempuan adalah ' + y + '. Rata-rata nilai seluruh peserta adalah ….'),
        numOpts(r, ans, [(x + y) / 2, ans + 1, ans - 1, ans + 2, ans - 1.5], { pos: true, step: 0.5 }),
        P('(' + a + ' × ' + x + ' + ' + b + ' × ' + y + ') : ' + (a + b) + ' = ' + F(a * x + b * y) + ' : ' + (a + b) + ' = <b>' + F(ans) + '</b>. Jangan langsung merata-ratakan ' + x + ' dan ' + y + ' karena jumlah orangnya berbeda.'));
    },
    function persediaan(r) {
      var a, d, b, ans; do { a = r.int(12, 40); d = r.int(10, 30); b = r.int(3, 20); ans = a * d / (a + b); } while (!Number.isInteger(ans));
      return item('cerita', P('Persediaan beras cukup untuk ' + a + ' pengungsi selama ' + d + ' hari. Jika datang lagi ' + b + ' pengungsi, persediaan itu cukup untuk ….'),
        numOpts(r, ans, [d - Math.round(b / 2), d + ans - d / 2 | 0, Math.round(d * (a + b) / a), ans + 2, ans - 2], { pos: true, int: true, step: 1, fmt: function (v) { return F(v) + ' hari'; } }),
        P('Ini perbandingan berbalik nilai: ' + a + ' × ' + d + ' = ' + (a + b) + ' × hari. Jadi ' + a * d + ' : ' + (a + b) + ' = <b>' + ans + ' hari</b>.'));
    },
    function jadwalBersama(r) {
      var p = r.pick([[4, 6], [6, 8], [6, 9], [8, 12], [10, 12], [9, 12], [6, 10], [12, 15]]), K = kpk(p[0], p[1]), tg = r.int(1, 28 - Math.min(24, K % 28)), h0 = r.int(0, 6), hari = HARI[(h0 + K) % 7];
      return item('cerita', P('Petugas A piket setiap ' + p[0] + ' hari dan petugas B setiap ' + p[1] + ' hari. Hari ini, ' + HARI[h0] + ', keduanya piket bersama. Mereka akan piket bersama lagi pada hari ….'),
        pick5(r, hari, r.shuffle(HARI.filter(function (x) { return x !== hari; })), function (x) { return x; }),
        P('KPK dari ' + p[0] + ' dan ' + p[1] + ' adalah ' + K + ' hari. ' + K + ' dibagi 7 bersisa ' + K % 7 + ', jadi ' + (K % 7 ? K % 7 + ' hari setelah ' + HARI[h0] : 'jatuh pada hari yang sama') + ', yaitu <b>' + hari + '</b>.'));
    },
    function hariKe(r) {
      var n = r.int(25, 200), h0 = r.int(0, 6), mundur = r.chance(0.3), s = n % 7, hari = HARI[((h0 + (mundur ? -s : s)) % 7 + 7) % 7];
      return item('cerita', P('Hari ini hari ' + HARI[h0] + '. ' + n + ' hari ' + (mundur ? 'yang lalu' : 'lagi') + ' adalah hari ….'),
        pick5(r, hari, r.shuffle(HARI.filter(function (x) { return x !== hari; })), function (x) { return x; }),
        P(n + ' dibagi 7 bersisa ' + s + '. ' + (s ? 'Hitung ' + s + ' hari ' + (mundur ? 'mundur' : 'maju') + ' dari ' + HARI[h0] : 'Karena habis dibagi 7, harinya sama') + ', jadi <b>' + hari + '</b>.'));
    },
    function tiket(r) {
      var d = r.int(12, 60), a = r.int(10, 50), n = d + a, h1 = 5000 * r.int(4, 8), h2 = h1 - 5000 * r.int(1, 3), tot = d * h1 + a * h2;
      return item('cerita', P('Tiket masuk museum untuk dewasa ' + rp(h1) + ' dan untuk anak ' + rp(h2) + '. Terjual ' + n + ' tiket dengan pendapatan ' + rp(tot) + '. Banyak tiket dewasa yang terjual adalah ….'),
        numOpts(r, d, [a, d + 5, d - 4, Math.round(n / 2), d + 10], { pos: true, int: true, step: 3 }),
        P('Andaikan semua tiket anak: ' + n + ' × ' + rp(h2) + ' = ' + rp(n * h2) + '. Selisihnya ' + rp(tot - n * h2) + '. Setiap tiket dewasa menambah ' + rp(h1 - h2) + ', jadi ' + F(tot - n * h2) + ' : ' + F(h1 - h2) + ' = <b>' + d + ' tiket</b>.'));
    },
    function pergiPulang(r) {
      var p = r.pick([[40, 60, 48], [30, 60, 40], [60, 90, 72], [20, 30, 24], [60, 40, 48], [45, 90, 60], [80, 120, 96], [30, 45, 36]]);
      return item('cerita', P('Seorang kurir berangkat dengan kecepatan ' + p[0] + ' km/jam dan pulang lewat jalan yang sama dengan kecepatan ' + p[1] + ' km/jam. Kecepatan rata-ratanya untuk seluruh perjalanan adalah ….'),
        numOpts(r, p[2], [(p[0] + p[1]) / 2, p[2] + 5, p[2] - 4, p[0], p[1]], { pos: true, step: 2, fmt: function (v) { return F(v) + ' km/jam'; } }),
        P('Jaraknya sama, jadi pakai 2ab : (a + b) = 2 × ' + p[0] + ' × ' + p[1] + ' : ' + (p[0] + p[1]) + ' = <b>' + p[2] + ' km/jam</b>, bukan rata-rata biasa ' + F((p[0] + p[1]) / 2) + '.'));
    },
    function sisaUang(r) {
      var f = r.pick([[1, 3, 1, 4], [1, 4, 1, 3], [2, 5, 1, 3], [1, 2, 2, 5], [1, 5, 1, 4], [3, 8, 2, 5]]), d = f[1] * f[3], sisa = (f[1] - f[0]) * (f[3] - f[2]), U = d * 50000 * r.int(1, 4), S = U * sisa / d;
      return item('cerita', P(r.pick(H.NAMA) + ' memakai ' + frac(f[0], f[1]) + ' gajinya untuk sewa rumah, lalu ' + frac(f[2], f[3]) + ' dari sisanya untuk belanja. Uangnya sekarang tinggal ' + rp(S) + '. Gajinya semula adalah ….'),
        numOpts(r, U, [U * 1.5, U - S, S * d / 2, U + 50000 * d / 2, U * 2], { pos: true, int: true, step: 100000, fmt: rp }),
        P('Setelah sewa tersisa ' + frac(f[1] - f[0], f[1]) + ', setelah belanja tersisa ' + frac(f[3] - f[2], f[3]) + ' × ' + frac(f[1] - f[0], f[1]) + ' = ' + pec(sed(sisa, d)) + ' gaji. Jadi gajinya ' + rp(S) + ' : ' + pec(sed(sisa, d)) + ' = <b>' + rp(U) + '</b>.'));
    },
    function tumbuhPersen(r) {
      var p = r.pick([10, 20, 5]), N = r.pick([20000, 40000, 50000, 80000, 12000]), dua = r.chance(0.7), ans = Math.round(N * Math.pow(1 + p / 100, dua ? 2 : 3));
      return item('cerita', P('Jumlah pengguna layanan daring saat ini ' + F(N) + ' orang dan bertambah ' + p + '% setiap tahun. Jumlah pengguna ' + (dua ? 'dua' : 'tiga') + ' tahun lagi adalah ….'),
        numOpts(r, ans, [N * (1 + (dua ? 2 : 3) * p / 100), N * (1 + p / 100), ans + N * p / 100, ans - N / 100, ans + N / 50], { pos: true, int: true, fmt: function (v) { return F(v) + ' orang'; } }),
        P(F(N) + ' × ' + F(1 + p / 100) + (dua ? '²' : '³') + ' = <b>' + F(ans) + ' orang</b>. Kenaikan tahun berikutnya dihitung dari jumlah yang sudah naik.'));
    },
    function keramik(r) {
      var p = r.int(4, 9), l = r.int(3, 6), u = r.pick([20, 25, 40, 50]), ans = p * 100 / u * (l * 100 / u);
      if (!Number.isInteger(ans)) { u = 50; ans = p * 2 * l * 2; }
      return item('cerita', P('Lantai ruang rapat berukuran ' + p + ' m × ' + l + ' m akan dipasang ubin berukuran ' + u + ' cm × ' + u + ' cm. Banyak ubin yang dibutuhkan adalah ….'),
        numOpts(r, ans, [ans / 2, ans * 2, p * l * 100 / u, ans + 20, ans - 10], { pos: true, int: true }),
        P('Sisi panjang memuat ' + p * 100 + ' : ' + u + ' = ' + p * 100 / u + ' ubin dan sisi lebar ' + l * 100 + ' : ' + u + ' = ' + l * 100 / u + ' ubin. Jadi ' + p * 100 / u + ' × ' + l * 100 / u + ' = <b>' + F(ans) + ' ubin</b>.'));
    },
    function duaKeran(r) {
      var p = r.pick([[6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [15, 30, 10], [9, 18, 6]]), buang = r.chance(0.35), ans = buang ? p[0] * p[1] / (p[1] - p[0]) : p[2];
      return item('cerita', P('Keran A dapat mengisi penuh sebuah tangki dalam ' + p[0] + ' jam. ' + (buang ? 'Lubang pembuangan dapat mengosongkan tangki penuh dalam ' + p[1] + ' jam. Jika keran A dibuka dan lubang pembuangan terbuka, tangki kosong akan penuh dalam ….' : 'Keran B dapat mengisinya dalam ' + p[1] + ' jam. Jika kedua keran dibuka bersama, tangki kosong akan penuh dalam ….')),
        numOpts(r, ans, [(p[0] + p[1]) / 2, p[1] - p[0], buang ? p[2] : p[0], ans + 2, ans - 1], { pos: true, step: 1, fmt: function (v) { return F(v) + ' jam'; } }),
        P('Dalam satu jam terisi ' + frac(1, p[0]) + (buang ? ' − ' : ' + ') + frac(1, p[1]) + ' = ' + pec(sed(buang ? p[1] - p[0] : p[1] + p[0], p[0] * p[1])) + ' tangki, jadi penuh dalam <b>' + F(ans) + ' jam</b>.'));
    },
    function jualUntung(r) {
      var b = 5000 * r.int(16, 60), u = r.pick([10, 15, 20, 25, 30]), rugi = r.chance(0.3), j = b * (rugi ? 100 - u : 100 + u) / 100;
      return item('cerita', P('Sebuah barang dijual ' + rp(j) + ' dengan ' + (rugi ? 'rugi ' : 'untung ') + u + '%. Harga belinya adalah ….'),
        numOpts(r, b, [j * (100 - u) / 100, j * (100 + u) / 100, b + 5000, b - 5000, j - b], { pos: true, int: true, step: 2500, fmt: rp }),
        P('Harga jual = ' + (rugi ? 100 - u : 100 + u) + '% harga beli. Jadi harga beli = ' + rp(j) + ' × 100/' + (rugi ? 100 - u : 100 + u) + ' = <b>' + rp(b) + '</b>. Persen untung atau rugi dihitung dari harga beli.'));
    },
    function umurJumlah(r) {
      var a = r.int(3, 7), b = a + r.int(1, 4), k = r.int(3, 6), g = fpb(a, b); a /= g; b /= g; var t = r.pick([3, 4, 5, 6]), j = (a + b) * k, n = r.shuffle(H.NAMA.slice());
      return item('cerita', P('Perbandingan umur ' + n[0] + ' dan ' + n[1] + ' adalah ' + a + ' : ' + b + '. Jumlah umur mereka ' + j + ' tahun. Umur ' + n[1] + ' ' + t + ' tahun lagi adalah ….'),
        numOpts(r, b * k + t, [b * k, a * k + t, b * k + 2 * t, a * k, b * k + t + 2], { pos: true, int: true, step: 2, fmt: function (v) { return F(v) + ' tahun'; } }),
        P('Satu bagian = ' + j + ' : ' + (a + b) + ' = ' + k + '. Umur ' + n[1] + ' sekarang ' + b + ' × ' + k + ' = ' + b * k + ' tahun, jadi ' + t + ' tahun lagi <b>' + (b * k + t) + ' tahun</b>.'));
    }
  ];

  /* ===================== ANALITIS (dengan pemeriksa jawaban) ===================== */
  function permutasi(a) { if (a.length < 2) return [a.slice()]; var o = []; a.forEach(function (x, i) { permutasi(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { o.push([x].concat(p)); }); }); return o; }
  var PERM = {}; function perm(n) { return PERM[n] || (PERM[n] = permutasi(range(0, n - 1))); }
  var URUT = [
    { awal: function (n) { return 'Lima orang, yaitu ' + daftar(n) + ', mengantre di satu loket.'; }, pos: ['paling depan', 'kedua', 'ketiga', 'keempat', 'paling belakang'], pre: ' berada di urutan ', kiri: ' berada di depan ', kanan: ' berada di belakang ', dekat: ' berada tepat di depan ', ujung: 'urutan ', tanya: function (i) { return 'Orang yang berada di urutan ' + ['paling depan', 'kedua', 'ketiga', 'keempat', 'paling belakang'][i] + ' adalah ….'; } },
    { awal: function (n) { return 'Lima peserta, yaitu ' + daftar(n) + ', memperoleh nilai yang berbeda-beda.'; }, pos: ['tertinggi', 'tertinggi kedua', 'di tengah', 'terendah kedua', 'terendah'], pre: ' memperoleh nilai ', kiri: ' memperoleh nilai lebih tinggi daripada ', kanan: ' memperoleh nilai lebih rendah daripada ', dekat: ' berada tepat satu peringkat di atas ', ujung: 'nilai ', tanya: function (i) { return 'Peserta yang memperoleh nilai ' + ['tertinggi', 'tertinggi kedua', 'di urutan tengah', 'terendah kedua', 'terendah'][i] + ' adalah ….'; } },
    { awal: function (n) { return 'Lima kegiatan, yaitu ' + daftar(n) + ', dijadwalkan Senin sampai Jumat, satu kegiatan setiap hari.'; }, pos: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], pre: ' dilaksanakan pada hari ', kiri: ' dilaksanakan sebelum ', kanan: ' dilaksanakan setelah ', dekat: ' dilaksanakan tepat satu hari sebelum ', ujung: 'hari ', kegiatan: true, tanya: function (i) { return 'Kegiatan yang dilaksanakan pada hari ' + ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'][i] + ' adalah ….'; } },
    { awal: function (n) { return 'Lima instansi, yaitu ' + daftar(n) + ', menempati gedung lima lantai, satu instansi di setiap lantai.'; }, pos: ['1', '2', '3', '4', '5'], pre: ' menempati lantai ', kiri: ' berada di lantai yang lebih rendah daripada ', kanan: ' berada di lantai yang lebih tinggi daripada ', dekat: ' berada tepat di bawah lantai ', ujung: 'lantai ', instansi: true, tanya: function (i) { return 'Instansi yang menempati lantai ' + (i + 1) + ' adalah ….'; } }
  ];
  var KEGIATAN = ['sosialisasi', 'pelatihan', 'rapat koordinasi', 'kunjungan lapangan', 'evaluasi', 'lokakarya', 'audit internal', 'simulasi bencana'];
  var DINAS = ['Dinas Sosial', 'Dinas Kesehatan', 'Dinas Pendidikan', 'Dinas Perhubungan', 'Dinas Pertanian', 'Dinas Pariwisata', 'Dinas Kominfo'];
  function daftar(n) { return n.slice(0, -1).join(', ') + ', dan ' + n[n.length - 1]; }
  function besar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function urutan(r) {
    var U = r.pick(URUT), n = r.shuffle((U.kegiatan ? KEGIATAN : U.instansi ? DINAS : ORANG).slice()).slice(0, 5), jaw = r.shuffle(range(0, 4)); // jaw[i] = posisi orang ke-i
    var B = [];
    n.forEach(function (_, i) {
      n.forEach(function (_, j) {
        if (i === j) return;
        B.push({ t: besar(n[i]) + U.kiri + n[j] + '.', f: function (p) { return p[i] < p[j]; }, b: 1 });
        B.push({ t: besar(n[i]) + U.dekat + n[j] + '.', f: function (p) { return p[j] === p[i] + 1; }, b: 3 });
        if (i < j) B.push({ t: besar(n[i]) + ' dan ' + n[j] + ' tidak berurutan langsung.', f: function (p) { return Math.abs(p[i] - p[j]) > 1; }, b: 2 });
      });
      range(0, 4).forEach(function (k) {
        B.push({ t: besar(n[i]) + (U.pre.replace(/ (berada|memperoleh|dilaksanakan|menempati)/, ' tidak $1')) + U.pos[k] + '.', f: function (p) { return p[i] !== k; }, b: 1 });
        if (k === 0 || k === 2 || k === 4) B.push({ t: besar(n[i]) + U.pre + U.pos[k] + '.', f: function (p) { return p[i] === k; }, b: 5 });
      });
    });
    B = r.shuffle(B.filter(function (x) { return x.f(jaw); }));
    var sisa = perm(5).slice(), pakai = [], langsung = 0;
    for (var c = 0; c < B.length && sisa.length > 1; c++) {
      var x = B[c], s2 = sisa.filter(x.f); if (s2.length === sisa.length || (x.b === 5 && langsung)) continue;
      if (x.b === 1 && s2.length > sisa.length * 0.72) continue;
      if (x.b === 5) langsung++; pakai.push(x); sisa = s2;
    }
    if (sisa.length !== 1) return null;
    for (var i2 = pakai.length - 1; i2 >= 0; i2--) { var tanpa = pakai.filter(function (_, j) { return j !== i2; }); if (perm(5).filter(function (p) { return tanpa.every(function (y) { return y.f(p); }); }).length === 1) pakai = tanpa; }
    if (pakai.length < 3 || pakai.length > 5) return null;
    var isi = []; jaw.forEach(function (p, i) { isi[p] = i; });
    var jelas = pakai.filter(function (y) { return y.b === 5; }).map(function (y) { return y.t; }).join(' '), kand = range(0, 4).filter(function (k) { return jelas.indexOf(U.pre + U.pos[k] + '.') < 0; });
    var t = r.pick(kand), ans = n[isi[t]];
    return item('analitis', P(esc(U.awal(n))) + '<p>' + r.shuffle(pakai).map(function (y) { return '• ' + esc(y.t); }).join('<br>') + '</p>' + P(U.tanya(t)),
      pick5(r, besar(ans), r.shuffle(n.filter(function (y) { return y !== ans; }).map(besar)), esc), P('Urutan yang memenuhi semua keterangan hanya satu: ' + isi.map(function (i, k) { return U.pos[k] + ' = ' + n[i]; }).map(function (s) { return esc(s); }).join('; ') + '. Jadi jawabannya <b>' + esc(besar(ans)) + '</b>.'));
  }
  function penugasan(r) {
    var n = r.shuffle(ORANG.slice()).slice(0, 4), T = r.pick([
      ['Empat pegawai, yaitu @, masing-masing ditempatkan di satu kota yang berbeda: #.', ['Banjarmasin', 'Surabaya', 'Makassar', 'Medan', 'Kupang', 'Ambon', 'Padang'], ' ditempatkan di ', ' tidak ditempatkan di '],
      ['Empat pegawai, yaitu @, masing-masing bertugas di satu bagian yang berbeda: #.', ['bagian keuangan', 'bagian umum', 'bagian hukum', 'bagian perencanaan', 'bagian humas', 'bagian kepegawaian'], ' bertugas di ', ' tidak bertugas di '],
      ['Empat peserta, yaitu @, masing-masing mengikuti satu pelatihan yang berbeda: #.', ['pelatihan bahasa', 'pelatihan komputer', 'pelatihan akuntansi', 'pelatihan kepemimpinan', 'pelatihan arsip'], ' mengikuti ', ' tidak mengikuti ']]);
    var t = r.shuffle(T[1].slice()).slice(0, 4), jaw = r.shuffle(range(0, 3)), B = [];
    n.forEach(function (_, i) {
      t.forEach(function (_, k) { B.push({ t: n[i] + T[3] + t[k] + '.', f: function (p) { return p[i] !== k; }, b: 1 }); });
      t.forEach(function (_, k) { t.forEach(function (_, l) { if (k < l) B.push({ t: n[i] + T[2] + t[k] + ' atau ' + t[l].replace(/^(bagian|pelatihan) /, '$1 ') + '.', f: function (p) { return p[i] === k || p[i] === l; }, b: 2 }); }); });
      n.forEach(function (_, j) { if (i < j) t.forEach(function (_, k) { B.push({ t: n[i] + ' dan ' + n[j] + T[3] + t[k] + '.', f: function (p) { return p[i] !== k && p[j] !== k; }, b: 3 }); }); });
    });
    B = r.shuffle(B.filter(function (x) { return x.f(jaw); }));
    var sisa = perm(4).slice(), pakai = [];
    for (var c = 0; c < B.length && sisa.length > 1; c++) { var s2 = sisa.filter(B[c].f); if (s2.length === sisa.length) continue; pakai.push(B[c]); sisa = s2; }
    if (sisa.length !== 1) return null;
    for (var i2 = pakai.length - 1; i2 >= 0; i2--) { var tanpa = pakai.filter(function (_, j) { return j !== i2; }); if (perm(4).filter(function (p) { return tanpa.every(function (y) { return y.f(p); }); }).length === 1) pakai = tanpa; }
    if (pakai.length < 3 || pakai.length > 5) return null;
    var ps = function (i, k) { return n[i] + T[2] + t[k] + '.'; }, benar = r.int(0, 3), salah = [];
    n.forEach(function (_, i) { t.forEach(function (_, k) { if (jaw[i] !== k) salah.push(ps(i, k)); }); });
    return item('analitis', P(esc(T[0].replace('@', daftar(n)).replace('#', daftar(t)))) + '<p>' + r.shuffle(pakai).map(function (y) { return '• ' + esc(y.t); }).join('<br>') + '</p>' + P('Pernyataan yang pasti benar adalah ….'),
      pick5(r, ps(benar, jaw[benar]), r.shuffle(salah), esc), P('Coret pilihan yang tidak mungkin satu per satu. Hasilnya hanya satu: ' + n.map(function (x, i) { return esc(x + T[2] + t[jaw[i]]); }).join('; ') + '.'));
  }
  function pilihTim(r) {
    var n = r.shuffle(ORANG.slice()).slice(0, 6).sort(), S = [], semua = [];
    for (var a = 0; a < 6; a++) for (var b = a + 1; b < 6; b++) for (var c = b + 1; c < 6; c++) semua.push([a, b, c]);
    var o = r.shuffle(range(0, 5)), ada = function (t, i) { return t.indexOf(i) >= 0; };
    S.push({ t: 'Jika ' + n[o[0]] + ' terpilih, ' + n[o[1]] + ' juga harus terpilih.', f: function (t) { return !ada(t, o[0]) || ada(t, o[1]); } });
    S.push({ t: n[o[2]] + ' dan ' + n[o[3]] + ' tidak boleh berada dalam satu tim.', f: function (t) { return !(ada(t, o[2]) && ada(t, o[3])); } });
    S.push(r.pick([
      { t: 'Jika ' + n[o[4]] + ' tidak terpilih, ' + n[o[0]] + ' harus terpilih.', f: function (t) { return ada(t, o[4]) || ada(t, o[0]); } },
      { t: 'Tepat satu dari ' + n[o[4]] + ' dan ' + n[o[5]] + ' harus terpilih.', f: function (t) { return ada(t, o[4]) !== ada(t, o[5]); } },
      { t: n[o[5]] + ' harus terpilih.', f: function (t) { return ada(t, o[5]); } },
      { t: 'Jika ' + n[o[5]] + ' terpilih, ' + n[o[1]] + ' tidak boleh terpilih.', f: function (t) { return !(ada(t, o[5]) && ada(t, o[1])); } }]));
    var sah = semua.filter(function (t) { return S.every(function (s) { return s.f(t); }); }), tdk = semua.filter(function (t) { return !S.every(function (s) { return s.f(t); }); });
    if (!sah.length || tdk.length < 4) return null;
    var nm = function (t) { return daftar(t.map(function (i) { return n[i]; })); }, ans = r.pick(sah), lain = [], pakai = {};
    S.forEach(function (s) { var x = r.shuffle(tdk.filter(function (t) { return !s.f(t) && !pakai[t]; }))[0]; if (x) { pakai[x] = 1; lain.push(x); } });
    r.shuffle(tdk.slice()).forEach(function (t) { if (!pakai[t] && lain.length < 4) { pakai[t] = 1; lain.push(t); } });
    return item('analitis', P('Tim beranggotakan tiga orang akan dipilih dari ' + esc(daftar(n)) + ' dengan syarat:') + '<p>' + S.map(function (s) { return '• ' + esc(s.t); }).join('<br>') + '</p>' + P('Susunan tim yang memenuhi semua syarat adalah ….'),
      pick5(r, nm(ans), lain.map(nm), esc), P('Susunan ' + esc(nm(ans)) + ' memenuhi ketiga syarat. ' + lain.slice(0, 4).map(function (t) { var s = S.filter(function (y) { return !y.f(t); })[0]; return esc(nm(t)) + ' melanggar syarat ke-' + (S.indexOf(s) + 1); }).join('; ') + '.'));
  }
  function meja(r) {
    var n = r.shuffle(ORANG.slice()).slice(0, 6), k = r.shuffle(range(0, 5)), di = []; k.forEach(function (p, i) { di[p] = i; }); // kursi 0..5 searah jarum jam
    var a = di[0], hadap = di[3], kn = di[1], hadapKn = di[4], kr = di[5], sis = di[2], mode = r.pick([0, 1, 2]);
    var ket = ['Enam orang, yaitu ' + daftar(n) + ', duduk mengelilingi meja bundar dengan jarak yang sama.', n[hadap] + ' duduk berhadapan dengan ' + n[a] + '.', n[kn] + ' duduk tepat di sebelah kiri ' + n[a] + '.', n[hadapKn] + ' duduk berhadapan dengan ' + n[kn] + '.', n[kr] + ' duduk tepat di sebelah kanan ' + n[a] + '.'];
    // orang menghadap ke meja; searah jarum jam dari atas = sebelah kiri orang yang duduk
    var T = [['Orang yang duduk berhadapan dengan ' + n[kr] + ' adalah ….', sis], ['Orang yang duduk di antara ' + n[kn] + ' dan ' + n[hadap] + ' adalah ….', sis], ['Dua orang yang duduk mengapit ' + n[hadap] + ' adalah ….', null]][mode];
    var ur = 'Bila digambar searah jarum jam mulai dari ' + n[a] + ': ' + di.map(function (i) { return n[i]; }).join(', ') + '.';
    if (mode === 2) {
      var ps = function (x, y) { return [n[x], n[y]].sort().join(' dan '); }, ans = ps(sis, hadapKn), sl = [ps(a, sis), ps(kn, kr), ps(kn, sis), ps(kr, hadapKn), ps(a, kr)];
      return item('analitis', P(esc(ket[0])) + '<p>' + ket.slice(1).map(function (t) { return '• ' + esc(t); }).join('<br>') + '</p>' + P(esc(T[0])), pick5(r, ans, r.shuffle(sl), esc), P(esc(ur) + ' ' + esc(n[hadap]) + ' diapit <b>' + esc(ans) + '</b>.'));
    }
    return item('analitis', P(esc(ket[0])) + '<p>' + ket.slice(1).map(function (t) { return '• ' + esc(t); }).join('<br>') + '</p>' + P(esc(T[0])), pick5(r, n[T[1]], r.shuffle(n.filter(function (x) { return x !== n[T[1]]; })), esc), P(esc(ur) + ' Jadi jawabannya <b>' + esc(n[T[1]]) + '</b>.'));
  }
  function ulang(fn) { return function (r) { for (var i = 0; i < 40; i++) { var x = fn(r); if (x) return x; } return penugasanPasti(r); }; }
  function penugasanPasti(r) { for (var i = 0; i < 400; i++) { var x = pilihTim(r); if (x) return x; } return meja(r); }

  /* ===================== INDUKTIF DARI TABEL DATA ===================== */
  function tabelData(r) {
    var T = r.pick([['Jumlah pemohon layanan (orang)', 'Kantor', 'pemohon', 10], ['Jumlah kunjungan perpustakaan (orang)', 'Cabang', 'kunjungan', 10], ['Produksi beras (ton)', 'Kecamatan', 'produksi beras', 10], ['Jumlah laporan gangguan listrik', 'Wilayah', 'laporan', 1], ['Jumlah peserta pelatihan (orang)', 'Balai', 'peserta', 5]]);
    var nm = ['A', 'B', 'C', 'D'].map(function (x) { return T[1] + ' ' + x; }), th = [2023, 2024, 2025, 2026], arah = r.shuffle(['naik', 'turun', 'acak', 'puncak']), d = [];
    nm.forEach(function (_, i) {
      var v = r.int(20, 60), b = [];
      for (var j = 0; j < 4; j++) { b.push(v * T[3]); v += arah[i] === 'naik' ? r.int(3, 12) : arah[i] === 'turun' ? -r.int(2, 5) : arah[i] === 'puncak' ? (j < 1 ? r.int(6, 14) : -r.int(3, 9)) : (j % 2 ? 1 : -1) * r.int(4, 11); }
      d.push(b);
    });
    var S = [], naik = function (b) { return b[0] < b[1] && b[1] < b[2] && b[2] < b[3]; }, turun = function (b) { return b[0] > b[1] && b[1] > b[2] && b[2] > b[3]; };
    var tot = function (j) { return d.reduce(function (s, b) { return s + b[j]; }, 0); }, jumlah = d.map(function (b) { return b[0] + b[1] + b[2] + b[3]; });
    nm.forEach(function (x, i) {
      S.push([besar(T[2]) + ' di ' + x + ' selalu bertambah setiap tahun.', naik(d[i])], [besar(T[2]) + ' di ' + x + ' terus berkurang setiap tahun.', turun(d[i])]);
      S.push([besar(T[2]) + ' di ' + x + ' pada 2026 lebih banyak daripada pada 2023.', d[i][3] > d[i][0]]);
      nm.forEach(function (y, k) { if (i !== k) S.push(['Jumlah ' + T[2] + ' selama empat tahun di ' + x + ' lebih besar daripada di ' + y + '.', jumlah[i] > jumlah[k]]); });
    });
    S.push(['Total ' + T[2] + ' dari keempat tempat pada 2026 lebih besar daripada pada 2023.', tot(3) > tot(0)], ['Total ' + T[2] + ' dari keempat tempat pada 2026 lebih kecil daripada pada 2023.', tot(3) < tot(0)]);
    var lebih = [besar(T[2]) + ' di ' + nm[arah.indexOf('naik')] + ' pasti akan naik lagi pada 2027.', besar(T[2]) + ' di ' + nm[arah.indexOf('turun')] + ' turun karena pelayanannya buruk.', 'Tempat dengan ' + T[2] + ' terbanyak pasti memiliki petugas terbanyak.', besar(T[2]) + ' di semua tempat akan sama pada tahun-tahun berikutnya.'];
    var yes = r.pick(S.filter(function (s) { return s[1]; })), no = r.shuffle(S.filter(function (s) { return !s[1]; })).slice(0, 2), lb = r.shuffle(lebih).slice(0, 2);
    var tbl = '<div class="tbl-soal"><table><thead><tr><th>' + T[1] + '</th>' + th.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + nm.map(function (x, i) { return '<tr><td>' + x + '</td>' + d[i].map(function (v) { return '<td>' + F(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    return item('induktif', P(T[0] + ' selama empat tahun ditunjukkan pada tabel berikut.') + tbl + P('Kesimpulan yang paling didukung data tersebut adalah ….'),
      pick5(r, yes[0], no.map(function (s) { return s[0]; }).concat(lb), function (x) { return x; }), P('<b>' + yes[0] + '</b> Kesimpulan ini dapat dihitung langsung dari tabel. Dua pilihan lain bertentangan dengan angkanya, dan dua lainnya menebak sebab atau masa depan yang tidak ada dalam data.'));
  }

  /* ===================== FIGURAL ===================== */
  var BG = H.BG;
  function svg(isi) { return '<svg viewBox="0 0 100 100" class="fig" aria-hidden="true">' + BG + isi + '</svg>'; }
  function segi(n, R, cx, cy, kls, put) { var p = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (put || 0) * Math.PI / 180 + i * 2 * Math.PI / n; p.push(r4(cx + R * Math.cos(a)).toFixed(1) + ',' + r4(cy + R * Math.sin(a)).toFixed(1)); } return '<polygon points="' + p.join(' ') + '" class="' + kls + '"/>'; }
  function bangun(s, R, kls) { return s === 0 ? '<circle cx="50" cy="50" r="' + R + '" class="' + kls + '"/>' : s === 4 ? '<rect x="' + (50 - R * 0.82) + '" y="' + (50 - R * 0.82) + '" width="' + R * 1.64 + '" height="' + R * 1.64 + '" class="' + kls + '"/>' : segi(s, R * 1.08, 50, s === 3 ? 55 : 50, kls); }
  var NMSEGI = { 0: 'lingkaran', 3: 'segitiga', 4: 'persegi', 5: 'segi lima', 6: 'segi enam', 7: 'segi tujuh', 8: 'segi delapan' };
  function petak(c) { var h = ''; for (var i = 0; i < 9; i++) h += '<rect x="' + (17 + (i % 3) * 22) + '" y="' + (17 + Math.floor(i / 3) * 22) + '" width="22" height="22" class="' + (c.indexOf(i) >= 0 ? 'fs' : 'fo') + '"/>'; return svg(h); }
  var TEPI = [0, 1, 2, 5, 8, 7, 6, 3];
  function jarum(a, b) { var t = function (g, L, k) { var x = 50 + L * Math.sin(g * Math.PI / 180), y = 50 - L * Math.cos(g * Math.PI / 180); return '<line x1="50" y1="50" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="fl"' + (k ? ' style="stroke-width:7"' : '') + '/>'; }; return svg('<circle cx="50" cy="50" r="40" class="fo"/>' + t(a, 34) + t(b, 21, 1)); }
  function juring(n, k, mulai) { var h = '<circle cx="50" cy="50" r="38" class="fo"/>', a = 2 * Math.PI / n; for (var i = 0; i < n; i++) { var x = function (t) { return (50 + 38 * Math.sin(t)).toFixed(1) + ' ' + (50 - 38 * Math.cos(t)).toFixed(1); }, on = ((i - mulai) % n + n) % n < k; h += '<path d="M50 50L' + x(i * a) + 'A38 38 0 0 1 ' + x((i + 1) * a) + 'Z" class="' + (on ? 'fs' : 'fo') + '"/>'; } return svg(h); }
  function baris(sel) { return '<div class="figrow">' + sel.join('') + H.figQ() + '</div>'; }
  function akhirSerial(r, sel, ans, alt, fmt, kunci, bahas, isi) { return item('serial', P('Perhatikan rangkaian gambar berikut.') + baris(sel) + P('Gambar yang tepat untuk menggantikan tanda tanya adalah ….'), pick5(r, ans, r.shuffle(alt), fmt, kunci, isi), P(bahas), { fig: true }); }
  var SERIAL = [
    function segiBertambah(r) {
      var a = 3, naik = r.chance(0.7), f0 = r.int(0, 1), g = r.chance(0.6), at = function (i) { return { s: naik ? a + i : 7 - i, f: g ? (f0 + i) % 2 : f0 }; }, fmt = function (c) { return svg(bangun(c.s, 34, c.f ? 'fs' : 'fo')); }, ans = at(4), k = function (c) { return c.s + '|' + c.f; };
      return akhirSerial(r, [0, 1, 2, 3].map(function (i) { return fmt(at(i)); }), ans, [{ s: ans.s, f: 1 - ans.f }, { s: ans.s + (naik ? -1 : 1), f: ans.f }, { s: ans.s + 1, f: ans.f }, { s: ans.s + (naik ? -1 : 1), f: 1 - ans.f }, { s: 0, f: ans.f }], fmt, k,
        'Banyak sisi ' + (naik ? 'bertambah' : 'berkurang') + ' satu pada setiap langkah' + (g ? ' dan warnanya bergantian hitam dan putih' : '') + '. Gambar berikutnya adalah <b>' + (NMSEGI[ans.s] || 'segi ' + ans.s) + ' ' + (ans.f ? 'hitam' : 'putih') + '</b>.');
    },
    function petakJalan(r) {
      var a = r.int(0, 7), b = (a + r.pick([2, 3, 4, 5])) % 8, s1 = r.pick([1, 2, 3]), s2 = r.pick([1, -1, 2, -2, 0].filter(function (x) { return x !== s1; })), at = function (i) { return [TEPI[((a + s1 * i) % 8 + 8) % 8], TEPI[((b + s2 * i) % 8 + 8) % 8]]; }, k = function (c) { return c.slice().sort().join(','); }, ans = at(4);
      if ([0, 1, 2, 3, 4].some(function (i) { var x = at(i); return x[0] === x[1]; })) return null;
      var alt = []; [-1, 1, 2].forEach(function (g) { alt.push([TEPI[((a + s1 * 4 + g) % 8 + 8) % 8], ans[1]], [ans[0], TEPI[((b + s2 * 4 + g) % 8 + 8) % 8]]); }); alt.push(at(3));
      var geser = function (s) { return s === 0 ? 'diam di tempat' : 'bergeser ' + Math.abs(s) + ' petak ' + (s > 0 ? 'searah' : 'berlawanan arah') + ' jarum jam'; };
      return akhirSerial(r, [0, 1, 2, 3].map(function (i) { return petak(at(i)); }), ans, alt.filter(function (c) { return c[0] !== c[1]; }), petak, k, 'Ikuti tepi kotak. Petak hitam pertama ' + geser(s1) + ', dan petak hitam kedua ' + geser(s2) + ' pada setiap langkah.', function () { return r.shuffle(range(0, 8)).slice(0, 2); });
    },
    function duaJarum(r) {
      var a = 45 * r.int(0, 7), b = 45 * r.int(0, 7), s1 = r.pick([45, 90, -45, -90]), s2 = r.pick([45, 90, -45, -90, 135].filter(function (x) { return x !== s1; })), n = function (x) { return ((x % 360) + 360) % 360; }, at = function (i) { return [n(a + s1 * i), n(b + s2 * i)]; }, fmt = function (c) { return jarum(c[0], c[1]); }, ans = at(4), k = function (c) { return n(c[0]) + '|' + n(c[1]); };
      var pt = function (s) { return Math.abs(s) + '° ' + (s > 0 ? 'searah' : 'berlawanan arah') + ' jarum jam'; };
      return akhirSerial(r, [0, 1, 2, 3].map(function (i) { return fmt(at(i)); }), ans, [[ans[0] + 45, ans[1]], [ans[0], ans[1] + 45], [ans[0] - 45, ans[1]], [ans[0], ans[1] - 45], [ans[1], ans[0]], [ans[0] + 180, ans[1]]], fmt, k, 'Jarum panjang berputar ' + pt(s1) + ', sedangkan jarum pendek yang tebal berputar ' + pt(s2) + ' pada setiap langkah.');
    },
    function juringTambah(r) {
      var n = r.pick([6, 8]), m = r.int(0, n - 1), g = r.pick([1, 2, -1]), k0 = 1, at = function (i) { return [k0 + i, ((m + g * i) % n + n) % n]; }, fmt = function (c) { return juring(n, c[0], c[1]); }, ans = at(4), k = function (c) { return c[0] + '|' + ((c[1] % n) + n) % n; };
      return akhirSerial(r, [0, 1, 2, 3].map(function (i) { return fmt(at(i)); }), ans, [[ans[0] - 1, ans[1]], [ans[0], ans[1] + 1], [ans[0], ans[1] - 1], [ans[0] - 1, ans[1] + 1], [ans[0], ans[1] + 3]], fmt, k, 'Bagian hitam bertambah satu juring setiap langkah, dan titik awalnya bergeser ' + Math.abs(g) + ' juring ' + (g > 0 ? 'searah' : 'berlawanan arah') + ' jarum jam. Pada gambar kelima ada <b>' + ans[0] + ' juring hitam</b>.');
    }
  ];
  function luarDalam(c) { return svg(bangun(c.l, 38, c.fl ? 'fs' : 'fo') + (c.d === c.l && !c.fl && !c.fd ? bangun(c.d, 17, 'fo') : bangun(c.d, 17, c.fd ? 'fs' : 'fo'))); }
  function kLD(c) { return [c.l, c.d, c.fl, c.fd].join('|'); }
  var ANALOGI = [
    function tukarBangun(r) {
      var s = r.shuffle([0, 3, 4, 5, 6]), A = { l: s[0], d: s[1], fl: 0, fd: r.int(0, 1) }, C = { l: s[2], d: s[3], fl: 0, fd: r.int(0, 1) }, T = r.pick([
        ['bangun luar dan dalam bertukar tempat', function (x) { return { l: x.d, d: x.l, fl: 0, fd: x.fd }; }],
        ['bangun luar dan dalam bertukar tempat, lalu warna bangun dalam dibalik', function (x) { return { l: x.d, d: x.l, fl: 0, fd: 1 - x.fd }; }],
        ['warna bangun dalam dibalik', function (x) { return { l: x.l, d: x.d, fl: 0, fd: 1 - x.fd }; }]]);
      var ans = T[1](C), alt = [{ l: C.l, d: C.d, fl: 0, fd: C.fd }, { l: C.d, d: C.l, fl: 0, fd: 1 - ans.fd }, { l: C.l, d: C.d, fl: 0, fd: 1 - C.fd }, { l: C.d, d: C.d, fl: 0, fd: ans.fd }, { l: C.d, d: s[4], fl: 0, fd: ans.fd }, { l: s[4], d: C.l, fl: 0, fd: ans.fd }];
      return soalAnalogi(r, luarDalam(A), luarDalam(T[1](A)), luarDalam(C), ans, alt, luarDalam, kLD, 'Dari gambar pertama ke gambar kedua, ' + T[0] + '. Terapkan hal yang sama pada gambar ketiga.');
    },
    function tambahSisi(r) {
      var a = r.int(3, 5), c = r.pick([3, 4, 5, 6].filter(function (x) { return x !== a; })), d = r.pick([1, 2]), f = r.int(0, 1), balik = r.chance(0.5), x = function (s, w2) { return { s: s, f: w2 }; }, fmt = function (q) { return svg(bangun(q.s, 34, q.f ? 'fs' : 'fo')); }, k = function (q) { return q.s + '|' + q.f; };
      if (c + d > 8 || a + d > 8) d = 1; var ans = x(c + d, balik ? 1 - f : f);
      return soalAnalogi(r, fmt(x(a, f)), fmt(x(a + d, balik ? 1 - f : f)), fmt(x(c, f)), ans, [x(c + d, 1 - ans.f), x(c, ans.f), x(c + d + 1, ans.f), x(c + d - 1 < 3 ? c + 3 : c + d - 1, ans.f), x(c - 1 < 3 ? 0 : c - 1, ans.f), x(0, ans.f)], fmt, k, 'Banyak sisi bertambah ' + d + (balik ? ' dan warnanya dibalik' : '') + '. ' + besar(NMSEGI[c]) + ' menjadi <b>' + (NMSEGI[ans.s] || 'segi ' + ans.s) + '</b>.');
    },
    function putarPetak(r) {
      var acak = function () { return r.shuffle(range(0, 8)).slice(0, 3); }, T = r.pick([
        ['diputar 90° searah jarum jam', function (i) { return (i % 3) * 3 + 2 - Math.floor(i / 3); }], ['diputar 180°', function (i) { return 8 - i; }], ['dicerminkan kiri-kanan', function (i) { return Math.floor(i / 3) * 3 + 2 - i % 3; }], ['dicerminkan atas-bawah', function (i) { return (2 - Math.floor(i / 3)) * 3 + i % 3; }]]);
      var k = function (c) { return c.slice().sort().join(','); }, A, C, t = 0; do { A = acak(); } while (k(A.map(T[1])) === k(A) && t++ < 30); do { C = acak(); } while ((k(C.map(T[1])) === k(C) || k(C) === k(A)) && t++ < 60);
      var ans = C.map(T[1]), sem = [function (i) { return (i % 3) * 3 + 2 - Math.floor(i / 3); }, function (i) { return 8 - i; }, function (i) { return Math.floor(i / 3) * 3 + 2 - i % 3; }, function (i) { return (2 - Math.floor(i / 3)) * 3 + i % 3; }, function (i) { return (2 - i % 3) * 3 + Math.floor(i / 3); }];
      return soalAnalogi(r, petak(A), petak(A.map(T[1])), petak(C), ans, sem.map(function (f) { return C.map(f); }).concat([C]), petak, k, 'Gambar kedua adalah gambar pertama yang ' + T[0] + '.', acak);
    }
  ];
  function soalAnalogi(r, a, b, c, ans, alt, fmt, kunci, bahas, isi) {
    return item('analogi', P('Hubungan gambar pertama dengan gambar kedua sama dengan hubungan gambar ketiga dengan gambar keempat.') + '<div class="figrow">' + a + '<span class="figop">:</span>' + b + '<span class="figop">=</span>' + c + '<span class="figop">:</span>' + H.figQ() + '</div>' + P('Gambar yang tepat untuk menggantikan tanda tanya adalah ….'), pick5(r, ans, r.shuffle(alt), fmt, kunci, isi), P(bahas), { fig: true });
  }
  function kisi(sel) { return '<div class="figgrid">' + sel.join('') + H.figQ() + '</div>'; }
  function soalMatriks(r, sel, ans, alt, fmt, kunci, bahas, isi) { return item('matriks', P('Perhatikan susunan gambar berikut.') + kisi(sel) + P('Gambar yang tepat untuk mengisi tanda tanya adalah ….'), pick5(r, ans, r.shuffle(alt), fmt, kunci, isi), P(bahas), { fig: true }); }
  var MATRIKS = [
    function luarDalamKisi(r) {
      var s = r.shuffle([0, 3, 4, 5, 6]), L = s.slice(0, 3), D = r.shuffle(s.slice(0, 3)), fd = [r.int(0, 1), r.int(0, 1), r.int(0, 1)], c = function (i, j) { return { l: L[i], d: D[j], fl: 0, fd: fd[j] }; }, sel = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (i + j < 4) sel.push(luarDalam(c(i, j)));
      var ans = c(2, 2), alt = [c(2, 1), c(1, 2), c(2, 0), { l: ans.d, d: ans.l, fl: 0, fd: ans.fd }, { l: ans.l, d: ans.d, fl: 0, fd: 1 - ans.fd }, c(0, 2)];
      return soalMatriks(r, sel, ans, alt, luarDalam, kLD, 'Bangun luar sama pada setiap baris, sedangkan bangun dalam dan warnanya sama pada setiap kolom. Jadi jawabannya <b>' + NMSEGI[ans.l] + ' berisi ' + NMSEGI[ans.d] + ' ' + (ans.fd ? 'hitam' : 'putih') + '</b>.', function () { return { l: r.pick([0, 3, 4, 5, 6]), d: r.pick([0, 3, 4, 5, 6]), fl: 0, fd: r.int(0, 1) }; });
    },
    function jumlahTitik(r) {
      var tambah = r.chance(0.6), br = [], titik = function (n) { var p = { 1: [4], 2: [3, 5], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8], 7: [0, 2, 3, 4, 5, 6, 8], 8: [0, 1, 2, 3, 5, 6, 7, 8], 9: [0, 1, 2, 3, 4, 5, 6, 7, 8] }[n] || []; return svg(p.map(function (i) { return '<circle cx="' + (26 + (i % 3) * 24) + '" cy="' + (26 + Math.floor(i / 3) * 24) + '" r="8" class="fs"/>'; }).join('')); };
      for (var i = 0; i < 3; i++) { var a = tambah ? r.int(1, 5) : r.int(4, 9), b = tambah ? r.int(1, 9 - a > 4 ? 4 : 9 - a) : r.int(1, a - 1); br.push([a, b, tambah ? a + b : a - b]); }
      var sel = []; br.forEach(function (x, i) { x.forEach(function (v, j) { if (i + j < 4) sel.push(titik(v)); }); }); var ans = br[2][2];
      return soalMatriks(r, sel, ans, [ans + 1, ans - 1, ans + 2, ans - 2, br[2][0], ans + 3].filter(function (v) { return v > 0 && v < 10; }), titik, String, 'Pada setiap baris, banyak titik di kolom ketiga adalah ' + (tambah ? 'jumlah' : 'selisih') + ' titik di kolom pertama dan kedua: ' + br[2][0] + (tambah ? ' + ' : ' − ') + br[2][1] + ' = <b>' + ans + ' titik</b>.', function (g) { var v = (ans + g) % 9 + 1; return v; });
    },
    function petakGabung(r) {
      var irisan = r.chance(0.35), acak = function (n) { return r.shuffle(range(0, 8)).slice(0, n); }, op = function (a, b) { return range(0, 8).filter(function (i) { return irisan ? a.indexOf(i) >= 0 && b.indexOf(i) >= 0 : a.indexOf(i) >= 0 || b.indexOf(i) >= 0; }); }, k = function (c) { return c.slice().sort().join(',') || '-'; }, br = [], t = 0;
      for (var i = 0; i < 3; i++) { var a, b; do { a = acak(irisan ? 5 : 3); b = acak(irisan ? 5 : 3); } while ((op(a, b).length < 1 || k(a) === k(b) || (!irisan && op(a, b).length > 5)) && t++ < 100); br.push([a, b, op(a, b)]); }
      var sel = []; br.forEach(function (x, i) { x.forEach(function (v, j) { if (i + j < 4) sel.push(petak(v)); }); });
      var A = br[2][0], B = br[2][1], ans = br[2][2], balik = function (c, i) { return c.indexOf(i) >= 0 ? c.filter(function (x) { return x !== i; }) : c.concat([i]); };
      return soalMatriks(r, sel, ans, [A, B, balik(ans, r.int(0, 8)), balik(ans, r.int(0, 8)), range(0, 8).filter(function (i) { return (A.indexOf(i) >= 0) !== (B.indexOf(i) >= 0); })], petak, k, 'Pada setiap baris, petak hitam di kolom ketiga adalah ' + (irisan ? 'petak yang hitam pada kedua gambar sebelumnya.' : 'gabungan petak hitam dari dua gambar sebelumnya.'), function () { return balik(ans, r.int(0, 8)); });
    }
  ];

  function acakPola(daftarPola) { return function (r) { for (var i = 0; i < 30; i++) { var x = r.pick(daftarPola)(r); if (x) return x; } return daftarPola[0](r); }; }
  var G2 = {
    berhitung: acakPola(BERHITUNG), deret: acakPola(DERET), perbandingan: acakPola(PERB), cerita: acakPola(CERITA),
    analitis: function (r) { return r.pick([ulang(urutan), ulang(urutan), ulang(penugasan), ulang(pilihTim), meja])(r); },
    induktif: tabelData, serial: acakPola(SERIAL), analogi: acakPola(ANALOGI), matriks: acakPola(MATRIKS)
  };
  var lama = SC.GEN.fromRef.bind(SC.GEN);
  SC.GEN2 = { versi: VERSI, jenis: Object.keys(G2), pola: { berhitung: BERHITUNG, deret: DERET, perbandingan: PERB, cerita: CERITA, serial: SERIAL, analogi: ANALOGI, matriks: MATRIKS, analitis: [urutan, penugasan, pilihTim, meja], induktif: [tabelData] } };
  SC.GEN.make2 = function (jenis, seed) { var it = G2[jenis](SC.Rng(seed >>> 0)); it.id = VERSI + ':' + jenis + ':' + (seed >>> 0); it.gen = true; it.fix = true; return it; };
  SC.GEN.punya2 = function (jenis) { return !!G2[jenis]; };
  SC.GEN.fromRef = function (ref) { var p = String(ref).split(':'); return p[0] === VERSI ? (G2[p[1]] ? SC.GEN.make2(p[1], +p[2]) : null) : lama(ref); };
  /* Soal baru: dua pertiga memakai pola g2, sisanya pola g1. */
  SC.GEN.baru = function (jenis, seed) { var g1 = SC.GEN.types.indexOf(jenis) >= 0; return G2[jenis] && (!g1 || (seed >>> 5) % 3) ? SC.GEN.make2(jenis, seed) : SC.GEN.make(jenis, seed); };
})(window);

/* Membuat _src/contoh-gen.json: contoh soal TIU dari generator untuk halaman kumpulan soal.
   Jalankan bila pola di gen.js atau gen2.js berubah:  node _src/contoh-gen.cjs */
const fs = require('fs'), path = require('path'), vm = require('vm');
const akar = path.join(__dirname, '..'), kosong = () => ({ getAttribute() { return null; }, addEventListener() {}, classList: { add() {}, remove() {} } });
const ctx = { console, Intl, Math, Date, JSON, setTimeout, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} }, navigator: {}, location: { protocol: 'http:', hostname: 'x' }, matchMedia: () => ({ matches: false }),
  document: { querySelector() { return null; }, querySelectorAll() { return []; }, getElementById() { return null; }, addEventListener() {}, readyState: 'complete', documentElement: kosong(), createElement: kosong, body: kosong() } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['core.js', 'gen.js', 'gen2.js']) vm.runInContext(fs.readFileSync(path.join(akar, 'assets/js', f), 'utf8'), ctx, { filename: f });
const { SC } = ctx, hasil = {};
function ambil(jenis, n, awal) {
  const pola = SC.GEN2.pola[jenis] || [], out = [], lihat = new Set(), pakai = {};
  for (let seed = awal; out.length < n && seed < awal + 6000; seed += 37) {
    const it = SC.GEN.baru(jenis, seed), inti = it.q.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/\d+/g, '#').slice(0, 90);
    if (lihat.has(it.q) || (pakai[inti] || 0) >= Math.max(1, Math.ceil(n / Math.max(6, pola.length)))) continue;
    lihat.add(it.q); pakai[inti] = (pakai[inti] || 0) + 1;
    out.push({ q: it.q, o: it.o, a: it.a, p: it.p, fig: it.fig ? 1 : undefined });
  }
  return out;
}
hasil.deret = ambil('deret', 20, 90001); hasil.berhitung = ambil('berhitung', 20, 90101); hasil.perbandingan = ambil('perbandingan', 18, 90201); hasil.cerita = ambil('cerita', 20, 90301);
hasil.analitis = ambil('analitis', 6, 90401); hasil.induktif = ambil('induktif', 6, 90501);
const g = (j, s) => { const out = [], lihat = new Set(); for (let seed = s; out.length < 4 && seed < s + 9000; seed += 41) { const it = SC.GEN.baru(j, seed); if (lihat.has(it.p)) continue; lihat.add(it.p); out.push({ q: it.q, o: it.o, a: it.a, p: it.p, fig: 1 }); } return out; };
hasil.figural = [].concat(g('serial', 90601), g('analogi', 90701), g('matriks', 90801));
fs.writeFileSync(path.join(__dirname, 'contoh-gen.json'), JSON.stringify(hasil));
console.log(Object.keys(hasil).map(k => k + ' ' + hasil[k].length).join(', '), fs.statSync(path.join(__dirname, 'contoh-gen.json')).size);

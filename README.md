# SiapCPNS

Portal persiapan CPNS gratis: 12 paket simulasi CAT SKD (TWK, TIU, TKP) dengan penilaian dan ambang batas sesuai KepmenPANRB Nomor 674 Tahun 2026, latihan per materi dengan pembahasan, latihan SKB per jabatan, alat bantu (nilai SKD, nilai akhir, peringkat, jadwal belajar, kartu hafalan, hitung cepat, cetak soal, wawancara, cek usia, ceklis), info seleksi ASN beserta sumber resmi, dan riwayat nilai yang tersimpan di perangkat pengguna. Situs statis tanpa server dan tanpa login.

Situs: https://urusanku.id/siapcpns/

## Isi

- `index.html`, `simulasi/`, `latihan/`, `skb/`, `alat/`, `hafalan/`, `soal/<materi>/`, `materi/`, `info/`, `riwayat/`, `tentang/`: halaman hasil build.
- `soal/`: bank soal berformat teks (lihat `soal/README.md`).
- `assets/js/gen.js`, `gen2.js`: generator soal TIU (deterministik per seed). Pola di `gen.js` dan nomor versi `g1`, `g2` jangan diubah karena dipakai riwayat pengguna.
- `assets/js/fakta.js`: soal hafalan TWK otomatis dan kartu hafalan dari `soal/fakta.txt`.
- `assets/js/cat.js`: mesin ujian bergaya CAT, penilaian, hasil, dan pembahasan.
- `assets/js/skb.js`: latihan SKB. `assets/js/alat.js` dan `alat2.js`: alat bantu.
- `_src/`: sumber halaman (`pages-*.html`), `halaman_bank.py` (halaman SKB, hafalan, dan kumpulan soal), `contoh-gen.cjs`, `build.py`, dan `cek_soal.py`.

## Mengubah halaman

```
python3 _src/build.py     # membangun ulang halaman, sitemap, manifest, dan service worker
python3 _src/cek_soal.py  # memeriksa format bank soal
```

Dukung pengembangan lewat [Saweria](https://saweria.co/raditsalju). Alat berkas lamaran: [Alatku](https://urusanku.id/alatku/).

SiapCPNS tidak berafiliasi dengan BKN maupun Kementerian PANRB. Soal disusun sendiri mengikuti kisi-kisi resmi.

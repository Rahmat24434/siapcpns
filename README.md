# SiapCPNS

Portal persiapan CPNS gratis: simulasi CAT SKD (TWK, TIU, TKP) dengan penilaian dan ambang batas sesuai KepmenPANRB Nomor 674 Tahun 2026, latihan soal per materi dengan pembahasan, info seleksi ASN beserta sumber resmi, dan riwayat nilai yang tersimpan di perangkat pengguna. Situs statis tanpa server dan tanpa login.

Situs: https://rahmat24434.github.io/siapcpns/

## Isi

- `index.html`, `simulasi/`, `latihan/`, `info/`, `riwayat/`, `tentang/`: halaman hasil build.
- `soal/`: bank soal berformat teks (lihat `soal/README.md`). Menambah soal tidak perlu build.
- `assets/js/gen.js`: generator soal TIU numerik dan figural (deterministik per seed).
- `assets/js/cat.js`: mesin ujian bergaya CAT, penilaian, hasil, dan pembahasan.
- `_src/`: sumber halaman (`pages-*.html`), `build.py`, dan `cek_soal.py`.

## Mengubah halaman

```
python3 _src/build.py     # membangun ulang halaman, sitemap, manifest, dan service worker
python3 _src/cek_soal.py  # memeriksa format bank soal
```

Dukung pengembangan lewat [Saweria](https://saweria.co/raditsalju). Alat berkas lamaran: [Alatku](https://rahmat24434.github.io/alatku/).

SiapCPNS tidak berafiliasi dengan BKN maupun Kementerian PANRB. Soal disusun sendiri mengikuti kisi-kisi resmi.

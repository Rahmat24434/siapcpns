# Bank soal SiapCPNS

Berkas `p*-twk.txt`, `p*-tiu.txt`, dan `p*-tkp.txt` adalah sumber soal SKD. Saat situs dibangun, semuanya disatukan menjadi `bank.txt`, satu-satunya berkas soal SKD yang diunduh peramban.

| Berkas | Isi |
| --- | --- |
| `p1-…` sampai `p12-…` | soal tertulis SKD, 85 soal per paket |
| `bank.txt` | gabungan otomatis, jangan diubah langsung |
| `fakta.txt` | tabel hafalan: sumber soal hafalan otomatis, kartu hafalan, dan halaman `hafalan/` |
| `skb-<jabatan>.txt` | soal SKB, topiknya ditulis di baris `##` setelah tanda `\|` |
| `wawancara.txt` | pertanyaan latihan wawancara |

Folder `soal/twk-…`, `soal/tiu-…`, dan `soal/tkp-…` berisi halaman kumpulan soal hasil build.

Untuk menambah soal:

1. Tulis soal di berkas yang ada, atau buat berkas baru (misalnya `p5-twk.txt`).
2. Jika berkas baru, tambahkan namanya ke `index.json`.
3. Jalankan `python3 _src/cek_soal.py`, lalu `python3 _src/build.py`.
4. Simpan dan unggah (push).

## Format

```
@paket 5                 ← semua soal di bawahnya masuk Paket 5 (hapus baris ini untuk soal bank umum)

## twk.pancasila         ← subtes.materi (lihat daftar di bawah)
Teks soal. Boleh beberapa baris.
Baris kosong = paragraf baru.
- pilihan salah
* pilihan benar          ← TWK/TIU: tandai tepat satu dengan *
- pilihan salah
- pilihan salah
- pilihan salah
> Pembahasan singkat.
```

Soal TKP memakai skor di akhir setiap pilihan, masing-masing 1 sampai 5 tepat sekali:

```
## tkp.pelayanan
Situasi …
- pilihan [3]
- pilihan [5]
- pilihan [1]
- pilihan [4]
- pilihan [2]
> Alasan pilihan bernilai 5.
```

Aturan:
- Tepat 5 pilihan per soal. Pilihan diacak saat ujian, jadi pembahasan jangan menyebut huruf (A, B, …).
- Jangan awali baris teks soal dengan `- ` atau `* ` karena dianggap pilihan. Gunakan `•` untuk butir syarat.
- `**tebal**` dan `__garis bawah__` didukung.
- Tambahkan `| tetap` di baris `##` bila urutan pilihan tidak boleh diacak, contoh `## tiu.analitis | tetap`.

## Materi

- TWK: `pancasila`, `uud`, `nkri`, `bhinneka`, `nasionalisme`, `integritas`, `belanegara`, `bahasa`
- TIU (ditulis manual): `silogisme`, `induktif`, `analitis`
- TIU (dibuat generator, tidak perlu ditulis): `berhitung`, `deret`, `perbandingan`, `cerita`, `serial`, `analogi`, `matriks`
- TKP: `pelayanan`, `jejaring`, `sosbud`, `tik`, `profesionalisme`, `antiradikalisme`

## Komposisi satu paket (110 soal)

- TWK 30: pancasila 4, uud 4, nkri 3, bhinneka 3, nasionalisme 4, integritas 4, belanegara 4, bahasa 4
- TIU 35: silogisme 4, induktif 3, analitis 3 (ditulis), sisanya 25 dibuat generator
- TKP 45: pelayanan 8, jejaring 7, sosbud 7, tik 7, profesionalisme 8, antiradikalisme 8

Paket yang kurang lengkap tetap bisa dipakai; kekurangannya diisi dari bank umum.
Periksa format dengan `python3 _src/cek_soal.py`.

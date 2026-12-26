"""Halaman yang isinya diambil dari bank soal: latihan SKB per jabatan, kumpulan soal per materi, dan tabel hafalan.

Dipakai oleh _src/build.py. Teks pengantar ditulis di sini, isi tabel dan soalnya dibaca dari soal/*.txt.
"""
import hashlib
import html
import json
import os
import random
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TGL = '2026-12-26'
KEP674 = '<li><a href="https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf" target="_blank" rel="noopener">KepmenPANRB Nomor 674 Tahun 2026</a> <span class="resmi">resmi</span></li>'
PERMEN18 = '<li><a href="https://regulasip.id/ebooks/peraturan-menteri-pendayagunaan-aparatur-negara-dan-reformasi-birokrasi-republik-indonesia-nomor-18-tahun-2026-tentang-pengadaan-pegawai-aparatur-sipil-negara" target="_blank" rel="noopener">PermenPANRB Nomor 18 Tahun 2026</a> tentang pengadaan pegawai ASN</li>'
KATA_HUT = '<li><a href="https://katadata.co.id/lifestyle/varia/6b1fae9c6cabf/cpns-kemenhut-2026-rincian-70000-formasi-syarat-dan-gaji" target="_blank" rel="noopener">Katadata: rincian formasi Kementerian Kehutanan</a></li>'
KATA_ALL = '<li>Katadata, rincian formasi CPNS 2026 per jabatan (14 Desember 2026)</li>'
BKN24 = '<li>Surat Kementerian PANRB Nomor B/5457/M.SM.01.00/2024 tentang materi SKB CPNS 2024. Materi 2026 bisa berbeda, jadi periksa pengumuman instansimu.</li>'


def E(t):
    return html.escape(t, quote=False)


def md(text):
    t = E(text)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'__(.+?)__', r'<u>\1</u>', t)
    return ''.join('<p>' + p.replace('\n', '<br>') + '</p>' for p in re.split(r'\n{2,}', t.strip()) if p.strip())


def baca_soal(fn):
    """Baca satu berkas soal menjadi daftar {s, m, tp, q, o:[(teks, benar)], p, pk}."""
    out, cur, paket = [], None, None
    for raw in open(os.path.join(ROOT, 'soal', fn), encoding='utf-8').read().split('\n'):
        line = raw.strip()
        if line.lower().startswith('@paket'):
            paket = int(re.sub(r'\D', '', line) or 0)
        elif line.startswith('##'):
            bag = [x.strip() for x in line[2:].split('|')]
            s, m = bag[0].lower().split('.')
            cur = {'s': s, 'm': m, 'tp': next((x for x in bag[1:] if x.lower() != 'tetap'), ''), 'tetap': any(x.lower() == 'tetap' for x in bag[1:]), 'q': [], 'o': [], 'p': [], 'pk': paket}
            out.append(cur)
        elif line.startswith('#') or cur is None:
            continue
        elif re.match(r'^[-*] ', line):
            cur['o'].append((line[2:].strip(), line[0] == '*'))
        elif line.startswith('>'):
            cur['p'].append(line[1:].strip())
        elif not cur['o']:
            cur['q'].append(raw.rstrip())
    return out


def daftar_soal(items):
    """Soal dengan pilihan A sampai E dan jawaban yang bisa dibuka."""
    out = ['<ol class="contoh-soal">']
    for it in items:
        q = '\n'.join(it['q'])
        o = it['o'] if it.get('tetap') else random.Random(hashlib.sha1(q.encode()).hexdigest()).sample(it['o'], len(it['o']))
        if it['s'] == 'tkp':
            nilai = [int(re.search(r'\[(\d)\]\s*$', x[0]).group(1)) for x in o]
            teks = [x[0].rsplit('[', 1)[0].strip() for x in o]
            kunci = 'Nilai tertinggi: <b>' + 'ABCDE'[nilai.index(5)] + '</b>. Nilai tiap pilihan: ' + ', '.join(f'{"ABCDE"[i]} {v}' for i, v in enumerate(nilai)) + '.'
        else:
            teks = [x[0] for x in o]
            kunci = 'Jawaban: <b>' + 'ABCDE'[[x[1] for x in o].index(True)] + '</b>.'
        out.append(f'<li>{md(q)}<ol>' + ''.join(f'<li>{md(t)}</li>' for t in teks) + f'</ol><details><summary>Lihat jawaban</summary><p>{kunci}</p>{md(chr(10).join(it["p"]))}</details></li>')
    out.append('</ol>')
    return ''.join(out)


def daftar_buatan(items):
    """Soal dari generator (gen.js, gen2.js); teksnya sudah berbentuk HTML."""
    out = ['<ol class="contoh-soal">']
    for it in items:
        fig = ' class="opsi-gambar"' if it.get('fig') else ''
        out.append(f'<li>{it["q"]}<ol{fig}>' + ''.join(f'<li>{o}</li>' for o in it['o']) + f'</ol><details><summary>Lihat jawaban</summary><p>Jawaban: <b>{"ABCDE"[it["a"]]}</b>.</p>{it["p"]}</details></li>')
    out.append('</ol>')
    return ''.join(out)


# ---------------------------------------------------------------- SKB
SKB = [
    dict(k='polhut', slug='polisi-kehutanan', nama='Polisi Kehutanan', formasi='60.000',
         lead='Latih UU Kehutanan, konservasi, patroli, karhutla, dan penegakan hukum untuk jabatan dengan formasi terbanyak di CPNS 2026.',
         fakta=[('Formasi 2026', '60.000 di Kementerian Kehutanan'), ('Pendidikan', 'SMA/SMK, D-3, S-1/D-4'), ('Tinggi badan jenjang pemula', 'Laki-laki 162 cm, perempuan 158 cm')],
         materi=['UU ASN, UU Kehutanan, dan UU Konservasi Sumber Daya Alam Hayati dan Ekosistemnya', 'Wawasan kehutanan dan pengelolaan kawasan hutan', 'Pencegahan dan pemberantasan perusakan hutan', 'Kebakaran hutan dan lahan', 'Penjagaan, patroli, dan kesamaptaan'],
         tip='Hafalkan dulu fungsi kawasan hutan dan kewenangan polisi kehutanan. Dua hal itu menjadi dasar banyak soal kasus di lapangan.', sumber=[KATA_HUT, BKN24]),
    dict(k='manggala', slug='manggala-agni', nama='Manggala Agni', formasi='5.465',
         lead='Latih pencegahan, deteksi titik panas, pemadaman, dan keselamatan kerja di lapangan.',
         fakta=[('Formasi 2026', '5.465'), ('Bidang tugas', 'Pengendalian kebakaran hutan dan lahan')],
         materi=['Regulasi kehutanan dan pengendalian kebakaran', 'Sekat bakar, sekat kanal, dan pencegahan', 'Peringatan dini, patroli, dan pengecekan titik panas', 'Pemadaman darat dan udara', 'Penyelamatan serta inventarisasi areal terbakar'],
         tip='Pahami segitiga api lebih dulu. Hampir semua teknik pemadaman bisa dijelaskan dari unsur mana yang diputus.', sumber=[KATA_HUT, KATA_ALL, BKN24]),
    dict(k='statistisi', slug='statistisi', nama='Statistisi', formasi='7.002',
         lead='Latih statistik dasar, penarikan sampel, pengumpulan dan pengolahan data, sampai indikator ekonomi dan sosial.',
         fakta=[('Formasi 2026', '7.002'), ('Banyak dibutuhkan', 'Badan Pusat Statistik dan pemerintah daerah')],
         materi=['Dasar statistik dan peluang', 'Persiapan survei dan penarikan sampel', 'Pengumpulan serta pengolahan data', 'Analisis dan penyajian', 'Diseminasi dan metadata'],
         tip='Kerjakan soal hitungan tanpa kalkulator. Median, varians, dan perubahan indeks muncul dalam angka yang masih bisa dihitung tangan.', sumber=[KATA_ALL, BKN24]),
    dict(k='prakom', slug='pranata-komputer', nama='Pranata Komputer', formasi='',
         lead='Latih jaringan, basis data, pemrograman, keamanan informasi, dan tata kelola TI.',
         fakta=[('Contoh formasi 2026', '283 di Badan Pusat Statistik'), ('Dibuka di', 'Banyak kementerian, lembaga, dan pemerintah daerah')],
         materi=['Teknologi informasi dasar dan jaringan', 'Sistem informasi dan basis data', 'Kriptografi dan keamanan informasi', 'Penanganan insiden siber', 'Standar dan tata kelola TI'],
         tip='Kuasai hitungan subnet dan membaca potongan algoritma. Keduanya bisa dilatih cepat dan jawabannya pasti.', sumber=[KATA_ALL, BKN24]),
    dict(k='auditor', slug='auditor', nama='Auditor', formasi='1.500',
         lead='Latih pengendalian intern, standar audit, risiko, bukti, temuan, dan pencegahan kecurangan.',
         fakta=[('Formasi 2026', '1.500'), ('Bidang tugas', 'Pengawasan intern di BPKP dan inspektorat')],
         materi=['Standar audit dan kode etik', 'Perencanaan audit berbasis risiko', 'Tata kelola dan pengendalian intern', 'Bukti, prosedur, dan kertas kerja audit', 'Kecurangan dan tindak lanjut'],
         tip='Latih memisahkan kondisi, kriteria, sebab, dan akibat dalam satu kalimat temuan. Pola itu sering dipakai dalam soal kasus.', sumber=[KATA_ALL, BKN24]),
    dict(k='pemasyarakatan', slug='pengaman-pemasyarakatan', nama='Pengaman Pemasyarakatan', formasi='2.680',
         lead='Latih UU Pemasyarakatan, pengamanan, hak warga binaan, dan dasar hukum pidana untuk calon petugas lapas dan rutan.',
         fakta=[('Formasi 2026', '2.680 untuk jenjang pemula'), ('Bidang tugas', 'Pengamanan di lapas, rutan, dan LPKA')],
         materi=['UU Nomor 22 Tahun 2022 tentang Pemasyarakatan', 'Hak tahanan, anak, dan warga binaan', 'Penjagaan, penggeledahan, dan pencegahan gangguan keamanan', 'KUHP baru, narkotika, dan peradilan anak', 'Pelayanan kunjungan dan hak asasi manusia'],
         tip='Pada soal kasus, pilih tindakan yang aman, sesuai prosedur, dan tercatat. Tindakan sendirian atau tanpa laporan biasanya bukan jawaban terbaik.', sumber=[KATA_ALL, '<li>UU Nomor 22 Tahun 2022 tentang Pemasyarakatan</li>']),
    dict(k='dosen', slug='dosen', nama='Dosen', formasi='sekitar 18.000',
         lead='Latih regulasi dosen, kurikulum, metodologi penelitian, integritas akademik, dan penjaminan mutu.',
         fakta=[('Formasi 2026', 'sekitar 18.000'), ('Batas usia khusus', 'Sampai 40 tahun untuk yang berkualifikasi doktor')],
         materi=['UU Guru dan Dosen serta tridharma', 'Kurikulum berbasis capaian dan rencana pembelajaran semester', 'Metodologi penelitian', 'Integritas akademik dan publikasi', 'Pengabdian dan penjaminan mutu'],
         tip='SKB dosen juga menguji bidang ilmumu. Sisihkan separuh waktu belajar untuk materi inti program studi yang dilamar.', sumber=[KATA_ALL, KEP674]),
    dict(k='dokter', slug='dokter', nama='Dokter', formasi='8.486',
         lead='Latih kegawatdaruratan, penyakit menular dan tidak menular, kesehatan ibu dan anak, etika, serta kesehatan masyarakat.',
         fakta=[('Formasi 2026', '8.486'), ('Banyak dibutuhkan', 'Rumah sakit pemerintah dan puskesmas'), ('Batas usia khusus', 'Sampai 40 tahun untuk dokter spesialis dan dokter pendidik klinis')],
         materi=['Etika, hukum kesehatan, dan rekam medis', 'Kegawatdaruratan dan bantuan hidup dasar', 'Penyakit menular prioritas dan penyakit tidak menular', 'Kesehatan ibu, bayi, dan balita', 'Epidemiologi, program puskesmas, dan keselamatan pasien'],
         tip='Pada soal kasus, tentukan dulu apakah keadaannya gawat. Bila ya, pilih tindakan penyelamatan sebelum pemeriksaan tambahan. Soal di sini untuk latihan ujian, bukan pedoman pengobatan.', sumber=[KATA_ALL, '<li>UU Nomor 17 Tahun 2023 tentang Kesehatan</li>', '<li>Pedoman Kementerian Kesehatan dan WHO tentang tuberkulosis, dengue, imunisasi, dan tata laksana balita sakit</li>']),
    dict(k='guru', slug='guru', nama='Guru', formasi='',
         lead='Latih kompetensi pedagogik: perkembangan siswa, perencanaan, pelaksanaan, penilaian, dan perlindungan anak.',
         fakta=[('Prioritas 2026', 'Guru Sekolah Terintegrasi dan Sekolah Unggul Garuda'), ('Empat kompetensi', 'Pedagogik, kepribadian, sosial, profesional')],
         materi=['Teori belajar dan perkembangan peserta didik', 'Perencanaan pembelajaran dan diferensiasi', 'Model pembelajaran serta pengelolaan kelas', 'Asesmen dan analisis butir soal', 'Pendidikan karakter dan perlindungan anak'],
         tip='Pada soal kasus kelas, jawaban terbaik biasanya melibatkan siswa, memberi umpan balik, dan menjaga rasa aman.', sumber=['<li><a href="https://infopublik.id/kategori/infografis/998421/cpns-2026-ini-gambaran-formasi-yang-dibutuhkan" target="_blank" rel="noopener">InfoPublik: gambaran formasi CPNS 2026</a></li>', '<li>UU Nomor 14 Tahun 2005 tentang Guru dan Dosen</li>']),
    dict(k='penyuluh', slug='penyuluh-kehutanan', nama='Penyuluh Kehutanan', formasi='1.147',
         lead='Latih metode penyuluhan, kelembagaan petani hutan, teknik kehutanan, dan ekosistem. Cocok juga untuk Pengendali Ekosistem Hutan.',
         fakta=[('Formasi 2026', '1.147 Penyuluh Kehutanan dan 1.136 Pengendali Ekosistem Hutan'), ('Bidang tugas', 'Pendampingan masyarakat di dalam dan sekitar hutan')],
         materi=['UU Nomor 16 Tahun 2006 tentang sistem penyuluhan', 'Metode penyuluhan dan adopsi inovasi', 'Pembinaan kelompok tani hutan', 'Rehabilitasi hutan, agroforestri, dan konservasi tanah', 'Keanekaragaman hayati'],
         tip='Ingat urutan adopsi inovasi: sadar, minat, menilai, mencoba, menerapkan. Banyak soal metode bisa dijawab dari sana.', sumber=[KATA_ALL, KATA_HUT]),
    dict(k='asn', slug='pengetahuan-umum-asn', nama='Pengetahuan Umum ASN', formasi='',
         lead='Latih UU ASN, disiplin, pelayanan publik, keuangan negara, dan administrasi pemerintahan yang dipakai lintas jabatan.',
         fakta=[('Untuk siapa', 'Semua jabatan, terutama teknis dan administrasi'), ('Dasar utama', 'UU Nomor 20 Tahun 2023 tentang ASN')],
         materi=['UU Nomor 20 Tahun 2023 dan nilai BerAKHLAK', 'Disiplin dan kode etik pegawai', 'Pelayanan publik dan keterbukaan informasi', 'Keuangan negara serta pengadaan', 'Administrasi pemerintahan dan arsip'],
         tip='Kerjakan bagian ini lebih dulu bila jabatanmu belum tersedia. Materinya sering menjadi dasar soal jabatan apa pun.', sumber=['<li>UU Nomor 20 Tahun 2023 tentang Aparatur Sipil Negara</li>', KEP674]),
]


def halaman_skb():
    n_asn = len(baca_soal('skb-asn.txt'))
    out, kartu = [], []
    total = 0
    for j in SKB:
        soal = baca_soal(f'skb-{j["k"]}.txt')
        total += len(soal)
        topik = []
        for it in soal:
            if it['tp'] not in topik:
                topik.append(it['tp'])
        umum = '' if j['k'] == 'asn' else f' Simulasinya juga memuat soal pengetahuan umum ASN.'
        contoh, lihat = [], set()
        for it in soal:
            if it['tp'] not in lihat:
                lihat.add(it['tp'])
                contoh.append(it)
        contoh = contoh[:6]
        baris = ''.join(f'<tr><th scope="row">{E(a)}</th><td>{E(b)}</td></tr>' for a, b in j['fakta'])
        body = f'''<section class="page-intro"><div class="wrap">
{{{{CRUMBS}}}}
<h1>Latihan soal SKB {E(j['nama'])}</h1>
<p class="lead">{E(j['lead'])}</p>
<p class="muted">{len(soal)} soal dengan pembahasan, disusun sendiri menurut {len(topik)} topik.{umum}</p>
</div></section>
<div id="app"></div>
<section class="section" data-bawah-skb><div class="wrap prose">
<h2>Sekilas {E(j['nama'])}</h2>
<div class="tbl-wrap"><table><tbody>{baris}<tr><th scope="row">SKB CAT</th><td>100 soal, atau 80 soal untuk jabatan yang banyak hitungannya, dalam 90 menit</td></tr><tr><th scope="row">Penilaian</th><td>Benar 5, salah atau kosong 0. Bobot SKB 60 persen dari nilai akhir</td></tr></tbody></table></div>
<h2>Materi yang perlu dikuasai</h2>
<ul>{''.join('<li>' + E(x) + '</li>' for x in j['materi'])}</ul>
<div class="callout"><p><b>Saran belajar.</b> {E(j['tip'])}</p></div>
<h2>Contoh soal SKB {E(j['nama'])}</h2>
{daftar_soal(contoh)}
<h2>Langkah berikutnya</h2>
<ul><li>Hitung <a href="{{{{B}}}}alat/nilai-akhir-cpns/">nilai akhir SKD dan SKB</a> serta nilai yang kamu butuhkan.</li><li>Siapkan <a href="{{{{B}}}}alat/latihan-wawancara-cpns/">latihan wawancara</a> bila instansimu mengadakannya.</li><li>Lihat <a href="{{{{B}}}}skb/">latihan SKB jabatan lain</a>.</li></ul>
<div class="sumber"><h2>Sumber</h2><ul>{''.join(j['sumber'])}{'' if KEP674 in j['sumber'] else KEP674}</ul><p>Soal di halaman ini adalah latihan buatan sendiri, bukan soal asli SKB.</p></div>
</div></section>'''
        out.append({'path': f'skb/{j["slug"]}/', 'nav': 'skb', 'updated': TGL, 'title': f'Latihan Soal SKB {j["nama"]} CPNS 2026 dan Pembahasan',
                    'desc': f'{len(soal)} soal latihan SKB {j["nama"]} CPNS 2026 dengan pembahasan, simulasi berwaktu, materi yang perlu dikuasai, dan contoh soal. Gratis tanpa daftar.',
                    'crumbs': [['Latihan SKB', 'skb/'], [j['nama'], f'skb/{j["slug"]}/']], 'scripts': ['gen.js', 'cat.js', 'skb.js'], 'init': f"SC.skbPage('{j['k']}');", 'body': body})
        f = f'Formasi 2026: {j["formasi"]}' if j['formasi'] else ('Lintas jabatan' if j['k'] == 'asn' else 'Dibuka di banyak instansi')
        kartu.append(f'<a class="tool" href="{{{{B}}}}skb/{j["slug"]}/"><b>{E(j["nama"])}</b><span>{len(soal)} soal. {E(f)}.</span></a>')
    faq = [['Berapa soal SKB CAT dan berapa waktunya?', '100 soal, atau 80 soal untuk jabatan yang banyak hitungannya. Waktunya 90 menit, dan 120 menit untuk pelamar tunanetra.'],
           ['Kapan SKB CPNS 2026 dilaksanakan?', 'SKB dengan CAT dijadwalkan 30 Maret sampai 6 April 2027, setelah hasil SKD diumumkan 1 sampai 7 Maret 2027.'],
           ['Siapa yang bisa ikut SKB?', 'Peserta yang memenuhi ambang batas SKD dan masuk peringkat paling banyak tiga kali jumlah kebutuhan jabatan.'],
           ['Jabatanku belum ada di sini, belajar apa dulu?', 'Mulai dari Pengetahuan Umum ASN, lalu pelajari peraturan jabatan fungsional dan materi SKB yang diumumkan instansimu.']]
    hub = f'''<section class="page-intro"><div class="wrap">
{{{{CRUMBS}}}}
<h1>Latihan soal SKB CPNS 2026</h1>
<p class="lead">Bobot SKB 60 persen dari nilai akhir, lebih besar daripada SKD. Pilih jabatanmu, latihan per topik, lalu coba simulasi berwaktu.</p>
<div class="tools">{''.join(kartu)}</div>
<p class="muted">Total {total} soal. Soal pengetahuan umum ASN ({n_asn} soal) ikut dicampurkan ke simulasi setiap jabatan.</p>
</div></section>
<section class="section"><div class="wrap prose">
<h2>Cara penilaian SKB</h2>
<div class="tbl-wrap"><table><tbody><tr><th scope="row">Jumlah soal</th><td>100, atau 80 bila banyak hitungan</td></tr><tr><th scope="row">Waktu</th><td>90 menit</td></tr><tr><th scope="row">Nilai</th><td>Benar 5, salah atau kosong 0</td></tr><tr><th scope="row">Bobot</th><td>60 persen dari nilai akhir</td></tr><tr><th scope="row">Tes tambahan</th><td>Instansi pusat boleh menambah paling banyak tiga jenis tes, bobotnya paling tinggi 50 persen dari SKB</td></tr></tbody></table></div>
<p>Hitung sendiri di <a href="{{{{B}}}}alat/nilai-akhir-cpns/">kalkulator nilai akhir</a>.</p>
<h2>Pertanyaan umum</h2>
{{{{FAQ}}}}
<div class="sumber"><h2>Sumber</h2><ul>{KEP674}{PERMEN18}</ul></div>
</div></section>'''
    out.insert(0, {'path': 'skb/', 'nav': 'skb', 'updated': TGL, 'title': 'Latihan Soal SKB CPNS 2026 per Jabatan, Gratis dengan Pembahasan',
                   'desc': f'{total} soal latihan SKB CPNS 2026 untuk Polisi Kehutanan, Statistisi, Manggala Agni, Dosen, Dokter, Guru, Auditor, Pranata Komputer, Pemasyarakatan, dan lainnya.',
                   'crumbs': [['Latihan SKB', 'skb/']], 'faq': faq, 'body': hub})
    return out, total


# ---------------------------------------------------------------- hafalan
PROVINSI = [('Sumatera', [('Aceh', 'Banda Aceh'), ('Sumatera Utara', 'Medan'), ('Sumatera Barat', 'Padang'), ('Riau', 'Pekanbaru'), ('Kepulauan Riau', 'Tanjungpinang'), ('Jambi', 'Jambi'), ('Sumatera Selatan', 'Palembang'), ('Kepulauan Bangka Belitung', 'Pangkalpinang'), ('Bengkulu', 'Bengkulu'), ('Lampung', 'Bandar Lampung')]),
            ('Jawa', [('Banten', 'Serang'), ('Daerah Khusus Jakarta', 'Jakarta'), ('Jawa Barat', 'Bandung'), ('Jawa Tengah', 'Semarang'), ('Daerah Istimewa Yogyakarta', 'Yogyakarta'), ('Jawa Timur', 'Surabaya')]),
            ('Bali dan Nusa Tenggara', [('Bali', 'Denpasar'), ('Nusa Tenggara Barat', 'Mataram'), ('Nusa Tenggara Timur', 'Kupang')]),
            ('Kalimantan', [('Kalimantan Barat', 'Pontianak'), ('Kalimantan Tengah', 'Palangka Raya'), ('Kalimantan Selatan', 'Banjarbaru'), ('Kalimantan Timur', 'Samarinda'), ('Kalimantan Utara', 'Tanjung Selor')]),
            ('Sulawesi', [('Sulawesi Utara', 'Manado'), ('Gorontalo', 'Gorontalo'), ('Sulawesi Tengah', 'Palu'), ('Sulawesi Barat', 'Mamuju'), ('Sulawesi Selatan', 'Makassar'), ('Sulawesi Tenggara', 'Kendari')]),
            ('Maluku', [('Maluku', 'Ambon'), ('Maluku Utara', 'Sofifi')]),
            ('Papua', [('Papua', 'Jayapura'), ('Papua Barat', 'Manokwari'), ('Papua Barat Daya', 'Sorong'), ('Papua Tengah', 'Nabire'), ('Papua Pegunungan', 'Wamena, Jayawijaya'), ('Papua Selatan', 'Merauke')])]

HAFALAN = [
    dict(slug='pasal-uud-1945', h1='Pasal UUD 1945 dan isinya', title='Daftar Pasal UUD 1945 dan Isinya untuk TWK CPNS', m='uud',
         lead='Bab, pasal, alinea Pembukaan, dan tanggal amendemen yang paling sering ditanyakan di TWK.',
         tip='Hafalkan nomor pasal bersama kata kuncinya, misalnya 31 untuk pendidikan dan 33 untuk perekonomian. Tutup kolom kiri dengan kertas lalu tebak nomornya.',
         tabel=[('pasal', 'Pasal dan ketentuannya', ['Pasal', 'Isi pokok']), ('bab', 'Bab dalam UUD 1945', ['Bab', 'Judul']), ('alinea', 'Makna alinea Pembukaan', ['Alinea', 'Pokok pikiran']), ('amendemen', 'Empat kali perubahan', ['Tanggal', 'Perubahan'])]),
    dict(slug='wewenang-lembaga-negara', h1='Wewenang lembaga negara', title='Wewenang Lembaga Negara Menurut UUD 1945 untuk CPNS', m='uud',
         lead='Tugas MPR, DPR, DPD, Presiden, MA, MK, KY, dan BPK dalam satu tabel.',
         tip='Lembaga yang paling sering tertukar adalah MA dan MK. MA menguji peraturan di bawah undang-undang, MK menguji undang-undang terhadap UUD 1945.',
         tabel=[('lembaga', 'Lembaga dan wewenangnya', ['Lembaga', 'Wewenang'])]),
    dict(slug='undang-undang-penting', h1='Undang-undang penting untuk CPNS', title='Daftar Undang-Undang Penting yang Sering Keluar di Tes CPNS', m='uud',
         lead='Nomor dan tahun undang-undang yang sering muncul di TWK dan SKB.',
         tip='Kelompokkan menurut tema: kepegawaian, pemerintahan daerah, hak warga, dan keamanan. Nomor lebih mudah diingat dalam kelompok kecil.',
         tabel=[('uu', 'Undang-undang dan isinya', ['Undang-undang', 'Tentang'])]),
    dict(slug='pengamalan-pancasila', h1='Lambang, pengamalan, dan perumusan Pancasila', title='Pengamalan Pancasila Sila 1 sampai 5 dan Sejarah Perumusannya', m='pancasila',
         lead='Lambang tiap sila, contoh pengamalannya, dan tanggal penting perumusan dasar negara.',
         tip='Pada soal kasus, cari kata kunci: ibadah untuk sila pertama, martabat untuk sila kedua, bangsa untuk sila ketiga, musyawarah untuk sila keempat, dan adil untuk sila kelima.',
         tabel=[('sila', 'Lambang dan pengamalan tiap sila', ['Sila', 'Lambang atau pengamalan']), ('rumusan', 'Tonggak perumusan Pancasila', ['Tanggal', 'Peristiwa'])]),
    dict(slug='tanggal-sejarah-indonesia', h1='Tanggal penting sejarah Indonesia', title='Tanggal dan Peristiwa Penting Sejarah Indonesia untuk CPNS', m='nasionalisme',
         lead='Garis waktu dari pergerakan nasional sampai reformasi, ditambah tahun berdirinya organisasi.',
         tip='Susun dalam cerita: 1908 organisasi, 1928 sumpah, 1945 proklamasi, 1949 pengakuan. Tanggal lain ditempelkan di antaranya.',
         tabel=[('tanggal', 'Peristiwa menurut tanggal', ['Tanggal', 'Peristiwa']), ('organisasi', 'Tahun berdirinya organisasi', ['Tahun', 'Organisasi'])]),
    dict(slug='tokoh-dan-pahlawan', h1='Tokoh nasional dan pahlawan daerah', title='Tokoh Nasional dan Pahlawan Daerah beserta Perannya untuk CPNS', m='nasionalisme',
         lead='Peran tokoh perumusan dasar negara, pergerakan, proklamasi, dan perlawanan di daerah.',
         tip='Bedakan peran yang mirip: Radjiman memimpin BPUPKI, Soekarno memimpin PPKI dan Panitia Sembilan.',
         tabel=[('tokoh', 'Tokoh dan perannya', ['Tokoh', 'Dikenal sebagai']), ('pahlawan', 'Perlawanan di daerah', ['Pahlawan', 'Perjuangan'])]),
    dict(slug='kerajaan-nusantara', h1='Kerajaan di Nusantara', title='Kerajaan di Nusantara dan Ciri Khasnya untuk TWK CPNS', m='nasionalisme',
         lead='Kerajaan Hindu, Buddha, dan Islam beserta keterangan yang paling sering ditanyakan.',
         tip='Hafalkan yang paling awal: Kutai untuk Hindu tertua dan Samudra Pasai untuk kerajaan Islam awal.',
         tabel=[('kerajaan', 'Kerajaan dan keterangannya', ['Kerajaan', 'Keterangan'])]),
    dict(slug='hari-penting-nasional', h1='Hari penting nasional', title='Daftar Hari Penting Nasional dan Tanggalnya, Januari–Desember', m='nasionalisme',
         lead='Tanggal peringatan nasional yang sering ditanyakan, dari Hari Pers sampai Hari Ibu.',
         tip='Banyak tanggal berasal dari peristiwa sejarah. Mengingat peristiwanya membuat tanggalnya ikut teringat.',
         tabel=[('hari', 'Tanggal dan peringatannya', ['Tanggal', 'Peringatan'])]),
    dict(slug='provinsi-dan-ibu-kota', h1='38 provinsi dan ibu kotanya', title='Daftar 38 Provinsi di Indonesia dan Ibu Kotanya Terbaru', m='nkri',
         lead='Semua provinsi termasuk enam provinsi di Papua, dikelompokkan menurut pulau.',
         tip='Yang sering menjebak: ibu kota Kalimantan Selatan sudah pindah dari Banjarmasin ke Banjarbaru, dan ibu kota Kalimantan Utara adalah Tanjung Selor.',
         tabel=[], provinsi=True, ekstra='<p>Ingin latihan dengan peta? Coba <a href="https://urusanku.id/alatku/peta-buta.html">peta buta 38 provinsi</a> di Alatku.</p>'),
    dict(slug='istilah-nkri-dan-keberagaman', h1='Istilah NKRI dan keberagaman', title='Istilah Ketatanegaraan, Wilayah, dan Keberagaman untuk TWK', m='nkri',
         lead='Pengertian desentralisasi, dekonsentrasi, wawasan nusantara, etnosentrisme, toleransi, dan istilah lain.',
         tip='Bedakan desentralisasi, dekonsentrasi, dan tugas pembantuan. Ketiganya sering diletakkan sebagai pilihan dalam satu soal.',
         tabel=[('wilayah', 'Ketatanegaraan dan wilayah', ['Istilah', 'Pengertian']), ('keragaman', 'Keberagaman', ['Istilah', 'Pengertian'])]),
    dict(slug='budaya-daerah', h1='Budaya daerah di Indonesia', title='Rumah Adat, Tarian, Senjata, dan Suku per Daerah untuk CPNS', m='bhinneka',
         lead='Rumah adat, tarian, alat musik, senjata, makanan, tradisi, dan suku beserta asal daerahnya.',
         tip='Kelompokkan per pulau. Bila ragu, singkirkan pilihan yang jelas berasal dari pulau lain.',
         tabel=[('budaya', 'Budaya dan asal daerahnya', ['Daerah', 'Jenis', 'Nama'])]),
    dict(slug='antikorupsi-dan-berakhlak', h1='Istilah antikorupsi dan nilai BerAKHLAK', title='Istilah Antikorupsi dan Panduan Perilaku BerAKHLAK untuk CPNS', m='integritas',
         lead='Pengertian gratifikasi, suap, dan benturan kepentingan, serta perilaku untuk tujuh nilai dasar ASN.',
         tip='Setiap nilai BerAKHLAK punya tiga panduan perilaku. Soal biasanya memberi perilakunya dan menanyakan nilainya.',
         tabel=[('integritas', 'Istilah antikorupsi dan integritas', ['Istilah', 'Pengertian']), ('akhlak', 'Panduan perilaku BerAKHLAK', ['Nilai', 'Perilaku'])]),
    dict(slug='nilai-bela-negara', h1='Nilai dasar bela negara', title='5 Nilai Dasar Bela Negara dan Contoh Sikapnya', m='belanegara',
         lead='Lima nilai dasar bela negara beserta contoh sikap yang sering dijadikan soal kasus.',
         tip='Kemampuan awal bela negara berkaitan dengan kesiapan fisik dan mental, sedangkan rela berkorban berkaitan dengan waktu, tenaga, dan harta.',
         tabel=[('belanegara', 'Nilai dan contoh sikap', ['Nilai', 'Contoh sikap'])]),
    dict(slug='kata-baku', h1='Kata baku dan tidak baku', title='150 Kata Baku dan Tidak Baku yang Sering Keluar di CPNS', m='bahasa',
         lead='Daftar ejaan menurut KBBI yang paling sering dipakai untuk menjebak peserta.',
         tip='Perhatikan pola: f bukan v pada kata seperti aktif, tetapi aktivitas memakai v. Kata ibadah, nasihat, dan izin ditulis tanpa tambahan huruf.',
         tabel=[('baku', 'Kata baku dan bentuk yang salah', ['Baku', 'Tidak baku'])]),
    dict(slug='padanan-istilah-asing', h1='Padanan istilah asing', title='50 Padanan Istilah Asing dalam Bahasa Indonesia untuk CPNS', m='bahasa',
         lead='Istilah asing sehari-hari dan padanan Indonesianya, dari daring sampai pranala.',
         tip='Pakai padanan ini saat menulis surat dan laporan. Kebiasaan menulis membuatnya lebih cepat hafal daripada membaca daftar.',
         tabel=[('padanan', 'Istilah dan padanannya', ['Bahasa Indonesia', 'Istilah asing'])]),
]


def baca_fakta():
    g, out = None, {}
    for raw in open(os.path.join(ROOT, 'soal', 'fakta.txt'), encoding='utf-8'):
        b = raw.strip()
        if not b or b[0] == '#':
            continue
        k = [x.strip() for x in b.split('|')]
        if b[0] == '@':
            g = k[0][1:]
            out[g] = {'m': k[1], 'judul': k[2], 'baris': []}
        elif g and len(k) > 1:
            out[g]['baris'].append(k)
    return out


def besar(t):
    return t[:1].upper() + t[1:]


def halaman_hafalan():
    F = baca_fakta()
    out, li = [], []
    for h in HAFALAN:
        isi, n = '', 0
        if h.get('provinsi'):
            for pulau, prov in PROVINSI:
                isi += f'<h2>{E(pulau)}</h2><div class="tbl-wrap"><table><thead><tr><th>Provinsi</th><th>Ibu kota</th></tr></thead><tbody>' + ''.join(f'<tr><td>{E(a)}</td><td>{E(b)}</td></tr>' for a, b in prov) + '</tbody></table></div>'
                n += len(prov)
        for kunci, judul, kolom in h['tabel']:
            brs = F[kunci]['baris']
            n += len(brs)
            isi += f'<h2>{E(judul)}</h2><div class="tbl-wrap"><table><thead><tr>' + ''.join(f'<th>{E(c)}</th>' for c in kolom) + '</tr></thead><tbody>'
            for r in brs:
                sel = [r[0] if kunci in ('baku', 'padanan') else besar(r[0])] + [x if kunci in ('baku', 'padanan') else besar(x) for x in r[1:len(kolom)]]
                isi += '<tr>' + ''.join(f'<td>{E(x)}</td>' for x in sel) + '</tr>'
            isi += '</tbody></table></div>'
        dek = 'provinsi' if h.get('provinsi') else h['tabel'][0][0]
        body = f'''<article class="page-intro"><div class="wrap prose">
{{{{CRUMBS}}}}
<h1>{E(h['h1'])}</h1>
<p class="lead">{E(h['lead'])}</p>
<p class="data-act tak-cetak"><a class="btn btn-ink" href="{{{{B}}}}alat/kartu-hafalan/?dek={dek}">Hafalkan dengan kartu</a> <a class="btn btn-line" href="{{{{B}}}}latihan/?s=twk&amp;m={h['m']}&amp;jenis=hafal">Uji dengan soal</a> <button type="button" class="btn btn-line" data-cetak>Cetak</button></p>
<div class="callout"><p><b>Cara menghafal.</b> {E(h['tip'])}</p></div>
{isi}{h.get('ekstra', '')}
<p>Lanjut ke tabel lain di <a href="{{{{B}}}}hafalan/">kumpulan hafalan TWK</a>.</p>
</div></article>'''
        out.append({'path': f'hafalan/{h["slug"]}/', 'nav': 'latihan', 'updated': TGL, 'title': h['title'], 'desc': h['lead'] + f' {n} baris, bisa dicetak dan dilatih dengan kartu hafalan.',
                    'crumbs': [['Latihan', 'latihan/'], ['Hafalan', 'hafalan/'], [h['h1'], f'hafalan/{h["slug"]}/']], 'body': body, 'luring_saat_dibuka': True})
        li.append(f'<li><a href="{{{{B}}}}hafalan/{h["slug"]}/"><span class="il-t">{E(h["h1"])}</span><span class="il-d">{E(h["lead"])}</span><span class="il-u">{n} baris</span></a></li>')
    hub = f'''<section class="page-intro"><div class="wrap">
{{{{CRUMBS}}}}
<h1>Hafalan TWK CPNS</h1>
<p class="lead">Tabel ringkas untuk materi yang harus diingat. Baca, cetak, atau latih dengan <a href="{{{{B}}}}alat/kartu-hafalan/">kartu hafalan</a>.</p>
<ul class="info-list">{''.join(li)}</ul>
</div></section>'''
    out.insert(0, {'path': 'hafalan/', 'nav': 'latihan', 'updated': TGL, 'title': 'Hafalan TWK CPNS: Pasal, Sejarah, Budaya, Kata Baku, UU Penting', 'desc': 'Kumpulan tabel hafalan TWK CPNS siap cetak: pasal UUD 1945, lembaga negara, tokoh dan tanggal sejarah, 38 provinsi, budaya daerah, kata baku, dan undang-undang penting.',
                   'crumbs': [['Latihan', 'latihan/'], ['Hafalan', 'hafalan/']], 'body': hub, 'luring_saat_dibuka': True})
    return out, sum(len(x['baris']) for x in F.values())


# ---------------------------------------------------------------- kumpulan soal per materi
SOAL = [
    ('twk', 'pancasila', 'twk-pancasila', 'TWK Pancasila', 'Sejarah perumusan, kedudukan sebagai dasar negara, dan penerapan sila dalam kasus sehari-hari.', 'Cari sila yang paling langsung disentuh oleh tindakan dalam soal, bukan yang sekadar berhubungan.'),
    ('twk', 'uud', 'twk-uud-1945', 'TWK UUD 1945', 'Pasal, lembaga negara, hak warga, dan perubahan konstitusi.', 'Baca kata kerja di soal. “Mengubah” UUD adalah wewenang MPR, sedangkan “menguji” undang-undang adalah wewenang MK.'),
    ('twk', 'nkri', 'twk-nkri', 'TWK NKRI', 'Bentuk negara kesatuan, wilayah, otonomi daerah, dan wawasan nusantara.', 'Pilih jawaban yang menjaga keutuhan wilayah dan tetap mengikuti hukum.'),
    ('twk', 'bhinneka', 'twk-bhinneka-tunggal-ika', 'TWK Bhinneka Tunggal Ika', 'Keberagaman suku, agama, bahasa, dan sikap toleransi.', 'Hindari pilihan yang menyeragamkan. Jawaban yang baik menghargai perbedaan sambil mencari titik temu.'),
    ('twk', 'nasionalisme', 'twk-nasionalisme', 'TWK Nasionalisme', 'Pergerakan nasional, proklamasi, tokoh, dan cinta tanah air di masa kini.', 'Untuk soal sejarah, ingat urutannya. Untuk soal sikap, pilih tindakan nyata yang bermanfaat bagi bangsa.'),
    ('twk', 'integritas', 'twk-integritas', 'TWK Integritas', 'Kejujuran, gratifikasi, benturan kepentingan, dan nilai BerAKHLAK.', 'Jawaban terbaik menolak pelanggaran sekaligus menempuh jalur resmi, misalnya melapor kepada unit yang berwenang.'),
    ('twk', 'belanegara', 'twk-bela-negara', 'TWK Bela Negara', 'Lima nilai dasar bela negara dan perannya di luar medan perang.', 'Bela negara tidak selalu berarti angkat senjata. Bekerja jujur dan taat pajak juga termasuk.'),
    ('twk', 'bahasa', 'twk-bahasa-indonesia', 'TWK Bahasa Indonesia', 'Kata baku, ejaan, kalimat efektif, gagasan utama, dan simpulan teks.', 'Pada soal kalimat efektif, cari subjek ganda, kata berlebih, dan kata hubung yang tidak perlu.'),
    ('tiu', 'silogisme', 'tiu-silogisme', 'TIU Silogisme', 'Penarikan simpulan dari dua atau tiga pernyataan.', 'Tulis hubungannya dengan panah. Bila rantainya terputus, simpulannya tidak dapat ditarik.'),
    ('tiu', 'analitis', 'tiu-analitis', 'TIU Analitis', 'Mengurutkan orang, duduk melingkar, dan menyusun jadwal dari beberapa syarat.', 'Mulai dari syarat yang paling pasti, lalu tempatkan yang lain satu per satu dalam bagan kecil.'),
    ('tiu', 'induktif', 'tiu-penalaran-induktif', 'TIU Penalaran Induktif', 'Menarik simpulan umum dari pola, data, atau contoh.', 'Pilih simpulan yang didukung semua data. Hindari pilihan yang memakai kata selalu atau pasti tanpa dasar.'),
    ('tiu', 'deret', 'tiu-deret-angka', 'TIU Deret Angka', 'Melanjutkan deret bertingkat, larik ganda, dan pola perkalian.', 'Hitung selisihnya dulu. Bila selisihnya tidak berpola, coba baca loncat satu angka.'),
    ('tiu', 'berhitung', 'tiu-berhitung', 'TIU Berhitung', 'Operasi campuran, persen, pecahan, dan pangkat tanpa kalkulator.', 'Sederhanakan sebelum mengalikan. Ubah persen menjadi pecahan bila angkanya cocok.'),
    ('tiu', 'perbandingan', 'tiu-perbandingan-kuantitatif', 'TIU Perbandingan Kuantitatif', 'Menentukan hubungan P dan Q dari dua besaran.', 'Tidak perlu menghitung sampai selesai. Cukup buktikan mana yang lebih besar.'),
    ('tiu', 'cerita', 'tiu-soal-cerita', 'TIU Soal Cerita', 'Kecepatan, pekerjaan bersama, untung rugi, umur, rata-rata, dan peluang.', 'Tulis yang diketahui dan ditanya dalam satu baris, lalu pilih rumusnya.'),
    ('tiu', 'figural', 'tiu-figural', 'TIU Figural', 'Serial gambar, analogi gambar, dan penalaran matriks.', 'Periksa satu ciri setiap kali: putaran, jumlah, warna, lalu letak.'),
    ('tkp', 'pelayanan', 'tkp-pelayanan-publik', 'TKP Pelayanan Publik', 'Cara melayani warga dengan ramah, tuntas, dan sesuai prosedur.', 'Nilai 5 biasanya menyelesaikan masalah warga saat itu juga tanpa melanggar aturan.'),
    ('tkp', 'jejaring', 'tkp-jejaring-kerja', 'TKP Jejaring Kerja', 'Membangun kerja sama, berbagi informasi, dan menyelesaikan perbedaan.', 'Pilih sikap yang mengajak bicara dan mencari manfaat bersama, bukan yang menunggu.'),
    ('tkp', 'sosbud', 'tkp-sosial-budaya', 'TKP Sosial Budaya', 'Beradaptasi dan bekerja dengan orang dari latar belakang berbeda.', 'Nilai tinggi diberikan pada sikap yang aktif mempelajari dan menghargai, bukan sekadar membiarkan.'),
    ('tkp', 'tik', 'tkp-teknologi-informasi', 'TKP Teknologi Informasi', 'Belajar sistem baru, membantu rekan, dan menjaga keamanan data.', 'Utamakan pilihan yang belajar mandiri lalu membagikan pengetahuannya.'),
    ('tkp', 'profesionalisme', 'tkp-profesionalisme', 'TKP Profesionalisme', 'Disiplin, tanggung jawab, prioritas, dan mutu pekerjaan.', 'Pilih tindakan yang menuntaskan tugas dan berkomunikasi lebih awal bila ada hambatan.'),
    ('tkp', 'antiradikalisme', 'tkp-anti-radikalisme', 'TKP Anti Radikalisme', 'Menghadapi ajakan intoleran, ujaran kebencian, dan paham yang menolak Pancasila.', 'Nilai 5 menolak dengan tenang, mengajak kembali pada nilai kebangsaan, dan melapor ke pihak yang tepat.'),
]


def halaman_soal(bank):
    gen = json.load(open(os.path.join(ROOT, '_src', 'contoh-gen.json'), encoding='utf-8'))
    out, grup = [], {'twk': [], 'tiu': [], 'tkp': []}
    for i, (s, m, slug, nama, isi, tip) in enumerate(SOAL):
        tulis = [it for it in bank if it['s'] == s and it['m'] == m and it['pk'] in (1, 2, 3)]
        buat = gen.get(m, [])
        n = len(tulis) + len(buat)
        kode = 'serial' if m == 'figural' else m
        lain = [x for x in SOAL if x[0] == s and x[2] != slug]
        catatan = '<p class="muted">Soal tertulis di halaman ini juga dipakai di Paket 1 sampai 3. Bila ingin mengukur kemampuan, kerjakan dulu <a href="{{B}}simulasi/#pilih-paket">paket tryout-nya</a>.</p>' if tulis else '<p class="muted">Soal di halaman ini dibuat otomatis. Di halaman latihan, angkanya berganti setiap kali.</p>'
        body = f'''<article class="page-intro"><div class="wrap prose">
{{{{CRUMBS}}}}
<h1>{n} contoh soal {E(nama)} CPNS dan jawabannya</h1>
<p class="lead">{E(isi)} Buka jawabannya setelah kamu memilih.</p>
<p class="data-act"><a class="btn btn-ink" href="{{{{B}}}}latihan/?s={s}&amp;m={kode}">Latihan interaktif</a> <a class="btn btn-line" href="{{{{B}}}}alat/cetak-soal/">Cetak soal</a></p>
<div class="callout"><p><b>Cara menjawab.</b> {E(tip)}</p></div>
{daftar_soal(tulis) if tulis else ''}{daftar_buatan(buat) if buat else ''}
{catatan}
<h2>Materi {s.upper()} lainnya</h2>
<ul class="chip-links">{''.join(f'<li><a href="{{{{B}}}}soal/{x[2]}/">{E(x[3].split(" ", 1)[1])}</a></li>' for x in lain)}</ul>
</div></article>'''
        out.append({'path': f'soal/{slug}/', 'nav': 'latihan', 'updated': TGL, 'title': f'{n} Contoh Soal {nama} CPNS dan Pembahasan', 'desc': f'{n} contoh soal {nama} untuk SKD CPNS dengan jawaban dan pembahasan. {isi}',
                    'crumbs': [['Latihan', 'latihan/'], ['Kumpulan soal', 'soal/'], [nama, f'soal/{slug}/']], 'body': body, 'luring_saat_dibuka': True})
        grup[s].append(f'<a class="tool" href="{{{{B}}}}soal/{slug}/"><b>{E(nama.split(" ", 1)[1])}</b><span>{n} soal. {E(isi)}</span></a>')
    J = {'twk': 'Tes Wawasan Kebangsaan (TWK)', 'tiu': 'Tes Intelegensia Umum (TIU)', 'tkp': 'Tes Karakteristik Pribadi (TKP)'}
    hub = f'''<section class="page-intro"><div class="wrap">
{{{{CRUMBS}}}}
<h1>Kumpulan soal CPNS dan jawabannya</h1>
<p class="lead">Contoh soal per materi yang bisa langsung dibaca, lengkap dengan jawaban dan pembahasan. Untuk latihan dengan nilai, buka <a href="{{{{B}}}}latihan/">latihan interaktif</a>.</p>
{''.join(f'<h2>{J[s]}</h2><div class="tools">{"".join(grup[s])}</div>' for s in ('twk', 'tiu', 'tkp'))}
<h2>Seleksi Kompetensi Bidang (SKB)</h2>
<p>Contoh soal per jabatan ada di <a href="{{{{B}}}}skb/">latihan SKB</a>.</p>
</div></section>'''
    out.insert(0, {'path': 'soal/', 'nav': 'latihan', 'updated': TGL, 'title': 'Kumpulan Soal CPNS dan Jawabannya: TWK, TIU, TKP per Materi', 'desc': 'Contoh soal CPNS dengan jawaban dan pembahasan untuk 22 materi TWK, TIU, dan TKP: Pancasila, UUD 1945, silogisme, deret angka, figural, pelayanan publik.',
                   'crumbs': [['Latihan', 'latihan/'], ['Kumpulan soal', 'soal/']], 'body': hub, 'luring_saat_dibuka': True})
    return out


# ---------------------------------------------------------------- potongan untuk pages-alat.html
def tabel_benar():
    baris = ''.join(f'<tr><td class="num">{n}</td><td class="num">{n * 5}</td><td>{"Memenuhi" if n >= 13 else "Belum"}</td><td>{"Memenuhi" if n >= 16 else "Belum"}</td></tr>' for n in range(8, 36) if n <= 20 or n % 5 == 0)
    return '<div class="tbl-wrap"><table><thead><tr><th class="num">Jawaban benar</th><th class="num">Nilai</th><th>TWK (65)</th><th>TIU (80)</th></tr></thead><tbody>' + baris.replace('<td class="num">35</td><td class="num">175</td><td>Memenuhi</td>', '<td class="num">35</td><td class="num">175</td><td>–</td>') + '</tbody></table></div>'


def daftar_wawancara():
    out, buka = [], False
    q = n = None
    for b in open(os.path.join(ROOT, 'soal', 'wawancara.txt'), encoding='utf-8').read().split('\n'):
        b = b.strip()
        if not b or b.startswith('//'):
            continue
        t = b[1:].strip()
        if b[0] == '#':
            out.append(('</div>' if buka else '') + f'<h3>{E(t)}</h3><div class="faq">')
            buka = True
        elif b[0] == '+':
            q = t
        elif b[0] == '>':
            n = t
        elif b[0] == '=':
            out.append(f'<details><summary>{E(q)}</summary><p><b>Yang dinilai:</b> {E(n)}</p><p><b>Kerangka jawaban:</b> {E(t)}</p></details>')
    return ''.join(out) + ('</div>' if buka else '')

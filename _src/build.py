#!/usr/bin/env python3
"""Bangun halaman statis SiapCPNS.

Sumber halaman ada di _src/pages-*.html. Setiap halaman diawali komentar
<!--page {json}--> berisi metadata (path, title, desc, nav, dst).
Jalankan dari mana saja:  python3 _src/build.py
"""
import glob
import hashlib
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import halaman_bank as hb  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://urusanku.id/siapcpns/'
NAME = 'SiapCPNS'
UPDATED = '2026-12-12'
GSC_TOKEN = ''  # isi token meta google-site-verification bila diperlukan
BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
SAWERIA = 'https://saweria.co/raditsalju'
ALATKU = 'https://urusanku.id/alatku/'


def tgl(iso):
    y, m, d = iso.split('-')
    return f'{int(d)} {BULAN[int(m) - 1]} {y}'


def ver(*paths):
    h = hashlib.sha1()
    for p in paths:
        with open(os.path.join(ROOT, p), 'rb') as f:
            h.update(f.read())
    return h.hexdigest()[:8]


ICON = {
    'beranda': '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    'simulasi': '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10"/><path d="M9.5 3.5h5"/><path d="M12 3.5v3"/>',
    'latihan': '<path d="M4 20l1.2-4.4L15.8 5a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.4 18.8z"/><path d="M14 7l3 3"/>',
    'info': '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="M9 12h6M9 15.5h6"/>',
    'riwayat': '<path d="M4 4v16h16"/><path d="M7.5 15l3.5-4 3 2.5 4.5-6"/>',
    'alat': '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 7.5h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
}
NAV = [('beranda', '', 'Beranda'), ('simulasi', 'simulasi/', 'Simulasi CAT'), ('latihan', 'latihan/', 'Latihan'), ('skb', 'skb/', 'SKB'), ('alat', 'alat/', 'Alat'), ('info', 'info/', 'Info seleksi'), ('riwayat', 'riwayat/', 'Riwayat')]
BAWAH = ('beranda', 'simulasi', 'latihan', 'alat', 'info', 'riwayat')  # menu bawah di HP, SKB dibuka dari Latihan
BRAND_SVG = '<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="var(--ink)" stroke-width="3"/><circle cx="16" cy="16" r="8.5" fill="var(--graphite)"/></svg>'


def icon(name):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[name]}</svg>'


def papan_kosong():
    rows = []
    for s, mx, pg in (('TWK', 150, 65), ('TIU', 175, 80), ('TKP', 225, 166)):
        rows.append(f'<div class="papan-row"><span class="papan-lbl">{s}</span><span class="papan-track" role="img" aria-label="{s}, ambang batas {pg} dari {mx}">'
                    f'<span class="pg" style="left:{pg / mx * 100:.2f}%"><span>{pg}</span></span></span><span class="papan-val"><b>–</b>/{mx}</span></div>')
    return ('<div data-papan-terakhir><div class="papan">' + ''.join(rows) +
            '<div class="papan-total"><span>Total</span><b>–</b><span>/550</span><span class="status kosong">Belum ada nilai</span></div></div>'
            '<p class="papan-cap">Garis putus-putus adalah ambang batas kebutuhan umum. Selesaikan satu simulasi untuk melihat posisi nilaimu di sini.</p></div>')


# ---------- bank soal (untuk contoh soal di halaman statis) ----------
def parse_bank():
    items = []
    idx = json.load(open(os.path.join(ROOT, 'soal', 'index.json'), encoding='utf-8'))
    for fn in idx['files']:
        cur = None
        paket = None
        for raw in open(os.path.join(ROOT, 'soal', fn), encoding='utf-8').read().split('\n'):
            line = raw.strip()
            if line.lower().startswith('@paket'):
                paket = int(re.sub(r'\D', '', line) or 0)
                continue
            if line.startswith('##'):
                if cur:
                    items.append(cur)
                sm = line[2:].split('|')[0].strip().lower().split('.')
                cur = {'s': sm[0], 'm': sm[1], 'q': [], 'o': [], 'p': [], 'pk': paket}
                continue
            if line.startswith('#') or cur is None:
                continue
            if re.match(r'^[-*] ', line):
                cur['o'].append((line[2:].strip(), line[0] == '*'))
            elif line.startswith('>'):
                cur['p'].append(line[1:].strip())
            elif not cur['o']:
                cur['q'].append(raw.rstrip())
        if cur:
            items.append(cur)
    return items


def md(text):
    t = html.escape(text, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'__(.+?)__', r'<u>\1</u>', t)
    return ''.join('<p>' + p.replace('\n', '<br>') + '</p>' for p in re.split(r'\n{2,}', t.strip()))


def contoh(bank, s, n, materi=None):
    picks, seen = [], set()
    for it in bank:
        if it['s'] != s or it['pk'] != 1 or it['m'] in seen or (materi and it['m'] not in materi):
            continue
        seen.add(it['m'])
        picks.append(it)
        if len(picks) >= n:
            break
    out = ['<ol class="contoh-soal">']
    for it in picks:
        import random
        rnd = random.Random(hashlib.sha1(''.join(it['q']).encode()).hexdigest())
        it = dict(it, o=rnd.sample(it['o'], len(it['o'])))
        opts = ''.join(f'<li>{md(o[0].rsplit("[", 1)[0].strip() if s == "tkp" else o[0])}</li>' for o in it['o'])
        if s == 'tkp':
            sc = [re.search(r'\[(\d)\]\s*$', o[0]).group(1) for o in it['o']]
            kunci = 'Skor tiap pilihan: ' + ', '.join(f'{"ABCDE"[i]} = {v}' for i, v in enumerate(sc)) + '.'
        else:
            kunci = 'Jawaban: <b>' + 'ABCDE'[[o[1] for o in it['o']].index(True)] + '</b>.'
        out.append(f'<li>{md(chr(10).join(it["q"]))}<ol>{opts}</ol><details><summary>Lihat jawaban dan pembahasan</summary><p>{kunci}</p>{md(chr(10).join(it["p"]))}</details></li>')
    out.append('</ol>')
    return ''.join(out)


# ---------- halaman ----------
def read_pages():
    pages = []
    for fn in sorted(glob.glob(os.path.join(ROOT, '_src', 'pages-*.html'))):
        src = open(fn, encoding='utf-8').read()
        parts = re.split(r'<!--page\s+(\{.*?\})\s*-->', src, flags=re.S)
        for i in range(1, len(parts), 2):
            meta = json.loads(parts[i])
            meta['body'] = parts[i + 1].strip()
            pages.append(meta)
    return pages


def layout(p, body, v):
    path = p['path']
    depth = 0 if p.get('file') else path.count('/')
    B = '../' * depth if depth else './'
    if p.get('file') == '404.html':
        B = '/siapcpns/'
    url = SITE + path
    title = p['title']
    desc = p['desc']
    nav = p.get('nav', '')
    ld = []
    if path == '':
        ld.append({'@context': 'https://schema.org', '@type': 'WebSite', 'name': NAME, 'url': SITE, 'inLanguage': 'id-ID',
                   'description': desc})
    crumbs = p.get('crumbs') or []
    if crumbs:
        items = [{'@type': 'ListItem', 'position': 1, 'name': 'Beranda', 'item': SITE}]
        for i, (lbl, cp) in enumerate(crumbs):
            items.append({'@type': 'ListItem', 'position': i + 2, 'name': lbl, 'item': SITE + cp})
        ld.append({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': items})
    if p.get('type') == 'article':
        ld.append({'@context': 'https://schema.org', '@type': 'Article', 'headline': p.get('h1', title), 'description': desc,
                   'inLanguage': 'id-ID', 'datePublished': p.get('published', UPDATED), 'dateModified': p.get('updated', UPDATED),
                   'author': {'@type': 'Organization', 'name': NAME, 'url': SITE}, 'publisher': {'@type': 'Organization', 'name': NAME, 'url': SITE},
                   'mainEntityOfPage': url, 'image': SITE + 'assets/img/og.png'})
    if p.get('faq'):
        ld.append({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': re.sub(r'<[^>]+>', '', a)}} for q, a in p['faq']]})
    ld_html = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    navhtml = ''.join(f'<a href="{B}{href}"{" aria-current=\"page\"" if key == nav else ""}>{lbl}</a>' for key, href, lbl in NAV[1:])
    bottom = ''.join(f'<a href="{B}{href}"{" aria-current=\"page\"" if key == nav or (nav == "skb" and key == "latihan") else ""}>{icon(key)}<span>{lbl.split(" ")[0]}</span></a>' for key, href, lbl in NAV if key in BAWAH)
    scripts = ''.join(f'<script src="{B}assets/js/{s}?v={v[s]}" defer></script>' for s in ['core.js'] + p.get('scripts', []))
    inline = f'<script>{p["init"]}</script>' if p.get('init') else ''
    if inline:
        inline = f'<script>document.addEventListener("DOMContentLoaded",function(){{{p["init"]}}});</script>'
    robots = '<meta name="robots" content="noindex">' if p.get('noindex') else ''
    gsc = f'<meta name="google-site-verification" content="{GSC_TOKEN}">' if GSC_TOKEN and path == '' else ''
    crumb_html = ''
    if crumbs:
        crumb_html = '<nav class="crumbs" aria-label="Lokasi halaman"><a href="' + B + '">Beranda</a>' + ''.join(
            (f' › <a href="{B}{cp}">{html.escape(lbl)}</a>' if j < len(crumbs) - 1 else f' › <span aria-current="page">{html.escape(lbl)}</span>') for j, (lbl, cp) in enumerate(crumbs)) + '</nav>'
    body = body.replace('{{CRUMBS}}', crumb_html)
    return f'''<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}">
{robots}{gsc}
<meta name="sc-base" content="{B}">
<meta name="theme-color" content="#C0265A">
<meta property="og:type" content="{'article' if p.get('type') == 'article' else 'website'}">
<meta property="og:site_name" content="{NAME}">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{B}assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{B}assets/img/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="{B}assets/img/apple-touch-icon.png">
<link rel="manifest" href="{B}manifest.webmanifest">
<link rel="preload" href="{B}assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{B}assets/css/style.css?v={v['style.css']}">
<script>try{{var t=JSON.parse(localStorage.getItem('sc.theme'));if(t)document.documentElement.setAttribute('data-theme',t)}}catch(e){{}}</script>
{ld_html}
</head>
<body>
<a class="skip" href="#konten">Lewati ke konten utama</a>
<header class="site-header"><div class="wrap">
<a class="brand" href="{B}" aria-label="{NAME}, ke beranda">{BRAND_SVG}{NAME}</a>
<nav class="main-nav" aria-label="Menu utama">{navhtml}</nav>
<div class="head-act"><button type="button" class="icon-btn" id="btn-tema" aria-label="Ganti tema terang atau gelap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg></button>
<a class="btn btn-ink btn-dukung" href="{SAWERIA}" target="_blank" rel="noopener">Dukung</a></div>
</div></header>
<main id="konten">
{body}
</main>
<footer class="site-footer"><div class="wrap">
<div><a class="brand" href="{B}">{BRAND_SVG}{NAME}</a><p class="foot-note">Portal persiapan CPNS gratis: simulasi CAT, latihan TWK, TIU, TKP, SKB per jabatan, alat bantu, dan info seleksi ASN. Semua berjalan di peramban, tanpa login.</p>
<p class="foot-note">SiapCPNS adalah situs latihan mandiri dan tidak berafiliasi dengan BKN, Kementerian PANRB, maupun instansi pemerintah mana pun. Soal disusun sendiri mengikuti kisi-kisi resmi, bukan bocoran soal. Pendaftaran resmi hanya di <a href="https://sscasn.bkn.go.id" rel="noopener" target="_blank">sscasn.bkn.go.id</a>.</p></div>
<div><h2>Belajar</h2><ul><li><a href="{B}simulasi/">Simulasi CAT SKD</a></li><li><a href="{B}latihan/twk/">Latihan TWK</a></li><li><a href="{B}latihan/tiu/">Latihan TIU</a></li><li><a href="{B}latihan/tkp/">Latihan TKP</a></li><li><a href="{B}skb/">Latihan SKB per jabatan</a></li><li><a href="{B}soal/">Kumpulan soal dan jawaban</a></li><li><a href="{B}hafalan/">Tabel hafalan TWK</a></li><li><a href="{B}materi/">Rangkuman materi</a></li></ul></div>
<div><h2>Alat dan info</h2><ul><li><a href="{B}alat/hitung-nilai-skd/">Hitung nilai SKD</a></li><li><a href="{B}alat/nilai-akhir-cpns/">Hitung nilai akhir</a></li><li><a href="{B}alat/jadwal-belajar-cpns/">Jadwal belajar</a></li><li><a href="{B}alat/ceklis-skd/">Tata tertib dan ceklis SKD</a></li><li><a href="{B}info/jadwal-cpns-2026/">Jadwal CPNS 2026</a></li><li><a href="{B}info/passing-grade-skd-2026/">Passing grade SKD 2026</a></li><li><a href="{B}info/cpns-2027/">CPNS 2027</a></li><li><a href="{B}info/contoh-surat-lamaran-cpns-2026/">Contoh surat lamaran</a></li></ul></div>
<div><h2>Aplikasi lain</h2><ul><li><a href="{ALATKU}" target="_blank" rel="noopener">Alatku: kompres PDF dan foto</a></li><li><a href="https://urusanku.id/psikotesku/" target="_blank" rel="noopener">Psikotesku: latihan psikotes</a></li><li><a href="https://urusanku.id/pasfotoku/" target="_blank" rel="noopener">PasFotoku: ganti latar foto</a></li><li><a href="https://urusanku.id/cvku/" target="_blank" rel="noopener">CVku: CV dan surat lamaran</a></li><li><a href="https://urusanku.id/pangkatku/" target="_blank" rel="noopener">Pangkatku: angka kredit PNS</a></li><li><a href="{SAWERIA}" target="_blank" rel="noopener">Dukung lewat Saweria</a></li><li><a href="{B}tentang/">Tentang SiapCPNS</a></li></ul></div>
</div><p class="pembuat" style="margin:0;padding:6px 20px 26px;text-align:center;font-size:.92em">Bagian dari <a href="https://urusanku.id/">Urusanku</a>. <span style="white-space:nowrap">Created by <b>Rahmat Ridhatullah</b></span></p></footer>
<nav class="bottom-nav" aria-label="Menu utama">{bottom}</nav>
{scripts}{inline}
</body>
</html>
'''


JS = ('core.js', 'gen.js', 'gen2.js', 'fakta.js', 'cat.js', 'skb.js', 'alat.js', 'alat2.js', 'riwayat.js', 'surat.js')


# Yang disimpan sejak kunjungan pertama. Halaman dan berkas lain tersimpan sendiri begitu dibuka.
INTI_HAL = ['simulasi/', 'latihan/', 'riwayat/', 'alat/']
INTI_JS = ('core.js', 'gen.js', 'gen2.js', 'fakta.js', 'cat.js', 'riwayat.js')


def gabung_bank():
    """Satukan soal/p*.txt menjadi soal/bank.txt supaya peramban cukup mengunduh satu berkas."""
    out = []
    for fn in json.load(open(os.path.join(ROOT, 'soal', 'index.json'), encoding='utf-8'))['files']:
        for b in open(os.path.join(ROOT, 'soal', fn), encoding='utf-8').read().split('\n'):
            if b.startswith('#') and not b.startswith('##'):
                continue
            if b.strip():
                out.append(b.rstrip())
    open(os.path.join(ROOT, 'soal', 'bank.txt'), 'w', encoding='utf-8').write('# Dibuat otomatis oleh _src/build.py dari soal/p*.txt. Jangan diubah langsung.\n' + '\n'.join(out) + '\n')


# Bila hanya beberapa halaman yang akan diunggah: python3 _src/build.py beranda simulasi/ info/jadwal-cpns-2026/
HANYA = sys.argv[1:]


def tanpa_versi(t):
    return re.sub(r'\?v=[0-9a-f]+', '', t)


def build():
    gabung_bank()
    v = {'style.css': ver('assets/css/style.css')}
    for js in JS:
        v[js] = ver('assets/js/' + js)
    bank = parse_bank()
    pages = read_pages()
    skb, n_skb = hb.halaman_skb()
    hafalan, n_fakta = hb.halaman_hafalan()
    pages += skb + hafalan + hb.halaman_soal(bank)
    N = {'N_SOAL': f'{len(bank):,}'.replace(',', '.'), 'N_SKB': str(n_skb), 'N_FAKTA': str(n_fakta), 'N_PAKET': str(max(b['pk'] or 0 for b in bank))}
    for p in pages:
        for k, x in N.items():
            p['title'], p['desc'] = p['title'].replace('{{' + k + '}}', x), p['desc'].replace('{{' + k + '}}', x)
    arts = [p for p in pages if p.get('type') == 'article']
    info_list = '<ul class="info-list">' + ''.join(
        f'<li><a href="{{{{B}}}}{p["path"]}"><span class="il-t">{html.escape(p["h1"])}</span><span class="il-d">{html.escape(p["desc"])}</span><span class="il-u">Diperbarui {tgl(p.get("updated", UPDATED))}</span></a></li>'
        for p in sorted(arts, key=lambda x: x.get('order', 99))) + '</ul>'
    written = []
    for p in pages:
        body = p['body']
        depth = 0 if p.get('file') else p['path'].count('/')
        B = '../' * depth if depth else './'
        body = body.replace('{{INFO_LIST}}', info_list)
        body = body.replace('{{PAPAN_KOSONG}}', papan_kosong()).replace('{{TABEL_BENAR}}', hb.tabel_benar()).replace('{{WAWANCARA}}', hb.daftar_wawancara())
        body = body.replace('{{FAQ}}', '<div class="faq">' + ''.join(f'<details><summary>{html.escape(q)}</summary><p>{a}</p></details>' for q, a in p.get('faq', [])) + '</div>')
        for k, x in N.items():
            body = body.replace('{{' + k + '}}', x)
        body = re.sub(r'\{\{CONTOH:(\w+):(\d+)(?::([\w,]+))?\}\}', lambda m: contoh(bank, m.group(1), int(m.group(2)), m.group(3).split(',') if m.group(3) else None), body)
        body = body.replace('{{UPDATED_ID}}', tgl(p.get('updated', UPDATED)))
        body = body.replace('{{SAWERIA}}', SAWERIA).replace('{{ALATKU}}', ALATKU)
        if p.get('file') == '404.html':
            B = '/siapcpns/'
        body = body.replace('{{B}}', B)
        out = layout(p, body, v)
        dest = os.path.join(ROOT, p['file'] if p.get('file') else os.path.join(p['path'], 'index.html'))
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        written.append(p)
        # Halaman yang hanya berbeda ?v= dibiarkan: GitHub Pages mengabaikan ?v=, jadi tidak perlu diunggah ulang.
        if os.path.exists(dest) and ((HANYA and (p.get('file') or p['path'] or 'beranda') not in HANYA) or tanpa_versi(open(dest, encoding='utf-8').read()) == tanpa_versi(out)):
            continue
        open(dest, 'w', encoding='utf-8').write(out)
        print('isi berubah:', p.get('file') or p['path'] or 'beranda')
    # sitemap
    urls = ''.join(f'<url><loc>{SITE}{p["path"]}</loc><lastmod>{p.get("updated", UPDATED)}</lastmod></url>' for p in written if not p.get('file') and not p.get('noindex'))
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    # manifest
    manifest = {'name': 'SiapCPNS: Simulasi CAT dan Latihan SKD', 'short_name': 'SiapCPNS', 'description': 'Simulasi CAT SKD CPNS, latihan TWK TIU TKP, dan info seleksi ASN. Gratis, tanpa login.',
                'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#F3F5F8', 'theme_color': '#C0265A', 'lang': 'id',
                'icons': [{'src': 'assets/img/icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'assets/img/icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                          {'src': 'assets/img/maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}
    json.dump(manifest, open(os.path.join(ROOT, 'manifest.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # service worker
    idx = json.load(open(os.path.join(ROOT, 'soal', 'index.json'), encoding='utf-8'))
    pre = ['./'] + INTI_HAL + ['assets/css/style.css?v=' + v['style.css']] + \
          [f'assets/js/{k}?v={v[k]}' for k in INTI_JS] + \
          ['assets/fonts/' + f for f in sorted(os.listdir(os.path.join(ROOT, 'assets', 'fonts')))] + \
          ['soal/bank.txt', 'soal/fakta.txt', 'assets/img/favicon.svg', 'manifest.webmanifest']
    cache = 'siapcpns-' + hashlib.sha1(json.dumps([pre, v, idx]).encode() + b''.join(open(os.path.join(ROOT, 'soal', f), 'rb').read() for f in sorted(os.listdir(os.path.join(ROOT, 'soal'))) if f in ('bank.txt', 'fakta.txt', 'wawancara.txt') or f.startswith('skb-'))).hexdigest()[:10]
    sw = '''/* SiapCPNS service worker: bisa dipakai luring setelah kunjungan pertama. */
var CACHE = %s;
var PRECACHE = %s;
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k.indexOf('siapcpns-') === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url); if (url.origin !== self.location.origin || url.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  var fresh = req.mode === 'navigate' || /\\.(txt|json|xml)$/.test(url.pathname);
  if (fresh) {
    e.respondWith(fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return res; })
      .catch(function () { return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match(new URL('./', self.registration.scope).href); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) { return r || fetch(req).then(function (res) { if (res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, cp); }); } return res; }); }));
});
''' % (json.dumps(cache), json.dumps(pre))
    open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(sw)
    print(f'{len(written)} halaman, {len(bank)} soal di bank, cache {cache}')


if __name__ == '__main__':
    build()

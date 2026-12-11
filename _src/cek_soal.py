#!/usr/bin/env python3
"""Periksa format bank soal: jumlah opsi, kunci, skor TKP, materi, dan komposisi paket."""
import json, os, re, sys, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MATERI = {'twk': 'pancasila uud nkri bhinneka nasionalisme integritas belanegara bahasa'.split(),
          'tiu': 'silogisme induktif analitis'.split(),
          'tkp': 'pelayanan jejaring sosbud tik profesionalisme antiradikalisme'.split()}
BP = {'twk': dict(pancasila=4, uud=4, nkri=3, bhinneka=3, nasionalisme=4, integritas=4, belanegara=4, bahasa=4),
      'tiu': dict(silogisme=4, induktif=3, analitis=3),
      'tkp': dict(pelayanan=8, jejaring=7, sosbud=7, tik=7, profesionalisme=8, antiradikalisme=8)}
err, items = [], []
for fn in json.load(open(os.path.join(ROOT, 'soal', 'index.json')))['files']:
    paket, cur = None, None
    def flush():
        if not cur: return
        s, m = cur['s'], cur['m']
        where = f"{fn}:{cur['line']}"
        if s not in MATERI or m not in MATERI[s]: err.append(f'{where} materi {s}.{m} tidak dikenal')
        if len(cur['o']) != 5: err.append(f'{where} opsi {len(cur["o"])}')
        if not ''.join(cur['q']).strip(): err.append(f'{where} soal kosong')
        if not cur['p']: err.append(f'{where} pembahasan kosong')
        if s == 'tkp':
            sc = [re.search(r'\[([1-5])\]\s*$', o) for o, _ in cur['o']]
            if not all(sc) or sorted(x.group(1) for x in sc) != list('12345'): err.append(f'{where} skor TKP tidak valid')
        elif sum(1 for _, k in cur['o'] if k) != 1: err.append(f'{where} kunci bukan tepat satu')
        if re.search(r'\b(pilihan|opsi|jawaban) [A-E]\b|\b[A-E] (salah|benar)\b', ' '.join(cur['p'])): err.append(f'{where} pembahasan menyebut huruf opsi')
        items.append(cur)
    for i, raw in enumerate(open(os.path.join(ROOT, 'soal', fn), encoding='utf-8').read().split('\n'), 1):
        line = raw.strip()
        if line.lower().startswith('@paket'): flush(); cur = None; paket = int(re.sub(r'\D', '', line) or 0); continue
        if line.startswith('##'):
            flush(); sm = line[2:].split('|')[0].strip().lower().split('.')
            cur = {'s': sm[0], 'm': sm[1] if len(sm) > 1 else '', 'q': [], 'o': [], 'p': [], 'line': i, 'pk': paket, 'f': fn}; continue
        if line.startswith('#') or cur is None: continue
        if re.match(r'^[-*] ', line): cur['o'].append((line[2:].strip(), line[0] == '*'))
        elif line.startswith('>'): cur['p'].append(line[1:].strip())
        elif not cur['o']: cur['q'].append(raw)
    flush()
seen = collections.Counter('\n'.join(it['q']).strip() for it in items)
for q, n in seen.items():
    if n > 1: err.append('soal ganda: ' + q[:70])
pk = collections.defaultdict(collections.Counter)
for it in items:
    if it['pk']: pk[it['pk']][(it['s'], it['m'])] += 1
for p in sorted(pk):
    for s, bp in BP.items():
        for m, n in bp.items():
            if pk[p][(s, m)] != n: err.append(f'paket {p}: {s}.{m} {pk[p][(s, m)]} soal (seharusnya {n})')
keys = collections.Counter()
for it in items:
    if it['s'] != 'tkp': keys['ABCDE'[[k for _, k in it['o']].index(True)] if any(k for _, k in it['o']) else '?'] += 1
print(f'{len(items)} soal, {len(pk)} paket. Sebaran kunci (sebelum diacak): {dict(keys)}')
print('\n'.join(err) if err else 'Semua soal valid.')
sys.exit(1 if err else 0)

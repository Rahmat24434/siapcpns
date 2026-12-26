#!/bin/bash
set -euo pipefail
rm pasang.sh
echo '45f3953db949d9c870dbb0395336d80bfb910e6508c417d583b4383a043eb459  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Paket 13-16, soal SKB bertambah, kelompok Dokter'
git push

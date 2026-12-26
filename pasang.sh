#!/bin/bash
set -euo pipefail
rm pasang.sh
echo '6924a4dbb6771b544dacaa712f272a1c7131958d39b70eb6f23c86df4fa111fe  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Paket 7-12, latihan SKB, alat bantu, kartu hafalan, kumpulan soal'
git push

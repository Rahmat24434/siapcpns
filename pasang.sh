#!/bin/bash
set -euo pipefail
rm pasang.sh
echo '9a276e73ff968a70e4e9d3409b8c5e0e692742ee425bfb602f486c47f883911a  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Pilihan jawaban TWK, TIU, dan SKB disamakan panjangnya'
git push

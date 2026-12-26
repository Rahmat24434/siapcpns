#!/bin/bash
set -euo pipefail
rm pasang.sh
echo '21e558ec8a5e4f8a8371a8804fdf092780b08b68c1092bfd971ca4bf16f53c2f  kirim.zip' | sha256sum -c
unzip -oq kirim.zip
rm kirim.zip
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -A
git commit -qm 'Pilihan jawaban TKP di 16 paket disamakan panjangnya'
git push

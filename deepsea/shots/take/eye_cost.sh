#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
./eye.sh well eye
ba --session astra_sleeper render.sequence --out_dir "$PWD/eye_cost" --width 1280 --height 720 --samples 16 --frame_start 1382 --frame_end 1386 --detail > eye_cost.json
tail -c 1250 eye_cost.json

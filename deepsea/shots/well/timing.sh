#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
mkdir -p "timing_$1"
ba --session astra_well render.sequence --out_dir "$PWD/timing_$1" --frame_start 49 --frame_end 229 --frame_step 60 --width 1280 --height 720 --samples 16 --detail > "timing_$1.json" || { tail -c 1200 "timing_$1.json"; exit 1; }
tail -c 1500 "timing_$1.json"

#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
name=$1
size=$2
end=$3
samples=$4
ba --session astra_carrier render.sequence --out_dir "$PWD/$name" --frame_start "${5:-1}" --frame_end "$end" --frame_step 2 --width "$size" --height "$((size*9/16))" --samples "$samples" --fps 12 --encode_mp4 "$PWD/$name.mp4" --detail > "$name.json" || { tail -c 1400 "$name.json"; exit 1; }
python3 - "$name.json" <<'PY'
import json,sys
d=json.load(open(sys.argv[1]));print({k:d.get(k) for k in ['steady_frame_ms','frames_rendered','warnings','video_path','blank_frames']})
PY
ffprobe -v error -show_entries stream=width,height,duration,r_frame_rate,nb_frames -of compact "$name.mp4"

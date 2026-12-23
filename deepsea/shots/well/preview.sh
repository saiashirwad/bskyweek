#!/bin/zsh
# Render one range in order. The 120 preview stills stay separate from the final frames.
set -eo pipefail
cd "${0:A:h}"
id=${1:-01}
name=motion_$id
[[ ! -e "$name.mp4" ]] || { echo "Keep $name.mp4. Choose another preview number."; exit 1; }
mkdir -p "$name"
ba --session astra_well render.sequence --out_dir "$PWD/$name" \
  --frame_start 1 --frame_end 240 --frame_step 2 --width 640 --height 360 \
  --samples "${2:-4}" --fps 12 --encode_mp4 "$PWD/$name.mp4" > "$name.json" || { tail -c 1600 "$name.json"; exit 1; }
tail -c 1050 "$name.json"
ffmpeg -hide_banner -loglevel error -i "$name.mp4" \
  -vf 'select=not(mod(n\,9))+eq(n\,119),scale=420:-2,tile=3x5:padding=3:margin=3' \
  -frames:v 1 "$name.png"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,duration,nb_frames,r_frame_rate "$name.mp4"

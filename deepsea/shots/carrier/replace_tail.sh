#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
name=$1
start=$2
mkdir -p "$name"
for src in motion_01/frame_*.png; do
  n="${src:t:r}"
  num="${n#frame_}"
  if (( 10#$num < start )); then cp "$src" "$name/"; fi
done
ba --session astra_carrier render.sequence --out_dir "$PWD/$name" --frame_start "$start" --frame_end 240 --frame_step 2 --width 640 --height 360 --samples 6 --fps 12 --encode_mp4 "$PWD/${name}_tail.mp4" --detail > "${name}_tail.json"
ffmpeg -v error -threads 2 -y -framerate 12 -pattern_type glob -i "$name/frame_*.png" -vcodec libx264 -threads 2 -pix_fmt yuv420p -movflags +faststart -crf 15 "$name.mp4"
ffprobe -v error -show_entries stream=width,height,duration,r_frame_rate,nb_frames -of compact "$name.mp4"
./sheet.sh "$name" 6 4 5

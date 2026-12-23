#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
d=${1:-motion_03}
mkdir -p "$d"
ba --session astra_carrier script - --root "$PWD" --timeout_ms 1200000 --params "{\"dir\":\"$PWD/$d\",\"from\":1,\"to\":240,\"step\":2,\"samples\":8,\"width\":640,\"height\":360}" < ../../edit/frames.js > "$d.json" || { tail -c 1200 "$d.json"; exit 1; }
python3 - "$d.json" <<'PY'
import json,sys
print(json.load(open(sys.argv[1]))['result'])
PY
ffmpeg -v error -y -framerate 12 -pattern_type glob -i "$d/frame_*.png" -c:v libx264 -threads 3 -crf 14 -pix_fmt yuv420p -movflags +faststart -color_primaries bt709 -colorspace bt709 -color_trc bt709 -vf 'scale=out_color_matrix=bt709' "$d.mp4"
ffmpeg -v error -y -i "$d.mp4" -vf "select='not(mod(n,6))',scale=320:180,tile=4x5:padding=3" -frames:v 1 "$d-sheet.png"
ffprobe -v error -show_entries stream=width,height,duration,r_frame_rate,nb_frames -of compact "$d.mp4"

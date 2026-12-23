#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
d=${1:-motion_03}
python3 pacing.py "$d.mp4" > "$d.pace" &
k=$!
ffmpeg -y -loglevel error -re -i "$d.mp4" -vf "scale=192:108,tile=4x3:padding=2" -frames:v 10 "$d/second-%02d.png"
wait $k
awk 'NR%6==1 || NR>=95' "$d.pace"

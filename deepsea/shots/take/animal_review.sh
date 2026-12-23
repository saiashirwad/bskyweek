#!/bin/zsh
# Encode an exact, inclusive odd-frame range and record the temporal changes.
set -euo pipefail
cd "${0:A:h}"
first=$1 last=$2 n=$(( (last-first)/2+1 ))
file="animal_motion_${3}"
../../edit/quiet.sh python3 -B - "$first" "$last" "$file" <<'PY'
from pathlib import Path
import sys
from PIL import Image
first,last,file=sys.argv[1:]
with open(file+'.txt','w') as f:
 for i in range(int(first),int(last)+1,2):
  p=Path(f'rough_03/animal/frame_{i:04}.png')
  with Image.open(p) as im:
   assert im.size==(640,360)
   im.verify()
  print("file '"+str(p)+"'",file=f)
PY
../../edit/quiet.sh ffmpeg -y -nostdin -v error -threads 2 -f concat -safe 0 -i "$file.txt" -filter_threads 2 -vf "settb=1/12,setpts=N,signalstats,metadata=mode=print:key=lavfi.signalstats.YDIF:file=$file.diff" -r 12 -frames:v "$n" -c:v libx264 -threads 2 -crf 15 -preset veryfast -pix_fmt yuv420p -movflags +faststart "$file.mp4"
../../edit/quiet.sh ffprobe -threads 2 -v error -show_entries format=duration:stream=width,height,nb_frames,r_frame_rate -of compact "$file.mp4"
awk -v f="$first" -F '=' '/YDIF/ {print $2,f;f+=2}' "$file.diff" | sort -nr | head -8

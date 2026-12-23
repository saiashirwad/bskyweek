#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
ver="${1:-01}"
out="motion_${ver}"
../../edit/quiet.sh python3 -B - "$out" <<'PY'
import sys
from pathlib import Path
from PIL import Image,ImageStat,ImageChops
name=sys.argv[1]
prev=None
delta=[]
with open(name+'.txt','w') as listing:
 for f in range(1,409,2):
  p=Path('../rough/5')/f'frame_{f:04}.png'
  with Image.open(p) as im:
   assert im.size==(640,268),p
   pix=im.convert('L')
   if prev:delta.append((round(ImageStat.Stat(ImageChops.difference(pix,prev)).mean[0],3),f))
   prev=pix
  print(f"file '{p}'",file=listing)
print(len(delta)+1,'frames, largest changes',sorted(delta,reverse=True)[:10])
PY
../../edit/quiet.sh ffmpeg -y -nostdin -v error -threads 2 -f concat -safe 0 -i "$out.txt" -filter_threads 2 -vf 'settb=1/12,setpts=N' -r 12 -frames:v 204 -c:v libx264 -threads 2 -crf 14 -preset veryfast -pix_fmt yuv420p -movflags +faststart "$out.mp4"
../../edit/quiet.sh ffprobe -threads 2 -v error -show_entries format=duration:stream=width,height,nb_frames,r_frame_rate -of compact "$out.mp4"

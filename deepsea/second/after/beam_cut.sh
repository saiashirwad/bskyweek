#!/bin/zsh
set -eo pipefail
cd "${0:A:h}"
../../edit/quiet.sh python3 -B - <<'PY'
from PIL import Image,ImageChops,ImageStat
from pathlib import Path
d=[]
with open('beam.txt','w') as f:
 for i in range(145,314,2):
  p=Path('../rough/5')/f'frame_{i:04}.png'
  with Image.open(p) as im:
   assert im.size==(640,268)
   a=im.convert('L')
   if i>145:d.append((round(ImageStat.Stat(ImageChops.difference(b,a)).mean[0],3),i))
   b=a
  print(f"file '{p}'",file=f)
print('Largest changes at',sorted(d,reverse=True)[:8])
PY
../../edit/quiet.sh ffmpeg -y -nostdin -v error -threads 2 -f concat -safe 0 -i beam.txt -filter_threads 2 -vf 'settb=1/12,setpts=N' -r 12 -frames:v 85 -c:v libx264 -threads 2 -crf 14 -preset veryfast -pix_fmt yuv420p -movflags +faststart beam.mp4
../../edit/quiet.sh ffprobe -threads 2 -v error -show_entries format=duration:stream=width,height,nb_frames,r_frame_rate -of compact beam.mp4

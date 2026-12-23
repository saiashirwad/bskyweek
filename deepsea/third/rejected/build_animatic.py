"""Build a low-cost narrative animatic entirely from finished frames; never modifies source shots."""
import subprocess, os, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'third'
# Each shot is: timeline start/duration, source folder, source frame mapping, beat label.
# Existing camera moves are sampled in native temporal order; selected holds are intentionally slow.
shots=[
 (0,12,'second/final/5',lambda t: max(1,min(408,97+round(t*18))), 'road'),
 (12,17,'shots/take/final/animal',lambda t: max(817,min(1225,845+round(t*24))), 'carrier'),
 (29,10,'shots/take/final/animal',lambda t: max(817,min(1225,973+round(t*12))), 'reply'),
 (39,15,'second/final/3',lambda t: max(1,min(288,1+round(t*24))), 'sockets'),
 (54,14,'second/final/1',lambda t: max(1,min(264,1+round(t*24))), 'fault'),
 (68,12,'second/final/3',lambda t: max(1,min(288,100+round(t*3))), 'migration'),
 (80,16,'second/final/5',lambda t: max(1,min(408,1+round(t*1.5))), 'alignment'),
 (96,12,'second/final/4',lambda t: max(1,min(456,430+round(t*2))), 'answer'),
]
W,H,FPS=1920,804,24
# temporary silent diagnostic to inspect composition/rhythm first
cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT/'animatic_silent.mp4')]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
missing=[]
for start,dur,folder,mapper,label in shots:
 d=ROOT/folder
 for i in range(dur*FPS):
  t=i/FPS; f=mapper(t); path=d/f'frame_{f:04}.png'
  if not path.exists():
   # choose closest available frame, explicitly log substitutions
   pool=sorted(d.glob('frame_*.png'))
   if not pool: raise FileNotFoundError(path)
   path=min(pool,key=lambda q:abs(int(q.stem[-4:])-f)); missing.append((label,f,path.name))
  im=Image.open(path).convert('RGB')
  if im.size!=(W,H): im=im.resize((W,H),Image.Resampling.LANCZOS)
  p.stdin.write(np.asarray(im,dtype=np.uint8).tobytes())
  im.close()
p.stdin.close(); rc=p.wait()
if rc: raise SystemExit(f'ffmpeg {rc}')
(OUT/'animatic_sources.txt').write_text('\n'.join(f'{a}: requested {b}, used {c}' for a,b,c in missing) or 'all frames resolved exactly')
print('wrote',OUT/'animatic_silent.mp4','seconds',sum(s[1] for s in shots),'missing substitutions',len(missing))

from PIL import Image, ImageStat, ImageChops
from pathlib import Path
import sys
from statistics import median
root=Path(__file__).resolve().parents[1]
n=sys.argv[1]
duration={'6':264,'1':216,'9':312}[n]
folder=root/'test'/n
pics=sorted(folder.glob('frame_*.png'))
seq=range(1,duration+1,4)
assert [f.name for f in pics]==[f'frame_{i:04}.png' for i in seq]
frames=[int(f) for f in sys.argv[2:]]
sheet=Image.new('RGB',(960,201*((len(frames)+1)//2)))
prev=None
diff=[]
for i,f in zip(seq,pics):
 with Image.open(f) as im:
  assert im.size==(640,268)
  y=im.convert('L')
  if i in frames:
   k=frames.index(i)
   sheet.paste(im.convert('RGB').resize((480,201),Image.Resampling.LANCZOS),(k%2*480,k//2*201))
  if prev:
   diff.append((round(ImageStat.Stat(ImageChops.difference(y,prev)).mean[0],3),i))
  prev=y
sheet.save(folder.parent/f'proof_{n}.png')
print(len(pics),'correct sampled frames, largest changes',sorted(diff,reverse=True)[:5],'median',median(d for d,i in diff))

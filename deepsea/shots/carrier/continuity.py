# Detect isolated brightness changes and pairs of identical preview frames.
from PIL import Image,ImageStat,ImageChops
import pathlib,statistics
images=sorted(pathlib.Path("motion_04").glob('frame_*.png'))
assert [i.name for i in images]==['frame_%04d.png'%i for i in range(1,241,2)]
L=[];D=[];A=[];cells=[];last=None
for i,fn in enumerate(images):
 with Image.open(fn) as im:
  g=im.convert('L')
  L.append(ImageStat.Stat(g).mean[0])
  cells.append(list(g.resize((16,9),Image.Resampling.BOX).getdata()))
  if last is not None:
   diff=ImageStat.Stat(ImageChops.difference(g,last)).mean[0]
   D.append(diff)
   if diff==0:print('duplicate',fn)
  last=g
for i in range(1,len(images)-1):
 a,b,c=cells[i-1:i+2]
 A.append((max([min(abs(y-x),abs(z-y)) if (z-y)*(y-x)<0 else 0 for x,y,z in zip(a,b,c)]),2*i+1))
print('Largest regional flicker candidates (8 bit luma, frame)',sorted(A,reverse=True)[:9])
print('Largest adjacent difference ratio compared with surrounding frames')
print(sorted([(round(x/statistics.median(D[i-2:i+3]),2),2*i+3) for i,x in enumerate(D) if i>=2 and i<len(D)-2],reverse=True)[:8])
print('Largest global luma reversals',sorted([(round(min(abs(y-x),abs(z-y)),3),2*i+3) for i,(x,y,z) in enumerate(zip(L,L[1:],L[2:])) if (z-y)*(y-x)<0],reverse=True)[:8])
print('Ending brightness', ['%.2f'%f for f in L[95:]])

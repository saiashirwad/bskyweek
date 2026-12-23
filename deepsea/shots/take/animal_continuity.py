"""Quantify local cuts, exposure discontinuities and the overlap with the shaft."""
from pathlib import Path
from PIL import Image,ImageStat,ImageChops
import statistics,sys
start,end,stride=map(int,sys.argv[1:4])
root=Path(sys.argv[4]) if len(sys.argv)>4 else Path('rough_03/animal')
diff=[]; prev=None; means=[]
for f in range(start,end+1,stride):
 with Image.open(root/f'frame_{f:04d}.png') as im:
  assert im.size==((640,360) if stride==2 else (1920,1080))
  frame=im.convert('L').resize((320,180))
  if f==1213:
   with Image.open('eye_08_1213.png') as ref:
    for x,y,w,h in [(0,0,1,1),(.46,.45,.08,.1),(.15,.83,.06,.11),(0,0,.1,1),(.90,0,.1,1)]:
     def area(pic):
      a,b=pic.size
      return [round(n,1) for n in ImageStat.Stat(pic.convert('RGB').crop((round(x*a),round(y*b),round((x+w)*a),round((y+h)*b)))).mean]
     print('join',x,y,area(im),area(ref))
  if prev:
   e=ImageStat.Stat(ImageChops.difference(prev,frame)).mean[0]
   assert e>0, f
   diff.append((e,f))
  means.append((ImageStat.Stat(frame).mean[0],f));prev=frame
ratios=[(round(d/statistics.median(z[0] for z in diff[max(i-4,0):i+5]),2),f) for i,(d,f) in enumerate(diff)]
print('Largest local jumps',sorted(ratios,reverse=True)[:7])
print('Peak mean change',sorted([(round(abs(a-b),2),f) for (a,_),(b,f) in zip(means,means[1:])],reverse=True)[:6])
print('Flare region',[(f,round(a,1)) for a,f in means if 1155<=f<=1197 and (f-1)%2==0])
print(len(means),'frames checked')

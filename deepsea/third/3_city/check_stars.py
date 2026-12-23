from PIL import Image,ImageChops
import sys
v=sys.argv[1]
for f in [60,81,82,108,110,112,116,120,124,126,128,132,170,230,330]:
 a=Image.open('stars_%s_%d.png'%(v,f)).convert('RGB')
 b=Image.open('../final/3/frame_%04d.png'%f).convert('RGB')
 if f<=82:
  d=ImageChops.difference(a,b)
  print(f,d.getextrema(),[sum(q.histogram()[1:]) for q in d.split()])
 # In the 88% W, 78% H cluster find the brightest pixel, then measure the inner core.
 if f in (60,110,126,170,230,330):
  x,y={60:(557,368),110:(1800,555),126:(1704,637),170:(415,688),230:(660,540),330:(591,664)}[f]
  for q in (b,a):
   p=q.convert('L').load()
   m,u,w=max((p[i,j],i,j) for i in range(x-13,x+13) for j in range(y-13,y+13))
   print(f,u,w,[p[i,w] for i in range(u-10,u+11)])

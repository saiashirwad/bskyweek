import sys
from PIL import Image,ImageStat
for name in ['eye_08_1213']+['animal_'+n for n in sys.argv[1:]]:
 im=Image.open(name+'.png').convert('RGB')
 print(name)
 for a,b,c,d in [(0,0,1,1),(.46,.45,.54,.55),(.15,.83,.21,.94),(0,0,.1,1),(.9,0,1,1),(.25,.25,.36,.68)]:
  s=ImageStat.Stat(im.crop(tuple(round(x*y) for x,y in zip((a,b,c,d),im.size*2))))
  print(round(a,2),round(sum(x*y for x,y in zip(s.mean,(.21,.72,.07))),2),*(round(x,1) for x in s.mean))

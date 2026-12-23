# Read back the radial color of the opening, excluding the towers and inscriptions.
from PIL import Image
from statistics import mean
import sys
for file in sys.argv[1:]:
 im=Image.open(file+'.png').convert('RGB')
 if 'avenue_325' in file: im=im.crop((0,0,480,270))
 w,h=im.size;cx=.33478*w;cy=.5622*h;radius=.0464*w
 print(file)
 for b in [0,.2,.4,.6,.8]:
  pixels=[]
  for i in range(int(cx-radius),int(cx+radius)+1):
   for j in range(int(cy-radius),int(cy)):
    t=((i+.5-cx)**2+(j+.5-cy)**2)**.5/radius
    if b<=t<b+.16:pixels.append(im.getpixel((i,j)))
  print(b,[round(mean(c)) for c in zip(*pixels)])

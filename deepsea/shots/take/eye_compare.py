"""Verify frames bordering the membrane adjustment and lay out the revised sequence."""
import sys
from PIL import Image, ImageChops
run=sys.argv[1]
for f in [1387,1417]:
 a=Image.open('eye_before_%d.png'%f).convert('RGB')
 b=Image.open('eye_%s_%d.png'%(run,f)).convert('RGB')
 d=ImageChops.difference(a,b)
 print(f,'identical' if d.getbbox() is None else (d.getbbox(),d.getextrema()))
im=Image.new('RGB',(960,1080))
for i,f in enumerate([1387,1391,1397,1401,1405,1411,1417]):
 b=Image.open('eye_%s_%d.png'%(run,f)).convert('RGB')
 assert b.size==(1280,720)
 im.paste(b.resize((480,270),Image.Resampling.LANCZOS),((i%2)*480,(i//2)*270))
im.save('eye_'+run+'_check.png')

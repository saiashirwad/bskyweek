from PIL import Image,ImageStat,ImageChops,ImageDraw
from pathlib import Path
import sys
version=sys.argv[1]
spots={60:(350,250),110:(1380,388),126:(1380,462),170:(182,482),230:(255,482),330:(178,482)}
def old(f):return Image.open('../final/3/frame_%04d.png'%f).convert('RGB')
def new(f):return Image.open('stars_%s_%d.png'%(version,f)).convert('RGB')
def luma(a):return ImageStat.Stat(a.convert('L')).mean[0]
def label(a,s):ImageDraw.Draw(a).text((3,3),str(s),fill='white')
def compare(frames,name,pair):
 w,h=540,310
 sheet=Image.new('RGB',(w*2, h*(len(frames) if pair else (len(frames)+1)//2)))
 for i,f in enumerate(frames):
  if not Path('stars_%s_%d.png'%(version,f)).exists():continue
  a,b=old(f),new(f)
  x,y=spots[f] if pair else (1380,457)
  rect=(x,y,x+w,y+h)
  la,lb=luma(a),luma(b)
  print(f,round(la,3),round(lb,3),round(100*(lb/la-1),2),'%',round(luma(a.crop(rect)),2),round(luma(b.crop(rect)),2),ImageChops.difference(a,b).getbbox())
  if pair:
   orig=a.crop(rect);label(orig,f);sheet.paste(orig,(0,i*h))
   b.resize((720,302)).save('small%s_%d.png'%(version,f))
   target=(w,i*h)
  else:target=((i%2)*w,i//2*h)
  crop=b.crop(rect);label(crop,f);sheet.paste(crop,target)
 sheet.save('%s_%s.png'%(name,version))
compare(list(spots),'pair',True)
compare([81,82,108,112,116,120,124,128,132],'flow',False)

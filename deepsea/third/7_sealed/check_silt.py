import sys,json,time
from pathlib import Path
from PIL import Image,ImageChops, ImageStat
here=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(here))
import render
session='astra_sleeper'
assert session in render.slots.holders().values()
for shot,folder,frames in [(7,'7_sealed',[126,155,179]),(8,'8_statues',[100,217,301])]:
 d=here/folder
 render.ba(session,'session.open','--path',str(d/'silt.blend'))
 render.ba(session,'script','-','--root',str(here),code=render.SETUP)
 for f in frames:
  t=time.time()
  path=d/f'silt_{f}.png'
  render.ba(session,'script','-','--root',str(here),'--timeout_ms','600000','--params',json.dumps({'frame':f,'path':str(path)}),code=render.FRAME)
  im=Image.open(path).convert('RGB')
  assert im.size==(1920,804)
  print(shot,f,'seconds',round(time.time()-t,2),'luma',round(ImageStat.Stat(im.convert('L')).mean[0]/255,3),flush=True)
  im.resize((480,201),Image.Resampling.LANCZOS).save(d/f'silt_{f}_phone.png')
  old=render.path(7,f) if shot==7 else d/'queue_07_301.png'
  if (shot==7 or f==301) and old.exists():
   before=Image.open(old).convert('RGB')
   diff=ImageChops.difference(before,im).convert('L')
   print('changed pixels >10',sum(diff.histogram()[11:]),'mean diff',ImageStat.Stat(diff).mean[0])
   if shot==7:
    if f==126:x,y=394,370
    else:
     sample=diff.filter(__import__('PIL.ImageFilter',fromlist=['BoxBlur']).BoxBlur(4))
     m=sample.getextrema()[1];idx=sample.tobytes().index(bytes([m]));x,y=idx%1920,idx//1920
    box=(x-100,y-60,x+100,y+60)
    pair=Image.new('RGB',(400,120));pair.paste(before.crop(box));pair.paste(im.crop(box),(200,0))
    pair.save(d/f'silt_{f}_pair.png')

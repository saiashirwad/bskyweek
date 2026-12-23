"""Render a proof with the same code that the production workers use."""
from pathlib import Path
import json,sys,time
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
import render
session='astra_sleeper'
def run(src,path):
 assert session in render.slots.holders().values()
 render.ba(session,'session.open','--path',str(src))
 render.ba(session,'script','-','--root',str(render.HERE),code=render.SETUP)
 t=time.time()
 render.ba(session,'script','-','--root',str(render.HERE),'--timeout_ms','600000','--params',json.dumps({'frame':301,'path':str(path)}),code=render.FRAME)
 print('render time',round(time.time()-t,2))
 from PIL import Image,ImageStat
 im=Image.open(path).convert('RGB')
 assert im.size==(render.W,render.H)
 print('samples',render.SAMPLES,'size',im.size,'mean',round(ImageStat.Stat(im.convert('L')).mean[0]/255,3))
 im.resize((480,201),Image.Resampling.LANCZOS).save(path.with_name(path.stem+'_phone.png'))
run(here/'stage.blend',here/f'queue_{sys.argv[1]}_301.png')

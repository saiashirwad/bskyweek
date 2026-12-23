"""Render the open scene, publishing complete PNG files only."""
import sys,subprocess,time,statistics,json,os
from pathlib import Path
here=Path(__file__).resolve().parent
rough='--final' not in sys.argv
dest=here.parent/('rough' if rough else 'final')/'5'
dest.mkdir(exist_ok=True,parents=True)
w,h,stride,samples=(640,268,2,5) if rough else (1920,804,1,16)
duration=int(sys.argv[1])
start=time.monotonic()
script="""
const result=[];
for(const [frame,path] of params.queue){
 if(fs.exists(params.stop))break;
 C.scene.frame_set(frame);
 const r=await ba.render.frame({width:params.w,height:params.h,samples:params.samples,path,percentage:100,file_format:'PNG'});
 if(r.stats.is_blank)throw Error('Blank frame '+frame);
 result.push([frame,r.render_ms,r.stats.mean_luma]);
}
return result;
"""
steps=[]
for f in range(int(os.environ.get('START',1)),int(os.environ.get('END',408))+1,stride):
 out=dest/f'frame_{f:04}.png'
 if '--refresh' not in sys.argv and out.is_file():continue
 steps.append((f,str(dest/f'.{os.getpid()}_{f}.png')))
times=[]
size=6 if rough else 2
with (dest/'render.log').open('a') as log:
 for i in range(0,len(steps),size):
  if (here/'pause').exists() or duration and time.monotonic()-start>duration:break
  queue=steps[i:i+size]
  params=dict(w=w,h=h,samples=samples,queue=queue,stop=str(here/'pause'))
  result=subprocess.run(['ba','--session','astra_carrier','script','-','--root',str(here),'--timeout_ms','900000','--params',json.dumps(params)],text=True,input=script,capture_output=True)
  if result.returncode:raise RuntimeError(result.stdout[-1400:]+result.stderr[-500:])
  rows=json.loads(result.stdout)['result']
  for (frame,temp),(f,ms,luma) in zip(queue,rows):
   assert frame==f
   with open(temp,'rb') as im:
    header=im.read(24);im.seek(-12,2)
    assert header[16:24]==w.to_bytes(4,'big')+h.to_bytes(4,'big') and im.read()==bytes.fromhex('0000000049454e44ae426082')
   os.replace(temp,dest/f'frame_{f:04}.png')
   times.append(ms)
   line=f'{f:04} {ms:5.0f} ms median {statistics.median(times):.0f} ms luma {luma:.4f}'
   print(line,file=log,flush=True)
  if rows:print(line,flush=True)

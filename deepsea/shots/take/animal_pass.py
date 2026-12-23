"""Night previews. Render successive frames in small groups in the resident session."""
from animal_rough import baku,publish,folder,here
import time,sys,os,fcntl,json,statistics
first,last=map(int,sys.argv[1:3])
code="""
const results=[];
for(const [frame,path] of params.work){
 if(fs.exists(params.stop))break;
 C.scene.frame_set(frame);
 const r=await ba.render.frame({path,width:640,height:360,percentage:100,samples:5,file_format:'PNG'});
 if(r.stats.is_blank)throw Error('Blank '+frame);
 results.push([frame,r.render_ms]);
}
return results;
"""
with (folder/'render.lock').open('a') as lock,(folder/'render.log').open('a') as log:
 fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
 work=[(f,str(folder/f'.part-{f:04}-{os.getpid()}.png')) for f in range(first,last+1,2) if '--refresh' in sys.argv or not (folder/f'frame_{f:04}.png').exists()]
 times=[]
 for n in range(0,len(work),8):
  if (folder/'pause').exists(): break
  jobs=work[n:n+8]
  out=baku('script','-','--root',str(here),'--timeout_ms','7200000','--params',json.dumps(dict(work=jobs,stop=str(folder/'pause'))),code=code)
  for (f,tmp),(frame,ms) in zip(jobs,out):
   assert f==frame
   publish(folder/tmp,folder/f'frame_{frame:04}.png')
   times.append(ms)
   line=f'{frame:04} {ms:.0f} ms   running median {statistics.median(times):.0f} ms'
   print(line,file=log,flush=True)
  if out:print(line,flush=True)

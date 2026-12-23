"""Resume the pullback preview in the existing low-priority carrier session."""
from pathlib import Path
import fcntl, json, os, statistics, subprocess, sys, time

here=Path(__file__).resolve().parent
folder=here/'rough_03'/'animal'
folder.mkdir(exist_ok=True,parents=True)
scene=here/'animal_alien.blend'
def baku(*args,code=None):
    run=subprocess.run(['ba','--session','astra_carrier',*args],text=True,
                       stdout=subprocess.PIPE,input=code,check=True)
    data=json.loads(run.stdout)
    if data.get('error'):raise RuntimeError(data['error'])
    return data.get('result')
def publish(tmp,dest):
    with tmp.open('rb') as f:
        header=f.read(24)
        f.seek(-12,os.SEEK_END)
        tail=f.read()
    if (header[:8]!=bytes.fromhex('89504e470d0a1a0a') or
        header[16:24]!=bytes.fromhex('0000028000000168') or
        tail!=bytes.fromhex('0000000049454e44ae426082')):
        raise ValueError(f'Incomplete PNG {tmp}')
    os.replace(tmp,dest)
script="""
const s=C.scene;
if(params.frame<s.frame_start||params.frame>s.frame_end)throw Error('Frame outside take');
s.frame_set(params.frame);
const r=await ba.render.frame({path:params.path,width:640,height:360,percentage:100,samples:5,file_format:'PNG'});
if(r.stats.is_blank)throw Error('Blank frame '+params.frame);
return r.render_ms;
"""
def render(first,last):
    with (folder/'render.lock').open('a') as lock,(folder/'render.log').open('a') as log:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        baku('session.open','--path',str(scene))
        times=[]
        for frame in range(first,last+1,2):
            if (folder/'pause').exists():break
            dest=folder/f'frame_{frame:04}.png'
            if dest.is_file():continue
            tmp=folder/f'.part-{frame:04}-{os.getpid()}.png'
            ms=baku('script','-','--root',str(here),'--timeout_ms','7200000',
                    '--params',json.dumps(dict(frame=frame,path=str(tmp))),code=script)
            publish(tmp,dest)
            times.append(ms)
            line=f'{frame:04} {ms:.0f} ms   running median {statistics.median(times):.0f} ms'
            print(line,file=log,flush=True)
            if frame%20==1 or frame==last:print(line,flush=True)
if __name__=='__main__':
    render(*([int(x) for x in sys.argv[1:]] or [441,1225]))

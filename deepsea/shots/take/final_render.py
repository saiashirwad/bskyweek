"""Sequential EEVEE rendering. One warm low-priority Baku session per invocation."""
import exclusive
import json
import os
from pathlib import Path
import signal
import statistics
import subprocess
import sys
from time import monotonic, sleep

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
SLOT_DIR = ROOT / 'edit'
OUT = HERE / 'final'
ANIMAL_FILE = 'animal_alien.blend'
ANIMAL_OUT = 'animal_out.blend'
SETS = {
    'avenue': (ROOT / 'concepts/avenue_video.blend', 'avenue', 1, 439, 0),
    'animal': (HERE / ANIMAL_FILE, 'wide', 391, 1225, 0),
    'well': (HERE / 'shaft.blend', 'well', 1201, 1645, 0),
}
SETTINGS = """
C.scene.render.engine='BLENDER_EEVEE';
C.scene.render.resolution_x=1920;
C.scene.render.resolution_y=1080;
C.scene.render.resolution_percentage=100;
C.scene.render.image_settings.file_format='PNG';
C.scene.eevee.taa_render_samples=16;
C.scene.eevee.use_overscan=true;
C.scene.eevee.overscan_size=4;
"""

FRAME = """
// Set scene time explicitly before rendering so exposure and visibility
// have evaluated on the requested frame, as in the original avenue.
C.scene.frame_set(params.frame);
return await ba.render.frame({path:params.path,width:1920,height:1080,percentage:100,samples:16,file_format:'PNG'});
"""

def pending(name, first=None, last=None):
    _,_,lo,hi,_=SETS[name]
    for f in range(first or lo, (last or hi)+1):
        dest=OUT/name/f'frame_{f:04}.png'
        if not dest.is_file():
            yield f,dest

def parse(args):
    usage='usage: ./final.sh SET [FIRST LAST] [SET [FIRST LAST] ...]'
    args=list(args)
    if not args: args=['avenue','animal','well']
    jobs=[]
    while args:
        name=args.pop(0)
        if name not in SETS: raise SystemExit(usage)
        _,_,lo,hi,_=SETS[name]
        a,b=lo,hi
        if args and args[0].isdecimal():
            if len(args)<2 or not args[1].isdecimal():raise SystemExit(usage)
            a,b=int(args.pop(0)),int(args.pop(0))
        if not lo<=a<=b<=hi: raise SystemExit(f'{name} must be within {lo}–{hi}')
        jobs.append((name,a,b))
    return jobs

def publish(tmp,dest):
    # The only files visible to the editor are closed, complete PNGs.
    with tmp.open('rb') as src:
        header=src.read(24)
        src.seek(-12,os.SEEK_END)
        tail=src.read()
    if (header[:8]!=bytes.fromhex('89504e470d0a1a0a') or
        header[16:24]!=bytes.fromhex('0000078000000438') or
        tail!=bytes.fromhex('0000000049454e44ae426082')):
        raise ValueError(f'Incomplete or wrong-size image: {tmp}')
    os.replace(tmp,dest)

def ba(session,*args,code=None):
    response=subprocess.run(['ba','--session',session,*args],input=code,
                            stdout=subprocess.PIPE,text=True,check=True).stdout
    if args[0]=='script':
        data=json.loads(response)
        if data.get('error'):raise RuntimeError(data['error'])
        return data.get('result')

def segment(name,frame):
    scene,script=SETS[name][:2]
    if name=='avenue' and frame<217:
        script='opening'
    if name=='animal' and frame<=816:
        scene=HERE / ANIMAL_OUT
    return scene,script

def prepare(session,name,frame,folder):
    scene,script=segment(name,frame)
    ba(session,'session.open','--path',str(scene))
    params=json.dumps(dict(root=str(ROOT),dir=str(folder)))
    result=ba(session,'script','-','--root',str(HERE),'--module_paths',f'{HERE}:{ROOT}/lib',
              '--max_array_length','25000000','--max_heap_mb','1900','--timeout_ms','7200000',
              '--params',params,code=(HERE/(script+'.js')).read_text())
    ba(session,'script','-','--root',str(HERE),code=SETTINGS+'\nreturn C.scene.eevee.overscan_size;')
    return result

class RenderSlot:
    """Each render owns its session only between handoffs."""
    def __init__(self,session):
        self.session=session
        number={'astra_carrier':1,'astra_well':2}[session]
        self.request=SLOT_DIR/f'WANT_SLOT_{number}'
        self.active=False
        self.loaded=None

    def close(self):
        if self.active:
            ba(self.session,'session.shutdown')
            self.active=False
            self.loaded=None

    def ready(self,name,frame,folder,report):
        group=segment(name,frame)
        while True:
            if self.request.exists():
                self.close()
                try: artist=self.request.read_text().strip()
                except FileNotFoundError: continue
                report(f'{self.session} released for {artist}, waiting before {frame:04}')
                while self.request.exists(): sleep(5)
                report(f'{self.session} resuming at {frame:04}')
            if not self.active:
                exclusive.start(self.session)
                self.active=True
            if self.request.exists(): continue
            if self.loaded!=group:
                prepare(self.session,name,frame,folder)
                self.loaded=group
            if not self.request.exists(): return

def render(slot,name,work):
    session=slot.session
    folder=OUT/name
    folder.mkdir(exist_ok=True,parents=True)
    times=[]
    with (folder/'render.log').open('a') as log:
        def report(line):
            print(line)
            print(line,file=log,flush=True)
        report(f'{session} {name} — {len(work)} left')
        for frame,dest in work:
            if dest.is_file():continue
            slot.ready(name,frame,folder,report)
            if dest.is_file():continue
            tmp=folder/f'.part-{frame:04}-{os.getpid()}.png'
            start=monotonic()
            ba(session,'script','-','--root',str(HERE),'--timeout_ms','7200000',
               '--params',json.dumps(dict(frame=frame,path=str(tmp))),code=FRAME)
            publish(tmp,dest)
            times.append(monotonic()-start)
            left=sum(not path.is_file() for _,path in work)
            report(f'{session} {name} {frame:04} — median {statistics.median(times):.2f} s/frame, {left} left')

def main(args):
    jobs=[(name,list(pending(name,a,b))) for name,a,b in parse(args)]
    if not any(work for _,work in jobs):
        print('All requested sets complete — 0 left')
        return
    for name,work in jobs:
        for scene in {segment(name,f)[0] for f,_ in work}:
            if not scene.is_file():raise SystemExit(f'Missing scene: {scene}')
    OUT.mkdir(exist_ok=True)
    session=os.environ.get('BA_SESSION','astra_well')
    if session not in ('astra_carrier','astra_well'):
        raise SystemExit('BA_SESSION must be astra_carrier (1) or astra_well (2)')
    slot=RenderSlot(session)
    def interrupt(*_):raise KeyboardInterrupt
    signal.signal(signal.SIGTERM,interrupt)
    try:
        for name,work in jobs:
            if work:render(slot,name,work)
    finally:
        slot.close()

if __name__=='__main__':
    try:main(sys.argv[1:])
    except subprocess.CalledProcessError as exc:
        raise SystemExit((exc.stdout or '')[-1600:] or str(exc))

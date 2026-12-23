"""One warm, low-priority Blender session per lane. No edits to source .blends."""
import fcntl
import json
import os
from pathlib import Path
import signal
import statistics
import subprocess
import sys
from time import monotonic

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = HERE / 'final'
# Global frames are used in filenames. Subtract the offset for scene time.
SETS = {
    'avenue': (ROOT / 'concepts/avenue_video.blend', 'avenue', 217, 325, 0),
    'animal': (HERE / 'animal_final.blend', 'wide', 301, 817, 0),
    'well': (HERE.parent / 'well/scene.blend', 'well', 793, 997, 732),
    'face': (HERE.parent / 'sleeper/scene.blend', 'face', 973, 1045, 936),
}
SETTINGS = """
C.scene.render.engine='BLENDER_EEVEE';
C.scene.render.resolution_x=1280;
C.scene.render.resolution_y=720;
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
return await ba.render.frame({path:params.path,width:1280,height:720,percentage:100,samples:16,file_format:'PNG'});
"""

def pending(name):
    _,_,first,last,_ = SETS[name]
    for f in range(first,last+1):
        dest=OUT/name/f'frame_{f:04}.png'
        if not dest.is_file():
            yield f,dest

def publish(tmp,dest):
    # The only files visible to the editor are closed, complete PNGs.
    with tmp.open('rb') as src:
        header=src.read(24)
        src.seek(-12,os.SEEK_END)
        tail=src.read()
    if (header[:8]!=bytes.fromhex('89504e470d0a1a0a') or
        header[16:24]!=bytes.fromhex('00000500000002d0') or
        tail!=bytes.fromhex('0000000049454e44ae426082')):
        raise ValueError(f'Incomplete or wrong-size image: {tmp}')
    os.replace(tmp,dest)

def render(session,name,work):
    scene,script,_,_,offset=SETS[name]
    folder=OUT/name
    folder.mkdir(exist_ok=True)
    times=[]
    def ba(*args,code=None):
        response=subprocess.run(['ba','--session',session,*args],input=code,
                                stdout=subprocess.PIPE,text=True,check=True).stdout
        if args[0]=='script':
            data=json.loads(response)
            if data.get('error'):
                raise RuntimeError(data['error'])
            return data.get('result')
    with (folder/'render.log').open('a') as log:
        def report(line):
            print(line)
            print(line,file=log,flush=True)
        report(f'{name} — {len(work)} left')
        ba('session.open','--path',str(scene))
        params=json.dumps(dict(root=str(ROOT),dir=str(folder)))
        prep=(HERE/(script+'.js')).read_text()
        # Use the exact same entry script and module paths as the rough.
        ba('script','-','--root',str(HERE),'--module_paths',f'{HERE}:{ROOT}/lib',
           '--max_array_length','25000000','--max_heap_mb','1900',
           '--timeout_ms','7200000','--params',params,code=prep)
        ba('script','-','--root',str(HERE),code=SETTINGS+'\nreturn C.scene.eevee.overscan_size;')
        for n,(frame,dest) in enumerate(work,1):
            tmp=folder/f'.part-{frame:04}-{os.getpid()}.png'
            now=monotonic()
            ba('script','-','--root',str(HERE),'--timeout_ms','7200000',
               '--params',json.dumps(dict(frame=frame-offset,path=str(tmp))),code=FRAME)
            publish(tmp,dest)
            times.append(monotonic()-now)
            report(f'{name} {frame:04} — median {statistics.median(times):.2f} s/frame, {len(work)-n} left')

def main(names):
    if not names or any(name not in SETS for name in names):
        raise SystemExit('usage: ./final.sh avenue|animal|well|face [...]')
    jobs={name:list(pending(name)) for name in names}
    jobs={name:frames for name,frames in jobs.items() if frames}
    if not jobs:
        print('All requested sets complete — 0 left')
        return
    for name in jobs:
        if not SETS[name][0].is_file():
            raise SystemExit(f'Missing scene: {SETS[name][0]}')
    OUT.mkdir(exist_ok=True)
    session='take_final_animal' if list(jobs)==['animal'] else 'take_final_sets'
    # Serialize startup only. Hold a per-set lock until the last rename.
    locks=[]
    try:
        for name in jobs:
            lock=(OUT/(name+'.lock')).open('a')
            fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
            locks.append(lock)
    except BlockingIOError:
        raise SystemExit(f'{name} is already rendering')
    # Another invocation could have finished between the first scan and lock.
    jobs={name:list(pending(name)) for name in jobs}
    if not any(jobs.values()):
        print('All requested sets complete — 0 left')
        return
    def interrupt(*_):
        raise KeyboardInterrupt
    signal.signal(signal.SIGTERM,interrupt)
    started=False
    try:
        with (OUT/'startup.lock').open('a') as lock:
            fcntl.flock(lock,fcntl.LOCK_EX)
            active=json.loads(subprocess.check_output(['ba','daemon','list']))['sessions']
            if len(active)>=2 or any(s['session_id']==session for s in active):
                raise SystemExit(f'No free Blender slot for {session}')
            started=True
            subprocess.run([str(ROOT/'edit/low.sh'),session],check=True)
        for name,work in jobs.items():
            if work:
                render(session,name,work)
    finally:
        if started:
            subprocess.run(['ba','--session',session,'session.shutdown'],check=False)

if __name__=='__main__':
    try:
        main(sys.argv[1:])
    except subprocess.CalledProcessError as exc:
        raise SystemExit((exc.stdout or '')[-1600:] or str(exc))

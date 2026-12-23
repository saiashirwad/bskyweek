"""Review first the three 720p stills, then the original camera and its handoff."""
import json,sys,subprocess
from pathlib import Path
from final_render import HERE,ROOT,ba,prepare
import exclusive
session='astra_well'
mode=sys.argv[1]
out=HERE/('shadow_'+sys.argv[2]) if mode=='stills' else HERE/'rough_03'/'avenue'
out.mkdir(exist_ok=True,parents=True)
def frames(which,w,h,samples):
    work=[f for f in which if not (out/f'frame_{f:04}.png').exists()]
    if not work:return
    config=dict(dir=str(out),frames=work,width=w,height=h,samples=samples)
    print(ba(session,'script','-','--root',str(HERE),'--timeout_ms','7200000',
             '--params',json.dumps(config),code=(HERE/'frames.js').read_text()))
if mode=='stills':
    exclusive.start(session)
    try:
        print(prepare(session,'avenue',1,out))
        frames([120,164,200],1280,720,16)
        print(prepare(session,'avenue',217,out))
        frames([217],1280,720,16)
    except BaseException:
        ba(session,'session.shutdown')
        raise
elif mode=='motion':
    sessions=json.loads(subprocess.check_output(['ba','daemon','list']))['sessions']
    if not any(s['session_id']==session for s in sessions):exclusive.start(session)
    try:
        print(prepare(session,'avenue',1,out))
        frames(range(1,217,2),640,360,5)
        print(prepare(session,'avenue',217,out))
        frames(range(217,264,2),640,360,5)
    finally:ba(session,'session.shutdown')
elif mode!='join':raise SystemExit('stills|motion|join')
if mode!='stills':
    cmd=[str(Path(__file__).resolve().parents[2]/'edit/quiet.sh'),'ffmpeg','-threads','2','-filter_threads','2','-y','-v','error','-f','image2pipe','-framerate','12','-vcodec','png','-i','-',
         '-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-an',
         '-c:v','libx264','-crf','15','-threads','2','-colorspace','bt709','-color_primaries','bt709',
         '-color_trc','bt709','-movflags','+faststart',str(out/'avenue.mp4')]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for f in range(1,264,2):proc.stdin.write((out/f'frame_{f:04}.png').read_bytes())
        proc.stdin.close()
        assert proc.wait()==0
    print(out/'avenue.mp4')

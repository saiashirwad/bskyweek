"""12 fps offline. All edit decisions use global 24 fps frame numbers."""
from pathlib import Path
import subprocess, sys
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]) if len(sys.argv)>1 else HERE
SIZE = (960, 540)
JOINS = [(391,439,'avenue','animal'),(1201,1225,'animal','well')]
def source(name, f):
    return OUT/name/f'frame_{f:04}.png'
def picture(name, f):
    with Image.open(source(name, f)) as src:
        im=src.convert('RGB')
        if im.size!=SIZE:
            im=im.resize(SIZE,Image.Resampling.LANCZOS)
        return np.asarray(im, dtype=np.float32)
def edit(f):
    if f<391:return ['avenue']
    for start,end,a,b in JOINS:
        if start<=f<=end:return [a,b]
    if f<1201:return ['animal']
    if f<=1645:return ['well']
    return []
def smooth(f,a,b):
    x=max(0,min(1,(f-a)/(b-a)))
    return x*x*(3-2*x)
def mix(a,b,u):
    return a+(b-a)*u
def grade(joins=None):
    # Establish constant RGB compensation from the median of the overlap.
    # Feather it over the preceding and following two seconds. No per-frame
    # autoexposure, which would fight the awakening lamp or introduce flicker.
    grades=[]
    for start,end,a,b in (JOINS if joins is None else joins):
        pairs=[]
        for f in range(start,end+1,2):
            left,right=picture(a,f),picture(b,f)
            pairs.append([(np.minimum(p,135).mean(axis=(0,1))+1) for p in (left,right)])
        ratios=np.array([x/y for x,y in pairs])
        gain=np.sqrt(np.median(ratios,axis=0)).clip(.68,1.48)
        grades.append((start,end,a,b,gain))
        err=np.abs(ratios/(gain*gain)-1)
        print(a,b,'RGB gains',gain,'median haze residual',np.median(err,axis=0))
    return grades
def output(f,grades):
    names=edit(f)
    if not names:return np.zeros((SIZE[1],SIZE[0],3),dtype=np.uint8)
    def frame(name):
        img=picture(name,f)
        for a,b,x,y,g in grades:
            if name==x and f>=a-48:gain=1/mix(1,g,smooth(f,a-48,a))
            elif name==y and f<=b+48:gain=mix(1,g,1-smooth(f,b,b+48))
            else:continue
            # Balance the water while preserving lamp and portal highlights.
            weight=np.clip((186-img.max(axis=2))/98,0,1)
            img*=1+weight[:,:,None]*(gain-1)
        return img
    result=frame(names[0])
    if len(names)==2:
        a,b,_,_=next(j for j in JOINS if j[2:]==tuple(names))
        incoming=frame(names[1])
        result=mix(result,incoming,smooth(f,a,b))
    return np.clip(result+.5,0,255).astype('uint8')

def main():
    check='--check' in sys.argv
    way_out='--out' in sys.argv
    frames=range(217,962,2) if way_out else range(1,1729,2)
    assert len(frames)==(373 if way_out else 864)
    paths=[source(name,f) for f in frames for name in edit(f)]
    if check:
        assert edit(1)==['avenue'] and edit(216)==edit(217)==['avenue']
        print(len(paths),'source frames, 864 frames total.')
        return
    missing=[p for p in paths if not p.is_file()]
    if missing:raise SystemExit(f'{len(missing)} frames missing, starting at {missing[0]}')
    grades=grade(JOINS[:1] if way_out else JOINS)
    base='out' if way_out else 'take'
    target=OUT/(base+'.part.mp4')
    cmd=[str(Path(__file__).resolve().parents[2]/'edit/quiet.sh'),'ffmpeg','-threads','2','-filter_threads','2','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{SIZE[0]}x{SIZE[1]}','-r','12','-i','-',
        '-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-an','-c:v','libx264','-crf','16','-preset','fast','-threads','2','-colorspace','bt709',
        '-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(target)]
    picks=([217,251,315,371,391,415,439,463,515,563,613,661,709,751,799,829,861,901,931,961]
           if way_out else [1,145,217,315,391,415,439,515,613,709,799,829,901,961,1015,1081,
                             1141,1191,1213,1225,1261,1297,1321,1357,1381,1417,1453,1495,1543,1585,1621,1645])
    sheet=Image.new('RGB',(320*4,180*(len(picks)//4)))
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for f in frames:
            data=output(f,grades)
            proc.stdin.write(data.tobytes())
            if f in picks:
                i=picks.index(f)
                sheet.paste(Image.fromarray(data).resize((320,180)),(320*(i%4),180*(i//4)))
        proc.stdin.close()
        if proc.wait():raise SystemExit('ffmpeg failed')
    target.replace(OUT/(base+'.mp4'))
    sheet.save(OUT/(base+'_contact.png'))
if __name__=='__main__':main()

"""12 fps offline. All edit decisions use global 24 fps frame numbers."""
from pathlib import Path
import subprocess, sys, json
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]) if len(sys.argv)>1 else HERE
SIZE = (640, 360)
JOINS = [(301,325,'avenue','animal'),(793,817,'animal','well'),(973,997,'well','face')]
def source(name, f):
    if name=='old':
        return HERE.parent/'avenue'/'final'/f'frame_{f:04}.png'
    if name=='tail':
        return HERE.parent/'sleeper'/'final'/f'frame_{f-936:04}.png'
    return OUT/name/f'frame_{f:04}.png'
def picture(name, f):
    with Image.open(source(name, f)) as src:
        im=src.convert('RGB')
        if im.size!=SIZE:
            im=im.resize(SIZE,Image.Resampling.LANCZOS)
        return np.asarray(im, dtype=np.float32)
def edit(f):
    if f<217:return ['old']
    if f<301:return ['avenue']
    for start,end,a,b in JOINS:
        if start<=f<=end:return [a,b]
    if f<793:return ['animal']
    if f<973:return ['well']
    if f<1045:return ['face']
    if f<1273:return ['tail']
    return []
def smooth(f,a,b):
    x=max(0,min(1,(f-a)/(b-a)))
    return x*x*(3-2*x)
def mix(a,b,u):
    return a+(b-a)*u
# The emitter is 46 kingdom units in radius. Track it in camera space
# and restore the warm edge of the avenue disc on the animal side.
PATH=json.loads((HERE/'survey.json').read_text())['report']
def amber(img,f):
    if f>421:return
    row=PATH[f-1]
    u,v,depth=row['gate']
    x,y=u*640,v*360
    radius=46*row['lens']*640/(36*depth)
    i,j=round(x),round(y)
    crop=img[j-46:j+47,i-46:i+47]
    sy,sx=np.ogrid[j-46:j+47,i-46:i+47]
    dx,dy,_=row['eye']
    radius_x=radius*(410-dy)/depth
    r=np.hypot((sx+.5-x)/radius_x,(sy+.5-y)/radius)
    mask=np.clip((1.09-r)*8,0,1)*np.clip((crop[:,:,0]-130)/70,0,1)
    power=(1-smooth(f,349,421))*mask
    tint=np.array([.103,.19,.325],dtype=np.float32)
    crop*=1-(power*(.1+.9*np.minimum(1,r*1.4)**1.6))[:,:,None]*tint

def grade():
    # Establish constant RGB compensation from the median of the overlap.
    # Feather it over the preceding and following two seconds. No per-frame
    # autoexposure, which would fight the awakening lamp or introduce flicker.
    grades=[]
    for start,end,a,b in JOINS[:2]:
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
    if not names:return np.zeros((360,640,3),dtype=np.uint8)
    def frame(name):
        img=picture(name,f)
        for a,b,x,y,g in grades:
            if name==x and f>=a-48:gain=1/mix(1,g,smooth(f,a-48,a))
            elif name==y and f<=b+48:gain=mix(1,g,1-smooth(f,b,b+48))
            else:continue
            # Balance the water while preserving lamp and portal highlights.
            weight=np.clip((186-img.max(axis=2))/98,0,1)
            img*=1+weight[:,:,None]*(gain-1)
        if name=='animal':amber(img,f)
        return img
    result=frame(names[0])
    if len(names)==2:
        a,b,_,_=next(j for j in JOINS if j[2:]==tuple(names))
        incoming=frame(names[1])
        # Veil the camera with the actual burning seal through the first
        # third of the flare. Bring up the face only once the sub is through.
        weight=smooth(f,a+8 if a==973 else a,b)
        result=mix(result,incoming,weight)
    return np.clip(result+.5,0,255).astype('uint8')
def main():
    frames=range(1,1333,2)
    assert len(frames)==666 and edit(1045)==['tail'] and edit(1271)==['tail']
    check=sys.argv[1]=='--check'
    paths=[source(name,f) for f in frames for name in edit(f) if not check or name in ('old','tail')]
    missing=[p for p in paths if not p.is_file()]
    if missing:raise SystemExit(f'{len(missing)} frames missing, starting at {missing[0]}')
    if check:
        print('Verified',len(paths),'existing frames. 666 output frames including 30 black.')
        return
    grades=grade()
    target=OUT/'take.mp4'
    cmd=['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','640x360','-r','12','-i','-',
        '-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-an','-c:v','libx264','-crf','16','-preset','fast','-colorspace','bt709',
        '-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(target)]
    sheet=Image.new('RGB',(320*4,180*7))
    picks=[1,145,217,265,301,313,325,361,397,433,469,517,553,589,637,685,745,781,793,805,817,865,917,967,989,1017,1153,1271]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for f in frames:
            data=output(f,grades)
            proc.stdin.write(data.tobytes())
            if f in picks:
                i=picks.index(f)
                sheet.paste(Image.fromarray(data).resize((320,180)),(320*(i%4),180*(i//4)))
        proc.stdin.close()
        if proc.wait():raise SystemExit('ffmpeg failed')
    sheet.save(OUT/'contact.png')
if __name__=='__main__':main()

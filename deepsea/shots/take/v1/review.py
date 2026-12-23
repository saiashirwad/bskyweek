"""Check the encoded rough for stalls, flashes and movement across the joins."""
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image
import sys

def review(out):
    movie=out/'take.mp4'
    rows=[(211,217,223),(249,265,281),(305,313,323),(387,469,589),
          (745,793,805),(817,869,911),(951,971,989),(997,1043,1047),(1111,1209,1271)]
    sheets=[Image.new('RGB',(1440,810)) for _ in range(3)]
    selected={f:(i//3,(k*480,i%3*270)) for i,row in enumerate(rows) for k,f in enumerate(row)}
    cmd=['ffmpeg','-loglevel','error','-i',str(movie),'-vf','scale=480:270','-pix_fmt','rgb24','-f','rawvideo','-']
    changes=[];brightness=[];old=None
    with subprocess.Popen(cmd,stdout=subprocess.PIPE) as ff:
        for n in range(666):
            f=1+n*2
            raw=ff.stdout.read(480*270*3)
            assert len(raw)==480*270*3,f
            if f in selected:
                i,xy=selected[f]
                sheets[i].paste(Image.frombytes('RGB',(480,270),raw),xy)
            frame=np.frombuffer(raw,dtype='uint8').reshape(270,480,3)
            grey=frame.astype(np.float32).mean(axis=2)
            brightness.append(grey.mean())
            if old is not None:changes.append((float(np.abs(grey-old).mean()),f))
            old=grey
        assert ff.stdout.read(1)==b''
        assert ff.wait()==0
    for i,s in enumerate(sheets):s.save(out/f'check_{i+1}.png')
    print('highest changes (excluding the intentional flare and black)',sorted((round(x,2),n) for x,n in changes if n<1273 and not 949<=n<=1001)[-8:])
    print('stalls',[(x,n) for x,n in changes if n<=1271 and x<.02 and not 969<=n<=985])
    print('join changes',[(n,round(x,2)) for x,n in changes if n in (217,301,313,325,793,805,817,973,983,991,997,1045)])
    print('black tail peak',max(brightness[-30:]))
    assert max(brightness[-30:])<1
if __name__=='__main__':review(Path(sys.argv[1]))

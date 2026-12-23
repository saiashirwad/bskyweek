"""Check the encoded rough for stalls, flashes and movement across the joins."""
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image
import sys

def review(out):
    outward='--out' in sys.argv
    movie=out/('out.mp4' if outward else 'take.mp4')
    nframes,first=(373,217) if outward else (864,1)
    rows=[(217,251,315),(391,415,439),(495,563,629),
          (661,709,751),(793,829,861),(893,929,961)]
    if not outward:
        rows.extend([(995,1075,1123),(1181,1213,1231),(1281,1317,1357),
                     (1381,1417,1453),(1497,1537,1561),(1609,1633,1645)])
    sheets=[Image.new('RGB',(1440,810)) for _ in range(len(rows)//3)]
    selected={f:(i//3,(k*480,i%3*270)) for i,row in enumerate(rows) for k,f in enumerate(row)}
    cmd=[str(Path(__file__).resolve().parents[2]/'edit/quiet.sh'),'ffmpeg','-threads','2','-filter_threads','2','-loglevel','error','-i',str(movie),'-vf','scale=480:270','-pix_fmt','rgb24','-f','rawvideo','-']
    changes=[];brightness=[];old=None
    with subprocess.Popen(cmd,stdout=subprocess.PIPE) as ff:
        for n in range(nframes):
            f=first+n*2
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
    for i,s in enumerate(sheets):s.save(out/f'{movie.stem}_check_{i+1}.png')
    print('peak changes',sorted((round(x,2),n) for x,n in changes if n<1645)[-8:])
    print('stalls',[(x,n) for x,n in changes if n<1597 and x<.02])
    print('join changes',[(n,round(x,2)) for x,n in changes if n in (217,391,415,439,1201,1213,1225,1645,1647)])
    if not outward:
        print('last lit frame and tail',brightness[-43],max(brightness[-42:]))
        assert max(brightness[-42:])<1
if __name__=='__main__':review(Path(sys.argv[1]))

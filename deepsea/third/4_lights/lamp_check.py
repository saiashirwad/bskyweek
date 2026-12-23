"""Find the warmest core of the lamp, independent of the blue light organs."""
import sys,math,statistics
from pathlib import Path
from PIL import Image,ImageStat
for n in sys.argv[1:]:
    files=sorted((Path(__file__).resolve().parents[1]/'test'/n).glob('frame_*.png'))
    pts=[];frames=[]
    for f in files:
        with Image.open(f) as im:
            red=im.getchannel('R')
            threshold=red.point(lambda v:max(0,v-195)*4)
            bounds=threshold.getbbox()
            if bounds is None:
                print(n, f.stem,'sub outside or hidden')
                continue
            x,y,r,b=bounds
            values=threshold.crop(bounds).tobytes()
            a=sum(values)
            xc=sum((x+i%(r-x))*v for i,v in enumerate(values))/a
            yc=sum((y+i//(r-x))*v for i,v in enumerate(values))/a
            pts.append((xc,yc));frames.append(int(f.stem[6:]))
    dx=[math.dist(a,b) for a,b in zip(pts,pts[1:])]
    print(n, len(pts),'seen. Largest shift',round(max(dx),2),'px across 4 frames at',frames[1+dx.index(max(dx))],". Locks",[(round(x,1),round(y,1)) for x,y in pts[::12]])

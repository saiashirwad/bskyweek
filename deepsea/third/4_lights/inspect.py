from pathlib import Path
from PIL import Image,ImageChops,ImageStat
import sys,statistics
for n in sys.argv[1:]:
    imgs=sorted((Path(__file__).resolve().parents[1]/'test'/n).glob('frame_*.png'))
    expected=list(range(1,{'2':264,'3':384,'4':360,'6':264}[n]+1,4))
    assert [int(i.stem[6:]) for i in imgs]==expected
    d=[]; l=[]; blue=[]
    for f,p in zip(expected,imgs):
        with Image.open(p) as im:
            assert im.size==(640,268)
            g=im.convert('L')
            l.append(ImageStat.Stat(g).mean[0]/255)
            r,_,b=im.convert('RGB').split()
            blue.append((f,sum(ImageChops.subtract(b,r).histogram()[92:])))
            if f!=1:
                delta=ImageChops.difference(g,last)
                d.append((round(ImageStat.Stat(delta).mean[0],4),f))
            last=g
    print(n,len(imgs),'luma',min(l),max(l),'median change',statistics.median(x[0] for x in d),'peak',sorted(d,reverse=True)[:6],'dupes',[f for v,f in d if v==0])
    if n=='4': print(blue[::4])

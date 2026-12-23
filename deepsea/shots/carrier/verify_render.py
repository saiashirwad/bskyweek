"""Inspect every frame of the push-in and build a review sheet."""
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
import json,sys
folder=Path('closer_final')
upto=int(sys.argv[1]) if len(sys.argv)>1 else 240
ids=sorted(set([1,*range(12,upto+1,12),upto]))
sheet=Image.new('RGB',(3*482,272*((len(ids)+2)//3)))
previous=None
rows=[]
for i in range(1,upto+1):
    path=folder/f'frame_{i:04}.png'
    with Image.open(path) as img:
        assert img.size==(1280,720) and img.format=='PNG',path
        img.load()
        small=img.convert('RGB').resize((480,270),Image.Resampling.LANCZOS)
        if i in ids:
            j=ids.index(i)
            sheet.paste(small,(j%3*482,j//3*272))
        luma=small.convert('L')
        mean=ImageStat.Stat(luma).mean[0]
        assert 8<mean<100,(i,mean)
        delta=ImageStat.Stat(ImageChops.difference(luma,previous)).mean[0] if previous else None
        previous=luma
        rows.append(dict(frame=i,mean=round(mean,4),difference=round(delta,5) if delta is not None else None))
sheet.save(f'push_{upto:03}.png')
Path(f'push_{upto:03}.json').write_text(json.dumps(rows,indent=2))
print(len(rows),'verified, largest frame differences',sorted(rows[1:],key=lambda x:x['difference'],reverse=True)[:5], 'last',rows[-1])

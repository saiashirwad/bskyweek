"""Side-by-side stills for the director, using only the rendered frames."""
from pathlib import Path
from PIL import Image, ImageDraw
import sys
path=Path(__file__).resolve().parent
version=sys.argv[1]
def pair(source,frame):
    return path/f'{source}_{version}_{frame}.png'
rows=[(('avenue',311),('avenue',357)),(('avenue',391),('city',391)),(('avenue',415),('city',415)),(('city',451),('city',467)),(('city',483),('city',505))]
w=640
h=w*9//16
im=Image.new('RGB',(2*w,len(rows)*(h+20)),'#02070a')
d=ImageDraw.Draw(im)
for i,row in enumerate(rows):
    for j,(key,f) in enumerate(row):
        x=j*w
        y=i*(h+20)
        with Image.open(pair(key,f)) as src:
            assert src.size==(1280,720)
            im.paste(src.convert('RGB').resize((w,h),Image.Resampling.LANCZOS),(x,y+20))
        d.text((x+8,y+3),f'{key}  {f}',fill='#c5d6db')
im.save(path/f'pull_{version}.png')

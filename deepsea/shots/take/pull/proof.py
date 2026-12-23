import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageStat
p=Path(__file__).parent
Id=sys.argv[1]
pairs=[(p/f'{Id}_{f}.png',str(f)) for f in [391,415,440,467]]
if len(sys.argv)>3:pairs=[(Path(sys.argv[2]),'Avenue 391'),pairs[0],(Path(sys.argv[3]),'Avenue 415'),pairs[1],pairs[2],pairs[3]]
sheet=Image.new('RGB',(1280,360*(len(pairs)//2)))
d=ImageDraw.Draw(sheet)
for i,(path,caption) in enumerate(pairs):
    if not path.exists():continue
    a=Image.open(path).convert('RGB').resize((640,360),Image.Resampling.LANCZOS)
    x,y=640*(i%2),360*(i//2)
    sheet.paste(a,(x,y))
    d.text((x+10,y+10),caption,fill='white')
    print(caption,[[int(i) for i in ImageStat.Stat(a.crop(box)).mean] for box in [(2,3,75,66),(246,264,352,359),(222,52,405,159),(0,295,155,359)]])
sheet.save(p/(Id+'_compare.png'))

from PIL import Image,ImageStat
from pathlib import Path
import sys
s=sys.argv[1]
sheet=Image.new('RGB',(960,201*5))
for i,n in enumerate([1,25,53,81,105,121,153,177,209,240]):
 p=Path(f'{s}_{n}.png')
 with Image.open(p) as im:
  assert im.size==(640,268)
  sheet.paste(im.convert('RGB').resize((480,201),Image.Resampling.LANCZOS),(i%2*480,i//2*201))
  print(n,round(ImageStat.Stat(im.convert('L')).mean[0]/255,3))
sheet.save(s+'_sheet.png')

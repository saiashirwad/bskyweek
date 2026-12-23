from PIL import Image,ImageChops,ImageStat
from pathlib import Path
import sys
id=sys.argv[1]
for f in [1201,1213,1225]:
 path=Path(f'animal_depth_{id}_{f}.png')
 if not path.exists():continue
 a=Image.open(path).convert('RGB')
 b=Image.open('animal_before_1201.png' if f==1201 else f'rough_03/animal/frame_{f}.png').convert('RGB')
 d=ImageChops.difference(a,b)
 print('join',f,'max',d.getextrema(),'mean',ImageStat.Stat(d).mean)
for f,x,y,regions in [(877,960,540,[(365,189,399,193),(367,196,396,205),(353,202,366,210)]),(973,960,540,[(367,202,380,214),(394,216,430,226),(394,231,430,243),(394,251,430,264)]),(1090,960,540,[(426,76,477,97),(433,110,457,137),(483,155,510,191),(461,188,476,214),(471,305,520,320)]),(1141,960,540,[(533,38,564,67),(445,100,460,129),(226,65,274,105)])]:
 p=Path(f'animal_depth_{id}_{f}.png')
 if p.exists():
  im=Image.open(p).convert('RGB').resize((x,y))
  print(f,[[round(i) for i in ImageStat.Stat(im.crop(r)).mean] for r in regions])

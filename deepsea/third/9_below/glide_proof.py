from PIL import Image, ImageChops, ImageStat
import json
from pathlib import Path
folder = Path(__file__).resolve().parent
frames = [1,37,73,109,145,172]
region = (591,50,1391,376)
sheet = Image.new('RGB',(1600,978))
review = json.loads((folder/'track_result.json').read_text())['result']
with (folder/'glide_positions.csv').open('w') as file:
 print('frame,head_x,head_y,tail_x,tail_y,fin_angle_deg',file=file)
 for row in review['results']:
  if row['f'] in frames:
   print(row['f'],*row['head'],*row['tail'],row['fin'],sep=',',file=file)
for n,f in enumerate(frames):
 with Image.open(folder/f'glide_02_{f}.png') as im:
  assert im.size == (1920,804)
  area = im.convert('RGB').crop(region)
  if f==73: area.save(folder/'glide_carrier_73.png')
  sheet.paste(area,((n%2)*800,(n//2)*326))
sheet.save(folder/'glide_six.png')
for f in [1,190,312]:
 with Image.open(folder/f'glide_02_{f}.png') as a, Image.open(folder/f'still_00_{f}.png') as b:
  diff = ImageChops.difference(a.convert('RGB'), b.convert('RGB'))
  if f==1: diff=diff.crop((0,420,1920,804))
  print(f,'ground only' if f==1 else 'whole image',diff.getextrema(),ImageStat.Stat(diff).mean)

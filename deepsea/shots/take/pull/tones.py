from PIL import Image,ImageStat
import sys
zones={'corner':(0,0,120,155),'sky':(1098,103,1194,184),'left':(0,447,240,599),'gate':(484,121,815,294),'robe':(511,605,573,675),'orb':(579,546,602,571),'face':(552,458,575,492),'road':(645,641,733,704),'plinth':(922,677,1026,705)}
for arg in sys.argv[1:]:
 a=Image.open(arg).convert('RGB').resize((1280,720),Image.Resampling.LANCZOS)
 print(arg, ' '.join(k+str(tuple(round(j) for j in ImageStat.Stat(a.crop(b)).mean)) for k,b in zones.items()))

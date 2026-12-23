from PIL import Image,ImageChops,ImageStat
import sys
for f in map(int,sys.argv[2:]):
    a,b=[Image.open(p).convert('RGB') for p in [f'../final/6/frame_{f:04d}.png',f'gold_{sys.argv[1]}_{f}.png']]
    diff=ImageChops.difference(a,b)
    print(f,'changed bounds',diff.getbbox(),'mean change',ImageStat.Stat(diff).mean,'range',diff.getextrema(),'darkening', ImageStat.Stat(ImageChops.subtract(a,b)).mean)

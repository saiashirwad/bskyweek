from pathlib import Path
from PIL import Image
# The only isolated warm highlight in the corridor between the two plinths
# must stay visible while the traveller passes below the stone.
for frame in range(111,202,2):
    path=Path('../rough/1')/f'frame_{frame:04d}.png'
    with Image.open(path) as im:
        pixels=im.convert('RGB')
        pts=[(pixels.getpixel((x,y))[0],x,y) for x in range(351,391) for y in range(131,140)]
        lum,x,y=max(pts)
        if frame%6==3 or lum<140:print(frame,x,y,lum)

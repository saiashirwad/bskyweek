"""Check the motion proof, including the measured onset of each loss of light."""
from pathlib import Path
from math import sin,cos
from statistics import median
from PIL import Image
import sys
folder=Path(__file__).resolve().parent.parent/'rough'/'3'
last=int(sys.argv[1]) if len(sys.argv)>1 else 287
expected=list(range(1,last+1,2))
paths=[folder/f'frame_{f:04d}.png' for f in expected]
if last==287:
    assert sorted(folder.glob('frame_*.png'))==paths
levels=[[] for _ in range(9)]
lamp=[]
tail=[]
for f,file in zip(expected,paths):
    with Image.open(file) as src:
        assert src.size==(640,268), file
        im=src.convert('RGB')
    for j in range(9):
        d=485.5-358+45*j-cos(1.22)*1.86*4.1
        ax=640*21/36
        x=round(319.5-ax*(33-sin(1.22)*1.86*4.1)/d)
        y=round(133.5+ax*((37.52-5.38-5.62*4.1)/d-.1))
        values=[im.getpixel((col,y))[0] for col in (x,639-x)]
        levels[j].append(sum(values)/2)
    # Exclude the families at the foot of the stairs as the traveller enters.
    box=(213,204,239,233) if f < 85 else (213,204,276,233) if f < 109 else (213,197,323,233)
    lamp.append(im.crop(box).getextrema()[0][1])
    # Sample the right-hand group away from the traveller and the gate.
    points=[(x,y) for y in range(195,205) for x in range(322,340)
            if im.getpixel((x,y))[0]>105]
    tail.append(tuple(map(max,zip(*points))) if points else None)
for j,(series,cue) in enumerate(zip(levels,[2,3.1,4,5.2,6,7.2,8.3,8.3,None])):
    drop=next((i/12 for i,v in enumerate(series) if v<series[0]*.6),None)
    print(f'Pair {j+1}  cue={cue}  first dim sample={drop}  red={series[0]} to {series[-1]}')
    if last==287:
        if cue is None:assert min(series)>100
        else: assert drop and abs(drop-cue)<.21
print('Traveller first light',next((i/12 for i,v in enumerate(lamp) if v>165),None))
if last==287:
    for second in (0,7,11):
        samples=[p for p in tail[12*second:12*(second+1)] if p]
        assert samples, f'No visible trailing lamps at {second}s'
        edge=tuple(map(median,zip(*samples)))
        print(f'Right group, second {second}: median right and bottom edges {edge}')
    print('Traveller minimum peak red after 4.5s',min(lamp[54:]))
    print(len(paths),'decoded frames, all 640x268')

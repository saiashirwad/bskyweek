"""Compare the new foreground to the previously approved street at the same instant."""
from pathlib import Path
from PIL import Image, ImageChops

home=Path(__file__).resolve().parent
previous=home/'before_steps'
if not previous.exists():
    previous=home.parent/'rough'/'3'
frames=[f'frame_{i:04d}.png' for i in range(1,122,2)]
assert sorted(p.name for p in (home/'first_steps').glob('frame_*.png'))==frames
last_staff,arrival,change=[],[],[]
for i,name in enumerate(frames):
    with Image.open(home/'first_steps'/name) as file:
        assert file.size==(640,268)
        im=file.convert('RGB')
    with Image.open(previous/name) as file:
        base=file.convert('RGB')
    red=im.getchannel('R')
    if red.crop((312,203,338,221)).getextrema()[1]>205:
        last_staff.append(i)
    if red.crop((213,206,240,230)).getextrema()[1]>175:
        arrival.append(i)
    if i>=48:
        diff=ImageChops.difference(im,base).getchannel('R')
        change.append(diff.crop((0,0,640,201)).getextrema()[1])
print('Last bright staff sample',last_staff[-1]/12 if last_staff else None)
print('First light at the left edge',arrival[0]/12 if arrival else None)
print('Largest red difference above the landing after 4 s',max(change))
print('Decoded',len(frames),'frames')

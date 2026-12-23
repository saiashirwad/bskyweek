from pathlib import Path
from PIL import Image,ImageStat,ImageDraw,ImageChops
from statistics import median
import sys
root=Path('pull')/('motion_'+sys.argv[1])
def frame(f):return root/f'frame_{f:04}.png'
for first,last,stride in [(391,601,2),(601,813,4)]:
    frames=[f for f in range(first,last+1,stride) if frame(f).exists()]
    if len(frames)<2: continue
    print(first,frames[-1],len(frames),'of',1+(last-first)//stride)
    delta=[]; means=[]; times=[]; prev=None
    for f in frames:
        with Image.open(frame(f)) as im:
            assert im.size==(640,360)
            gray=im.convert('L').resize((320,180))
            if prev:
                change=ImageStat.Stat(ImageChops.difference(gray,prev)).mean[0]
                assert change>0, f
                delta.append((change,f))
            prev=gray
            means.append(ImageStat.Stat(gray).mean[0]);times.append(frame(f).stat().st_mtime)
    rel=[(round(v/median(z for z,t in delta[max(i-4,0):i+5]),3),f) for i,(v,f) in enumerate(delta)]
    print('Largest local changes',sorted(rel,reverse=True)[:6], 'exposure',round(max(abs(x-y) for x,y in zip(means,means[1:])),3),'recent seconds/frame', round((times[-1]-times[-20])/19,2) if len(times)>20 else None)
picks=[391,415,439,441,467,483,501,509,511,529,561,601,645,697,741,781,801,813]
valid=[f for f in picks if frame(f).exists()]
out=Image.new('RGB',(3*352,198*((len(valid)+2)//3)));d=ImageDraw.Draw(out)
for i,f in enumerate(valid):
 with Image.open(frame(f)) as img:
    x,y=i%3*352,i//3*198
    out.paste(img.resize((352,198)),(x,y));d.text((x+8,y+6),str(f),fill='white')
out.save(root.parent/(root.name+'_look.png'))

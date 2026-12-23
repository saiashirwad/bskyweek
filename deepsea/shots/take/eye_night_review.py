"""Review copies of shaft frames. The PNGs remain the source for the edit."""
from pathlib import Path
import sys
from PIL import Image,ImageChops,ImageStat

def thumb(path, expected):
    with Image.open(path) as im:
        assert im.size == expected, (path, im.size)
        return im.convert('RGB').resize((480,270), Image.Resampling.LANCZOS)

def sheet(images, cols, output):
    canvas=Image.new('RGB',(cols*480,270*((len(images)+cols-1)//cols)))
    for i,im in enumerate(images):
        canvas.paste(im,(480*(i%cols),270*(i//cols)))
    canvas.save(output)

if sys.argv[1]=='motion':
    root=Path('rough_03')
    frames=list(range(1201,1346,2))
    previous=None
    changes=[]
    thumbnails=[]
    for f in frames:
        im=thumb(root/'well'/f'frame_{f}.png',(640,360))
        if f in [1201,1213,1225,1237,1247,1255,1263,1271,1281,1291,1301,1311,1321,1331,1345]:
            thumbnails.append(im)
        if previous is not None:
            changes.append((round(sum(ImageStat.Stat(ImageChops.difference(previous,im)).mean)/3,3),f))
        previous=im
    sheet(thumbnails,3,root/'well_motion.png')
    print('Frames',len(frames),'most change',sorted(changes)[-5:],'least',min(changes))
    assert min(changes)[0]>.01
else:
    run='eye_'+sys.argv[1]
    frames=[1213,1255,1280,1310,1344,1401,1460]
    sheet([thumb(f'{run}_{f}.png',(1280,720)) for f in frames],2,run+'_check.png')
    for f,x,y in [(1401,857,340),(1460,1060,317)]:
        with Image.open(f'{run}_{f}.png') as im:
            print(f, 'pupil max',im.crop((580,325,700,395)).getextrema())
            im.crop((x-72,y-44,x+72,y+44)).resize((576,352),Image.Resampling.NEAREST).save(f'{run}_deck_{f}.png')

from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from statistics import mean
import sys
root=Path(sys.argv[1])
deltas=[]; changes=[]; prev=None
for f in range(193,408,2):
    name=f'frame_{f:04}.png'
    with Image.open(root/name) as file:
        im=file.convert('RGB')
    if im.size!=(640,268):
        raise ValueError(f'Wrong size at frame {f}')
    if f<313:
        with Image.open(Path('proof2_06')/name) as earlier:
            diff=ImageChops.difference(im,earlier.convert('RGB'))
            deltas.append((max(ImageStat.Stat(diff).mean),f))
    if prev is not None and f>=313:
        delta=ImageChops.difference(prev,im)
        changes.append((mean(ImageStat.Stat(delta).mean),f))
    prev=im
print('Max mean channel difference before membrane movement',max(deltas))
print('Largest mean frame changes during closure',sorted(changes,reverse=True)[:5])
print('Compared',len(deltas),'opening frames and',len(changes),'closing pairs')

from pathlib import Path
from PIL import Image
import sys
number=int(sys.argv[1])
frames=range(1,{1:265,2:409}[number],2)
folder=Path('../rough')/str(number)
expected=[folder/f'frame_{f:04d}.png' for f in frames]
found=sorted(folder.glob('frame_*.png'))
if found!=expected:
    raise SystemExit(f'Expected {len(expected)} frames, saw {len(found)}. Missing {sorted(set(expected)-set(found))[:4]}')
proofs={1:[1,51,73,81,97,109,121,137,151,173,193,213,233,247,253,263],
        2:[1,43,87,115,129,193,207,219,231,243,255,265,273,291,311,321,337,349,363,375,383,391,399,407]}[number]
grid=Image.new('RGB',(1280,268*(len(proofs)//2)))
for f,path in zip(frames,found):
    with Image.open(path) as im:
        assert im.size==(640,268),path
        im.load()
        if f in proofs:
            i=proofs.index(f)
            grid.paste(im.convert('RGB'),(640*(i%2),268*(i//2)))
grid.save(f'motion_{number}_proof.png')
print(number, len(expected),'frames verified')

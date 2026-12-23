"""Validate the combined test, separately measuring each sampling interval."""
import sys
from pathlib import Path
from statistics import median
from PIL import Image, ImageStat, ImageChops

here=Path(__file__).resolve().parent.parent
kind=sys.argv[1] if len(sys.argv)>1 else "pull/motion_01"
end=int(sys.argv[2]) if len(sys.argv)>2 else 813
folder=here/kind
expected=[*range(391,602,2),*range(605,814,4)]
seq=[i for i in expected if i<=end]
last=None
stats={}
for f in seq:
    with Image.open(folder/f"frame_{f:04d}.png") as src:
        assert src.size==(640,360)
        im=src.convert("RGB")
    y=im.convert("L")
    if last is not None:
        diff=ImageChops.difference(y,last)
        stats[f]=[ImageStat.Stat(reg).mean[0] for reg in (diff,diff.crop((0,220,405,360)),diff.crop((220,179,462,345)))]
    last=y
    if f in (391,439,449,461,473,485,497,509,513):
        # The right skyline is distinct from the gate, the road and the orbs.
        window=im.crop((431,121,629,216))
        data=window.get_flattened_data() if hasattr(window,"get_flattened_data") else window.getdata()
        warm=[r for r,g,b in data if r>1.25*g and r>b*1.65 and r>54]
        print(f,"warm window pixels",len(warm),"peak",max(warm,default=0))
for a,b in [(393,601),(605,813)]:
    rows=[(f,v) for f,v in stats.items() if a<=f<=b]
    if not rows:continue
    for j,name in enumerate(('frame','waterfront','front statue and road')):
        values=[(round(r[j],3),f) for f,r in rows]
        print(a,b,name,"median",median(d for d,f in values),"largest",sorted(values,reverse=True)[:4])
for f in (437,439,441,443,445,465,467,469,481,483,485,509,511):
    if f in stats:print(f,*[round(n,3) for n in stats[f]])
print(len(seq),"decoded frames through",seq[-1])

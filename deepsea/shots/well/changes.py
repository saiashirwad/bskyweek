import numpy as np,glob,sys
from PIL import Image
files=sorted(glob.glob(sys.argv[1]+'/frame_*.png'))
assert len(files)==120
images=np.stack([np.array(Image.open(p).convert('L'),dtype=np.float32) for p in files])
delta=np.abs(np.diff(images,axis=0)).mean(axis=(1,2))
print('frames',len(images),'luminance range',images.mean(axis=(1,2)).min(),images.mean(axis=(1,2)).max())
print('peak changes',[(i*2+1,round(float(delta[i]),3)) for i in np.argsort(-delta)[:8]])
print('mean change by second',np.round([s.mean() for s in np.array_split(delta,10)],2))
print('duplicate frames',np.where(delta==0)[0])

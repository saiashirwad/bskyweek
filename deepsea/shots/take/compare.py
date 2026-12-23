"""Compare the local frames to the two carrier reference stills."""
from PIL import Image
import numpy as np
from pairs import register
from join import OUT,SIZE,picture
for f,id in [(313,33),(325,34)]:
    a=picture('avenue',f)
    b=np.asarray(Image.open(f'animal_{id}.png').convert('RGB').resize(SIZE, Image.Resampling.LANCZOS),dtype=np.float32)
    print(f,register(a,b),a.mean((0,1)),b.mean((0,1)))
    gain=np.sqrt((np.minimum(a,135).mean((0,1))+1)/(np.minimum(b,135).mean((0,1))+1)).clip(.68,1.48)
    aa,bb=a/gain,b*gain
    redcyan=np.stack([aa.mean(2),bb.mean(2),bb.mean(2)],axis=2)
    paired=np.concatenate((np.concatenate((a,b),axis=1),np.concatenate((.5*(aa+bb),redcyan),axis=1)),axis=0)
    Image.fromarray(np.clip(paired,0,255).astype('uint8')).resize((960,540)).save(OUT/f'avenue_{f}.png')

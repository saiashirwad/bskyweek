"""Compare the reused avenue with the entrance to the new camera move."""
from join import picture, OUT
import numpy as np
from PIL import Image,ImageFilter

def soft(frame):
    name='old' if frame<217 else 'avenue'
    image=Image.fromarray(picture(name,frame).astype('uint8'))
    return np.asarray(image.filter(ImageFilter.GaussianBlur(2)),dtype=np.float32)
def check():
    frames=[213,215,216,217,219,221,223,225,233,249,265,285]
    last=None
    for f in frames:
        current=soft(f)
        if last is not None:
            err=np.abs(current-last)
            print(f,'mean change %.3f, 99th percentile %.2f, pixels over 12 %d'%(err.mean(),np.percentile(err,99),np.count_nonzero(err.mean(2)>12)))
        last=current
    a,b,c=[picture('old' if f<217 else 'avenue',f) for f in (215,217,219)]
    d=np.abs(soft(216)-soft(217))*5
    sheet=np.vstack((np.hstack((a,b)),np.hstack((c,d))))
    Image.fromarray(np.clip(sheet,0,255).astype('uint8')).save(OUT/'continuity.png')
if __name__=='__main__':check()

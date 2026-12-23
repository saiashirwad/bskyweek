"""Compare the three central pairs before rendering the continuous rough."""
import numpy as np
from PIL import Image
from join import JOINS, OUT, picture, mix, smooth

def register(left,right):
    # Normalized edge correlation, 1 rough pixel = 2 delivery pixels.
    def edges(img):
        y=np.log1p(img.mean(2))
        return np.stack(np.gradient(y),axis=-1)
    a,b=map(edges,(left,right))
    a=a[10:-10,10:-10]
    def correlation(i,j):
        window=b[10+j:b.shape[0]-10+j,10+i:b.shape[1]-10+i]
        return (a*window).sum()/max(1e-6,np.sqrt((a*a).sum()*(window*window).sum()))
    scores=np.array([[correlation(i,j) for i in range(-5,6)] for j in range(-5,6)])
    y,x=np.unravel_index(scores.argmax(),scores.shape)
    return int(x)-5,int(y)-5,round(float(scores[y,x]),3)

def main():
    import sys
    for begin,end,a,b in (JOINS[:1] if '--out' in sys.argv else JOINS):
        frame=(begin+end)//2
        left,right=picture(a,frame),picture(b,frame)
        print(a,b,'dx/dy/correlation',register(left,right))
        ratio=(np.minimum(left,135).mean((0,1))+1)/(np.minimum(right,135).mean((0,1))+1)
        print('haze ratio',ratio)
        gain=np.sqrt(ratio).clip(.68,1.48)
        left/=gain
        right*=gain
        composite=mix(left,right,.5)
        diagnostic=np.stack([left.mean(2),right.mean(2),right.mean(2)],axis=-1)
        sheet=np.concatenate([np.concatenate([left,right],axis=1),np.concatenate([composite,diagnostic],axis=1)],axis=0)
        im=Image.fromarray(np.clip(sheet+.5,0,255).astype('uint8'))
        im.save(OUT/f'pair_{frame}.png')
        im.resize((960,540),Image.Resampling.LANCZOS).save(OUT/f'pair_{frame}_small.png')
if __name__=='__main__':main()

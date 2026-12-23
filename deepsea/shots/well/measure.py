# Fit a circle to radial, outward luma drops. Reject rays interrupted by silhouettes.
import numpy as np
from PIL import Image
import sys
def fit(path, cx, cy, radius, tol):
    luma=np.array(Image.open(path).convert("L"),dtype=float)
    a=np.arange(720)*np.pi/360
    dx,dy=np.cos(a),np.sin(a)
    for _ in range(4):
        r=np.arange(radius-tol,radius+tol,.25)[:,None]
        x=cx+r*dx-.5
        y=cy+r*dy-.5
        i,j=x.astype(int),y.astype(int)
        u,v=x-i,y-j
        p=(luma[j,i]*(1-u)+luma[j,i+1]*u)*(1-v)+(luma[j+1,i]*(1-u)+luma[j+1,i+1]*u)*v
        d=p[:-12]-p[12:]
        k=d.argmax(0)
        keep=(d.max(0)>12)
        dist=r[k,0]+1.5
        x=(cx+dx*dist)[keep];y=(cy+dy*dist)[keep]
        b=np.stack((2*x,2*y,np.ones_like(x)),axis=1)
        cx,cy,c=np.linalg.lstsq(b,x*x+y*y,rcond=None)[0]
        radius=np.sqrt(c+cx*cx+cy*cy)
        tol=max(3,tol*.65)
    print(path,'support',len(x),'center diameter pixels',np.round([cx,cy,radius*2],2),'percent',np.round([cx/12.8,cy/7.2,radius/3.6],3))
fit('../avenue/light_288.png',619,406,71,8)
for name in sys.argv[1:]:fit(name,618.62,407.95,72.54,8)

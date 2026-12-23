from PIL import Image
import sys, numpy as np
for path in sys.argv[1:]:
 a=np.asarray(Image.open(path).convert('RGB')).astype(float)
 y,x=np.indices(a.shape[:2])
 p=a[(x-619)**2+(y-408)**2>75**2];m=p.max(1)
 l=np.sum(p*[.2126,.7152,.0722],axis=1);sat=1-p.min(1)/np.maximum(1,m)
 print(path, 'sat', np.round([sat.mean(),np.median(sat)],3),'shadows',np.round([np.percentile(l,10),l[l<=np.percentile(l,10)].mean(),np.percentile(m,10),np.percentile(p.mean(1),10)],2),'mean',np.round(p.mean(0),1))

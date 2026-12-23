from pathlib import Path
import sys
import numpy as np
from PIL import Image
root=Path('before'+sys.argv[1])
def frame(p):
    with Image.open(p) as src:
        assert src.size==(640,268)
        return np.asarray(src.convert('RGB'),dtype='f')
frames=range(265,416,2)
arr=np.stack([frame(root/f'frame_{f:04}.png') for f in frames])
diff=np.abs(np.diff(arr,axis=0)).mean((1,2,3))
print('largest changes',[(frames[i],round(float(diff[i]),3)) for i in diff.argsort()[:-8:-1]])
print('before new keys',[np.max(np.abs(frame(Path('../rough/4')/f'frame_{f:04}.png')-arr[i])) for i,f in enumerate(frames[:3])])
print('city',[(f,round(float(arr[i,:191].mean()),3)) for i,f in enumerate(frames) if f%8==1 or 345<=f<=361])
print('lamp min peak',arr[:,232:245,313:327].max((1,2,3)).min())
print('switch',np.abs(arr[46]-arr[47]).max(),np.abs(arr[46]-arr[47])[207:260,327:367].mean())
print('final hold maximum change', np.abs(arr[-4:]-arr[-1]).max())

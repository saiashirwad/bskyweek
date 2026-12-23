"""Check the motion and water through each dissolve, forwards and backwards."""
import numpy as np
from PIL import Image
from join import OUT, JOINS, grade, output, picture
from pairs import register

def balance(image,gain):
    weight=np.clip((186-image.max(axis=2))/98,0,1)
    return image*(1+weight[:,:,None]*(gain-1))

def inspect(joins):
    grades=grade(joins)
    for a,b,left,right,gain in grades:
        h,w=270,480
        samples=[a,(a+b)//2,b]
        sheet=Image.new('RGB',(w*3,h*3))
        residuals=[]
        for f in range(a,b+1,2):
            x=balance(picture(left,f),1/gain)
            y=balance(picture(right,f),gain)
            # Measure background light, hiding the glass and glowing filaments.
            diffuse=[np.minimum(i,135).mean(axis=(0,1)) for i in (x,y)]
            luma=np.array(diffuse)@np.array([.2126,.7152,.0722])
            residuals.append(max(luma)/min(luma)-1)
            if f in samples:
                k=samples.index(f)
                print(f,register(x,y),register(y,x),'luma',luma)
                for j,img in enumerate((x,output(f,grades),y)):
                    tile=Image.fromarray(np.clip(img,0,255).astype('uint8'))
                    sheet.paste(tile.resize((w,h),Image.Resampling.LANCZOS),(j*w,k*h))
        print(left,right,'mean, peak luma mismatch',np.mean(residuals),max(residuals))
        sheet.save(OUT/f'overlap_{a}.png')
if __name__=='__main__':
    import sys
    inspect(JOINS[:1] if '--out' in sys.argv else JOINS)

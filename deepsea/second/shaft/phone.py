from PIL import Image, ImageStat
from pathlib import Path
import sys
name,*frames=sys.argv[1:]
proof=Image.new('RGB',(480,201*len(frames)))
details=Image.new('RGB',(344*2,336*((len(frames)+1)//2)))
for i,f in enumerate(frames):
    img=Image.open(name+'_'+f+'.png').convert('RGB')
    w,h=img.size
    proof.paste(img.resize((480,201),Image.Resampling.LANCZOS),(0,i*201))
    crop=img.crop((int(w*.539),int(h*.426),int(w*.6285),int(h*.637)))
    details.paste(crop.resize((344,336),Image.Resampling.LANCZOS),(344*(i%2),336*(i//2)))
    if int(f) in (273,289,313):
        grey=img.convert('L')
        zones=[(1119,402,1127,474),(1146,402,1166,474),(1116,455,1133,479),(1147,455,1164,479)]
        print(f, [round(ImageStat.Stat(grey.crop(tuple(round(v*w/1920) for v in roi))).mean[0],1) for roi in zones])
proof.save(name+'_phone.png')
details.save(name+'_robe.png')

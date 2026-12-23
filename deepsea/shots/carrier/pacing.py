# Decode at presentation rate and log frame-to-frame luminance and light positions.
import subprocess, sys, time
from PIL import Image, ImageStat, ImageChops
video=sys.argv[1]
p=subprocess.Popen(['ffmpeg','-loglevel','error','-re','-i',video,'-vcodec','rawvideo','-pix_fmt','rgb24','-f','rawvideo','-'], stdout=subprocess.PIPE)
t0=time.monotonic()
prev=None
for i in range(120):
 data=p.stdout.read(640*360*3)
 if len(data)!=640*360*3: raise RuntimeError(i)
 frame=Image.frombytes('RGB',(640,360),data)
 r,g,b=frame.split()
 red=r.crop((150,0,335,360))
 signal=ImageChops.subtract(red,b.crop((150,0,335,360)),scale=1).tobytes()
 y,x=divmod(signal.index(max(signal)),185)
 x+=150
 diff=0 if prev is None else sum(ImageStat.Stat(ImageChops.difference(frame,prev)).mean)/3
 prev=frame
 avg=sum(ImageStat.Stat(frame).mean)/3
 print('%3d %5.2f %3d %3d %3d %6.3f %6.3f'%(i,i/12,x,y,r.getpixel((x,y)),avg,diff),flush=True)
p.wait()
print('Playback duration %.2f'%(time.monotonic()-t0))

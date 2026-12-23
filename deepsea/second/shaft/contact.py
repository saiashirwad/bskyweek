from PIL import Image
import sys
imgs=sys.argv[2:]; w=960
out=Image.new('RGB',(w,402*len(imgs)))
for i,f in enumerate(imgs):
 with Image.open(f+'.png') as im:out.paste(im.convert('RGB').resize((960,402),Image.Resampling.LANCZOS),(0,i*402))
out.save(sys.argv[1]+'.png')

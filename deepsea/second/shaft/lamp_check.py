from PIL import Image
import sys
files=sys.argv[2:]
sheet=Image.new('RGB',(280*2,128*((len(files)+1)//2)))
for i,name in enumerate(files):
 with Image.open(name+'.png') as im:
  w,h=im.size
  img=im.crop((w//2-4,h//2-32,w//2+136,h//2+32)).resize((280,128))
  sheet.paste(img,((i%2)*280,(i//2)*128))
sheet.save(sys.argv[1]+'.png')

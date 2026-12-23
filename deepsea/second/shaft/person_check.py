from PIL import Image
import sys
frames=sys.argv[2:]
im=Image.new('RGB',(850,250*((len(frames)+3)//4)))
for i,n in enumerate(frames):
 with Image.open(n+'.png') as p:
  w,h=p.size
  q=p.crop((int(w*.536),int(h*.378),int(w*.629),int(h*.654)))
  im.paste(q.convert('RGB').resize((200,248),Image.Resampling.LANCZOS),((i%4)*212,(i//4)*250))
im.save(sys.argv[1]+'.png')

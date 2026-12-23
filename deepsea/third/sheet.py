"""sheet.py out.jpg <columns> <picture::label> ...: a small JPEG sheet for the director (large PNGs don't reach him)."""
import os, sys
from PIL import Image, ImageDraw
out, cols, items = sys.argv[1], int(sys.argv[2]), [a.split('::') + [''] for a in sys.argv[3:]]
w = 1080 // cols; h = round(w * 804 / 1920); W = Image.new('RGB', (w * cols, h * ((len(items) + cols - 1) // cols)))
for i, it in enumerate(items):
    if not os.path.isfile(it[0]): print('missing', it[0]); continue
    im = Image.open(it[0]).convert('RGB').resize((w, h), Image.LANCZOS); ImageDraw.Draw(im).text((6, 4), it[1] or os.path.basename(it[0]), fill=(255, 255, 255)); W.paste(im, ((i % cols) * w, (i // cols) * h))
W.save(out, quality=80); print(out.split('/')[-1], W.size, os.path.getsize(out) // 1000, 'kB')

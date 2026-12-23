"""Checks finished frames of the final folder: proof.py [shots]. Counts, black or doubled frames, jumps, and a contact sheet of a shot at final/proof_<n>.jpg."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
import timeline as T
from render import LENGTHS, missing
H = Path(__file__).resolve().parent
for k in ([int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else [k for k, _ in T.CUT]):
    P = [(f, H / f'final/{k}/frame_{f:04}.png') for f in range(1, LENGTHS[k] + 1)]; P = [(f, p) for f, p in P if p.is_file()]
    if not P: print(f'shot {k}: nothing yet'); continue
    a, sizes = [], set()
    for f, p in P: im = Image.open(p); sizes.add(im.size); a.append(np.asarray(im.convert('L').resize((480, 201), Image.BILINEAR), np.float32))
    d = [(P[i + 1][0], float(np.abs(a[i + 1] - a[i]).mean())) for i in range(len(P) - 1) if P[i + 1][0] == P[i][0] + 1]; v = np.array([x for _, x in d]); m = np.array([np.median(v[max(0, i - 6):i + 7]) for i in range(len(v))])
    jump = [(d[i][0], round(float(v[i] / max(m[i], .01)), 1)) for i in np.argsort(-v / np.maximum(m, .01))[:3]]; same = [f for f, x in d if x < 1e-4]; luma = [round(float(x.mean() / 255), 3) for x in a[::max(1, len(a) // 8)]]
    print(f'shot {k}: {len(P)} of {LENGTHS[k]}, missing {len(missing(k))}, sizes {sizes}, biggest steps against the neighbourhood {jump}, doubled {same or "none"}, luma {luma}')
    pick = [P[round(i * (len(P) - 1) / 11)] for i in range(12)]; s = Image.new('RGB', (1080, 151 * 4))
    for i, (f, p) in enumerate(pick): s.paste(Image.open(p).convert('RGB').resize((360, 151), Image.LANCZOS), ((i % 3) * 360, (i // 3) * 151))
    s.save(H / f'final/proof_{k}.jpg', quality=84)

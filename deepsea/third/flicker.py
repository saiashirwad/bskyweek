"""Looks for flicker and popping in finished frames: flicker.py <shot> [from] [to]. A pixel block that jumps and comes back (or stays) without its neighbours in time doing the same."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
H = Path(__file__).resolve().parent; k = sys.argv[1]; P = sorted((H / f'final/{k}').glob('frame_*.png')); n = [int(p.stem[-4:]) for p in P]
if len(sys.argv) > 2: a, b = int(sys.argv[2]), int(sys.argv[3]); P, n = zip(*[(p, i) for p, i in zip(P, n) if a <= i <= b])
def small(p): x = np.asarray(Image.open(p).convert('L'), np.float32)[:800, :1920]; return x.reshape(100, 8, 240, 8).mean((1, 3))
X = np.stack([small(p) for p in P]); ok = np.array([n[i + 2] - n[i] == 2 for i in range(len(n) - 2)])
back = np.abs(X[1:-1] - (X[:-2] + X[2:]) / 2) - .5 * np.abs(X[2:] - X[:-2]); back[~ok] = 0  # sticks out against the frame before and after
worst = back.max((1, 2)); i = np.argsort(-worst)[:6]; print(f'shot {k}, {len(P)} frames: blocks of 8 by 8 pixels that flash for one frame:', [(n[j + 1], round(float(worst[j]), 1), tuple(int(q) * 8 for q in np.unravel_index(back[j].argmax(), back[j].shape))[::-1]) for j in i], '| share of blocks over 6 levels', round(float((back > 6).mean() * 100), 4), '%')

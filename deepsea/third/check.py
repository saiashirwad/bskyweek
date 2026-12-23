"""check.py <shot> [folder]: jumps between neighbouring frames, brightness, and a contact sheet of 12 frames."""
import glob, os, sys, numpy as np
from PIL import Image, ImageDraw
k = sys.argv[1]; d = sys.argv[2] if len(sys.argv) > 2 else f'test/{k}'; T = '/private/var/folders/_f/yb2trsh50c1gv2dpybhtbw7r0000gn/T/opencode/clip/'
fs = sorted(int(p[-8:-4]) for p in glob.glob(f'{d}/frame_*.png')); s = {f: np.asarray(Image.open(f'{d}/frame_{f:04}.png').convert('RGB').resize((240, 100)), np.float32) for f in fs}
step = [np.abs(s[b] - s[a]).mean() / (b - a) for a, b in zip(fs, fs[1:])]
r = sorted(((step[i] / (.5 * (step[i-1] + step[i+1]) + .03), fs[i+1]) for i in range(1, len(step) - 1)), reverse=True)[:5]
print(f'shot {k}: {len(fs)} frames {fs[0]} to {fs[-1]} | largest jumps', ' | '.join('%.2f at %d (%.1f s)' % (x, f, (f - 1) / 24) for x, f in r)); print('  luma:', ' '.join('%.1fs:%.3f' % ((f - 1) / 24, s[f].mean() / 255) for f in fs[::max(1, len(fs) // 12)]))
pick = [fs[round(i * (len(fs) - 1) / 11)] for i in range(12)]; w, h = 600, 251; W = Image.new('RGB', (3 * w, 4 * h))
for i, f in enumerate(pick):
    im = Image.open(f'{d}/frame_{f:04}.png').convert('RGB').resize((w, h), Image.LANCZOS); ImageDraw.Draw(im).text((6, 4), f'{(f - 1) / 24:.1f} s', fill=(255, 255, 255)); W.paste(im, ((i % 3) * w, (i // 3) * h))
W.save(T + f'check_{k}.png')

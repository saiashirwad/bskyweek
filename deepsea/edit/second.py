"""Edits the second film: five locked pictures with hard cuts, then black. usage: python second.py <second/final or second/rough> <out.mp4> [pictures, for example 4,5]
A missing frame shows the last one before it, so tests with every second frame play at the right speed."""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

FPS, LENGTHS, BLACK = 24, {1: 264, 2: 408, 3: 288, 4: 456, 5: 408}, 60
here = Path(__file__).resolve().parent; folder, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
pictures = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else list(LENGTHS)
start = sum(n for k, n in LENGTHS.items() if k < pictures[0]) / FPS; whole = pictures == list(LENGTHS)
first = next(p for k in pictures for p in sorted((folder / str(k)).glob('frame_*.png')))
W, H = Image.open(first).size; frames = sum(LENGTHS[k] for k in pictures) + (BLACK if whole else 0); rng = np.random.default_rng(4)
grain = [rng.normal(0, 1, (H, W, 1)).astype(np.float32) for _ in range(12)]
video = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-ss', str(start), '-t', str(frames / FPS), '-i', str(here / 'sound/second.wav'),
    '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
    '-c:v', 'libx264', '-threads', '4', '-preset', 'slow', '-crf', '15', '-tune', 'grain', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(out)], stdin=subprocess.PIPE)
missing = {}; n = 0
for k in pictures:
    last = None
    for f in range(1, LENGTHS[k] + 1):
        p = folder / str(k) / f'frame_{f:04}.png'
        if p.is_file(): last = np.asarray(Image.open(p).convert('RGB'), np.float32)
        else: missing[k] = missing.get(k, 0) + 1
        a = np.zeros((H, W, 3), np.float32) if last is None else last
        light = (a.mean(2, keepdims=True) / 255).clip(0, 1); a = a + grain[n % 12] * (0.55 + 1.5 * np.sqrt(light) * (1 - light))  # fine film grain, also keeps dark gradients from banding
        video.stdin.write(np.clip(a + 0.5, 0, 255).astype(np.uint8).tobytes()); n += 1
for i in range(frames - n): video.stdin.write(np.zeros((H, W, 3), np.uint8).tobytes())
video.stdin.close(); assert video.wait() == 0
print(out.name, f'{W}x{H}', frames, 'frames,', round(frames / FPS, 1), 's | without a picture of their own:', missing or 'none')

"""Edits "Dark Water" after timeline.py: ten shots with hard cuts, then black. usage: python edit.py out.mp4 [--rough] [--shots 4,5]
Final frames come from final/<shot>. With --rough, shots that aren't rendered yet show their motion test, and the picture is half the size."""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import timeline as T

HERE = Path(__file__).resolve().parent; out = Path(sys.argv[1]).resolve(); rough = '--rough' in sys.argv; W, H = (960, 402) if rough else (1920, 804)
only = [int(x) for x in sys.argv[sys.argv.index('--shots') + 1].split(',')] if '--shots' in sys.argv else [k for k, _ in T.CUT]
cut = [(k, n) for k, n in T.CUT if k in only]; whole = len(cut) == len(T.CUT); frames = sum(n - T.IN.get(k, 0) for k, n in cut) + (round(T.BLACK * T.FPS) if whole else 0)
rng = np.random.default_rng(4); grain = [rng.normal(0, 1, (H, W, 1)).astype(np.float32) for _ in range(12)]
video = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(T.FPS), '-i', '-', '-ss', str(T.START[cut[0][0]] + T.IN.get(cut[0][0], 0) / T.FPS), '-t', str(frames / T.FPS), '-i', str(HERE / 'sound.wav'),
    '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
    '-c:v', 'libx264', '-threads', '4', '-preset', 'veryfast' if rough else 'slow', '-crf', '20' if rough else '15', '-tune', 'grain', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(out)], stdin=subprocess.PIPE)
stand_in = {}; missing = {}; n = 0


def picture(k, f):
    """The final frame, or in a rough cut the nearest test frame before it. Test frames of a shot that has begun to render only fill its gaps."""
    p = HERE / f'final/{k}/frame_{f:04}.png'
    if p.is_file(): return p
    if not rough: missing[k] = missing.get(k, 0) + 1; return None
    stand_in[k] = stand_in.get(k, 0) + 1
    for g in range(f, 0, -1):
        for q in (HERE / f'test/{k}/frame_{g:04}.png', HERE / f'final/{k}/frame_{g:04}.png'):
            if q.is_file(): return q
    return None


for k, length in cut:
    last, shown = None, None
    for f in range(T.IN.get(k, 0) + 1, length + 1):
        p = picture(k, f)
        if p and p != shown:
            im = Image.open(p).convert('RGB'); shown = p; last = np.asarray(im if im.size == (W, H) else im.resize((W, H), Image.LANCZOS), np.float32)
        a = np.zeros((H, W, 3), np.float32) if last is None else last
        if k == 5: cool = np.clip(a[..., 2:3] - a[..., 0:1], 0, None); a = a + cool * np.array([0, .065, -.02], np.float32)  # the same water as in the other shots
        light = (a.mean(2, keepdims=True) / 255).clip(0, 1); a = a + grain[n % 12] * (0.55 + 1.5 * np.sqrt(light) * (1 - light))  # fine film grain, also keeps dark gradients from banding
        video.stdin.write(np.clip(a + 0.5, 0, 255).astype(np.uint8).tobytes()); n += 1
for i in range(frames - n): video.stdin.write(np.zeros((H, W, 3), np.uint8).tobytes())
video.stdin.close(); assert video.wait() == 0
print(out.name, f'{W}x{H}', frames, 'frames,', round(frames / T.FPS, 1), 's | missing:', missing or 'none', '| test frames used:', stand_in or 'none')

"""Checks the finished film. usage: final_check.py <film.mp4>. Every used frame is decoded again and compared with the picture it was made from; then length, black, loudness and the seams between the shots."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
import timeline as T
H = Path(__file__).resolve().parent; film = sys.argv[1]
p = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration,pix_fmt,color_space,sample_rate,channels:format=duration,size', '-of', 'json', film], capture_output=True, text=True).stdout)
for s in p['streams']: print({k: v for k, v in s.items()})
print('length', round(float(p['format']['duration']), 2), 's, size', round(int(p['format']['size']) / 1e6, 1), 'MB')
want = [(k, f) for k, n in T.CUT for f in range(T.IN.get(k, 0) + 1, n + 1)]; w, h = 480, 201
d = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', film, '-vf', f'scale={w}:{h}:flags=area:in_color_matrix=bt709,format=rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
bad, worst, n, black, last = [], (0, None), 0, 0, None; same = []
while True:
    b = d.stdout.read(w * h * 3)
    if len(b) < w * h * 3: break
    a = np.frombuffer(b, np.uint8).reshape(h, w, 3).astype(np.float32)
    if n < len(want):
        k, f = want[n]; q = H / f'final/{k}/frame_{f:04}.png'
        if not q.is_file(): bad.append((k, f, 'no picture'))
        else:
            src = np.asarray(Image.open(q).convert('RGB').resize((w, h), Image.BOX), np.float32)
            if k == 5: src = src + np.clip(src[..., 2:3] - src[..., 0:1], 0, None) * np.array([0, .065, -.02], np.float32)
            e = float(np.abs(a - src).mean()); worst = max(worst, (round(e, 2), (k, f)))
            if e > 3: bad.append((k, f, round(e, 2)))
        if last is not None and np.abs(a - last).mean() < .01: same.append((k, f))
    elif a.mean() > 1.5: bad.append(('black', n - len(want), round(float(a.mean()), 2)))
    else: black += 1
    last = a; n += 1
print(n, 'frames decoded,', len(want), 'pictures +', black, 'black | wrong pictures:', bad[:12] or 'none', '| largest difference from the source', worst, '| standing still:', same[:6] or 'none')
o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', film, '-af', 'ebur128=framelog=quiet:peak=true', '-vn', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('sound:', ' '.join(re.findall(r'(?:I|LRA|Peak):\s+-?[\d.]+ \w+', o)[-3:]))

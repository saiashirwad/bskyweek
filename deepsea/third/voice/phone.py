"""How loud are the big moments, and what is left of them on a phone (above 280 Hz)? usage: phone.py <mix.wav>. Also writes what a phone would play to phone.wav."""
import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import numpy as np, soundfile as sf, timeline as T
from scipy.signal import butter, sosfiltfilt
x, sr = sf.read(sys.argv[1]); m = x.mean(1); hp = sosfiltfilt(butter(4, 280, 'high', fs=sr, output='sos'), m); db = lambda s, a, b: round(float(10 * np.log10((s[int(a * sr):int(b * sr)] ** 2).mean() + 1e-12)), 1); S = T.START
for name, a, b in (('voice, first line', 1, 7.8), ('mountain moves', S[2] + 6.5, S[2] + 8.5), ('first heartbeat', S[3] + 2.1, S[3] + 2.9), ('last heartbeat', S[4] + 10.6, S[4] + 11.1), ('lamp catches', S[5] + 8.2, S[5] + 9.2), ('city at its height', S[6] + 8, S[6] + 10), ('ground lifts', S[9] + 6.6, S[9] + 8.6), ('ground, last 2 s', T.DARK - 2, T.DARK), ('first blow', T.DARK + 3.45, T.DARK + 4.45), ('second blow', T.DARK + 4.7, T.DARK + 5.7)): print(f'  {name:20} {db(m, a, b):6} | phone {db(hp, a, b):6}')
sf.write(Path(__file__).parent / 'phone.wav', np.stack([hp, hp], 1), sr)

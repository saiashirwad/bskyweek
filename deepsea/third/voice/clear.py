"""How far does the voice stand above the music? usage: clear.py <mix with voice> <mix without voice>. Measures each line between 200 and 4000 Hz, where speech is understood."""
import json, sys
import numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfiltfilt
H = Path(__file__).parent; C = json.load(open(H / 'cues.json')); a, sr = sf.read(sys.argv[1]); b, _ = sf.read(sys.argv[2])
S = butter(3, [200, 4000], 'bandpass', fs=sr, output='sos'); f = lambda x: sosfiltfilt(S, x.mean(1)); m = f(b); v = f(a[:len(b)] - b[:len(a)])
db = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12)
for c in C:
    i, j = int(c['at'] * sr), int((c['at'] + c['part'][1] - c['part'][0]) * sr); w = v[i:j]; loud = np.abs(w) > .1 * np.abs(w).max(); print(f"{str(c['shot']):>5} {c['local']:5} {c['file'].split('/')[-1]:7} voice {db(w[loud]):6.1f} music {db(m[i:j]):6.1f}  gap {db(w[loud]) - db(m[i:j]):5.1f} dB")

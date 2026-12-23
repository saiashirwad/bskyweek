"""Finds ticks in the readings the film uses: a burst of up to 90 ms that is loud and stands alone, with at least 60 ms of near silence on one side and nothing spoken on the other. usage: ticks.py"""
import json
from pathlib import Path
import numpy as np, soundfile as sf
H = Path(__file__).parent
for c in json.load(open(H / 'cues.json')):
    x, sr = sf.read(H / c['file']); a, b = (int(v * sr) for v in c['part']); y = x[a:b]; h = int(.005 * sr); n = len(y) // h; e = 20 * np.log10(np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1)) / np.abs(x).max() + 1e-5); loud = e > -36; runs, i = [], 0
    while i < n:
        if loud[i]:
            j = i
            while j < n and (loud[j] or (j + 6 < n and loud[j:j + 6].any())): j += 1
            runs.append((i, j)); i = j
        else: i += 1
    found = []
    for q, (i, j) in enumerate(runs):
        before = i - runs[q - 1][1] if q else i; after = runs[q + 1][0] - j if q + 1 < len(runs) else n - j
        if (j - i) * 5 <= 90 and before * 5 >= 60 and (after * 5 >= 60 or q + 1 == len(runs)): found.append((round(c['part'][0] + i * .005, 3), (j - i) * 5, int(e[i:j].max())))
    print(f"{str(c['shot']):>5} {c['file'].split('lines/')[1]:20} {c['part']}", 'alone (second, ms, dB):', found or 'none')

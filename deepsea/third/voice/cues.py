"""Places the readings in the film. Lines are split at their own pauses, so that a word can fall exactly on what happens in the picture."""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, str(Path(__file__).resolve().parent.parent)); sys.path.insert(0, str(Path(__file__).resolve().parent))
import timeline as T
from cut import pauses
HERE = Path(__file__).parent; TAKE = 'Rasalgethi_12'
END = {'Rasalgethi_12/9b': 2.47}  # after the last word this recording has a loud tick
def f0(x, sr):
    out = []
    for i in range(0, len(x) - 1200, 600):
        w = x[i:i + 1200] - x[i:i + 1200].mean()
        if np.sqrt((w ** 2).mean()) < .04: continue
        c = np.correlate(w, w, 'full')[1199:]; lo, hi = int(sr / 220), int(sr / 65); k = lo + int(np.argmax(c[lo:hi]))
        if c[k] > .45 * c[0]: out.append(sr / k)
    return float(np.median(out)) if out else 0
def colour(x, sr): S = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / sr); m = (f > 80) & (f < 8000); return float((f[m] * S[m]).sum() / S[m].sum())
def split(name, parts):
    """parts = how many spoken pieces go into each cue, for example (2, 1)"""
    x, sr = sf.read(HERE / f'lines/{name}.wav'); P = [p for p in pauses(x, sr) if p[0] > .15 and p[1] < len(x) / sr - .15]; marks = [0.0] + [round((a + b) / 2, 3) for a, b in P] + [len(x) / sr]; out, i = [], 0
    for n in parts: j = i + n if n else len(marks) - 1; out.append([marks[i], marks[min(j, len(marks) - 1)]]); i = j
    lead = [next((q[1] for q in P if abs((q[0] + q[1]) / 2 - a) < .01), 0) for a, _ in out]  # where the voice really starts in each piece
    tail = [next((q[0] for q in P if abs((q[0] + q[1]) / 2 - b) < .01), b) for _, b in out]  # and where it really ends
    return [[max(a, l - .06) if l else a, min(b, e + .2)] for (a, b), l, e in zip(out, lead, tail)]
if __name__ == '__main__':
    L = lambda k: f'{TAKE}/{k}'
    plan = [(1, L('1'), (0,), (1.0,)), (2, L('2'), (2, 0), (1.3, 8.45), (0, 1.5)), (3, L('3a'), (1, 0), (1.1, 4.0)), (3, L('3b'), (0,), (7.4,), (1.3,)), (4, L('4a'), (0,), (.35,)), (4, L('4b'), (1, 1, 0), (4.75, 6.5, 11.1)),
            (5, 'clear_5_4/5', (2, 0), (.5, 6.85)), (6, L('6'), (1, 0), (1.9, 5.1), (.5, 2.5)), (10, 'extra_10_8/10', [[.15, 1.32], [1.84, 3.0], [3.8, 4.88], [5.56, 7.75]], (1.15, 2.84, 4.8, 6.56), (2, 2, 3.5, 2)), (7, L('7'), (1, 1, 0), (2.4, 8.8, 10.6), (0, 1, 1)),
            (8, L('8a'), (2, 0), (.7, 4.2)), (8, L('8b'), (1, 0), (6.5, 9.5)), (9, L('9a'), (1, 1, 1, 0), (.4, 2.5, 3.95, 5.4), (-1, -1, -1, 1)), ('black', L('9b'), (0,), (.45,))]
    cues = []
    for shot, name, parts, at, *louder in plan:
        zero = T.DARK if shot == 'black' else T.START[shot]
        for (a, b), t, db in zip(parts if isinstance(parts, list) else split(name, parts), at, louder[0] if louder else (0,) * len(at)): b = min(b, END.get(name, b)); cues.append({'db': db, 'file': f'lines/{name}.wav', 'part': [round(a, 3), round(b, 3)], 'at': round(zero + t, 3), 'shot': shot, 'local': t, 'ends_local': round(t + b - a, 2)})
    json.dump(cues, open(HERE / 'cues.json', 'w'), indent=1)
    for c, n in zip(cues, cues[1:] + [None]): print(c['shot'], c['local'], 'to', c['ends_local'], c['file'].split('/')[-1], c['part'], '' if n is None or n['at'] >= c['at'] + c['part'][1] - c['part'][0] else 'OVERLAPS THE NEXT')

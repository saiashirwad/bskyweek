"""Cuts a full take into the lines of the script at its longest pauses and checks each piece against the text."""
import difflib, json, re, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, soundfile as sf
import gemini
HERE = Path(__file__).parent; LINES = json.load(open(HERE / 'script.json')); words = lambda t: re.findall(r"[a-z']+", t.lower().replace('’', "'"))
SCHEMA = {'type': 'OBJECT', 'properties': {'words': {'type': 'ARRAY', 'items': {'type': 'OBJECT', 'properties': {'word': {'type': 'STRING'}, 'start_seconds': {'type': 'NUMBER'}}, 'required': ['word', 'start_seconds']}}}, 'required': ['words']}
def pauses(x, sr, floor=-46, least=0.28):
    n = int(.02 * sr); e = 20 * np.log10(np.sqrt(np.add.reduceat(x ** 2, np.arange(0, len(x), n)) / n) + 1e-9); quiet = e < floor; out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            if (j - i) * .02 >= least: out.append((i * .02, j * .02))
            i = j
        else: i += 1
    return out
def heard(path): return gemini.listen(path, 'Transcribe exactly what is said, nothing else.', {'type': 'OBJECT', 'properties': {'text': {'type': 'STRING'}}, 'required': ['text']})['text']
def main(take):
    x, sr = sf.read(HERE / f'takes/{take}.wav'); x = x if x.ndim == 1 else x.mean(1); x = x / np.abs(x).max() * .9; P = pauses(x, sr); marks = [0] + [q for p in P for q in p] + [len(x) / sr]
    speech = [(a, b) for a, b in zip(marks[0::2], marks[1::2]) if b - a > .12]; tmp = HERE / 'takes/parts'; tmp.mkdir(exist_ok=True); files = []
    for i, (a, b) in enumerate(speech): f = tmp / f'{take}_{i:02}.wav'; sf.write(f, x[max(0, int((a - .06) * sr)):int((b + .12) * sr)], sr); files.append(f)
    with ThreadPoolExecutor(6) as pool: said = list(pool.map(heard, files))
    flat = [(w, i) for i, t in enumerate(said) for w in words(t)]; script = [(w, k) for k, t in LINES.items() for w in words(t)]
    m = difflib.SequenceMatcher(None, [w for w, _ in script], [w for w, _ in flat], autojunk=False); hit = {}
    for a, b, n in m.get_matching_blocks():
        for q in range(n): hit.setdefault(script[a + q][1], []).append(flat[b + q][1])
    out = HERE / 'lines' / take; out.mkdir(parents=True, exist_ok=True); report = {}
    for k in LINES:
        parts = sorted(hit.get(k, [])); 
        if not parts: print(k, 'NOT FOUND'); continue
        best = max(set(parts), key=parts.count); lo = min(p for p in parts if parts.count(p) > 1 or p >= best - 3); hi = max(parts); a, b = speech[lo][0], speech[hi][1]
        seg = x[max(0, int((a - .08) * sr)):int((b + .25) * sr)].copy(); f = int(.03 * sr); seg[:f] *= np.linspace(0, 1, f); seg[-f * 4:] *= np.linspace(1, 0, f * 4) ** 2; sf.write(out / f'{k}.wav', seg, sr)
        text = ' '.join(said[i] for i in range(lo, hi + 1)); same = difflib.SequenceMatcher(None, words(text), words(LINES[k])).ratio(); report[k] = {'seconds': round(len(seg) / sr, 2), 'match': round(same, 2), 'pauses': [round(speech[i + 1][0] - speech[i][1], 2) for i in range(lo, hi)], 'heard': text}
        print(f"{take} {k:3} {report[k]['seconds']:5.2f} s match {same:.2f} pauses {report[k]['pauses']} | {text}")
    json.dump(report, open(out / 'report.json', 'w'), indent=1); print(take, 'sum of lines', round(sum(r['seconds'] for r in report.values()), 1), 's')
if __name__ == '__main__':
    for t in sys.argv[1:]: main(t)

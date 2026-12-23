"""Ranks later recordings of one line. choose.py <line> <how many> <neighbour lines of the take>: sameness of the voice (pitch, colour, pace) first, then how it is spoken (Gemini listens)."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, soundfile as sf
import gemini
from cues import TAKE, colour, f0
H = Path(__file__).parent; k, n, near = sys.argv[1], int(sys.argv[2]), sys.argv[3].split(','); tag = sys.argv[4] if len(sys.argv) > 4 else 'extra'; S = json.load(open(H / 'script.json'))
base = np.concatenate([sf.read(H / f'lines/{TAKE}/{q}.wav')[0] for q in near]); sr = 24000; ref = (f0(base, sr), colour(base, sr))
SCHEMA = {'type': 'OBJECT', 'properties': {'same_speaker_and_room_0_10': {'type': 'NUMBER'}, 'human_0_10': {'type': 'NUMBER'}, 'restrained_dread_0_10': {'type': 'NUMBER'}, 'british_0_10': {'type': 'NUMBER'}, 'artefact': {'type': 'STRING'}}, 'required': ['same_speaker_and_room_0_10', 'human_0_10', 'restrained_dread_0_10', 'british_0_10', 'artefact']}
def one(i):
    p = H / f'lines/{tag}_{k}_{i}/{k}.wav'; x, _ = sf.read(p); q = (f0(x, sr), colour(x, sr)); d = abs(np.log2(q[0] / ref[0])) * 12 + abs(np.log2(q[1] / ref[1])) * 3
    pair = Path('/private/var/folders/_f/yb2trsh50c1gv2dpybhtbw7r0000gn/T/opencode') / f'pair_{tag}_{k}_{i}.wav'; sf.write(pair, np.concatenate([base, np.zeros(sr), x]), sr)
    try: r = gemini.listen(pair, f'An elderly British scientist remembers an expedition. The recording ends with the line "{S[k]}", which was recorded later than what comes before the one-second gap. Does this last line sound like the same man on the same day in the same room? How human, how much restrained dread (10 = quietly chilling, 0 = theatrical or flat), how strongly British is it? Any artefact? Be strict, use the whole scale.', SCHEMA)
    except Exception as e: r = {'error': str(e)[:120]}
    return i, round(d, 2), [round(v) for v in q], r
with ThreadPoolExecutor(8) as pool: rows = list(pool.map(one, range(1, n + 1)))
score = lambda r: r[3].get('same_speaker_and_room_0_10', 0) + r[3].get('human_0_10', 0) + r[3].get('restrained_dread_0_10', 0) + .5 * r[3].get('british_0_10', 0) - 1.2 * r[1]
print('reference', [round(v) for v in ref])
for r in sorted(rows, key=lambda r: -score(r)): print(f'{r[0]}: {score(r):.1f}', r[1], r[2], list(r[3].values()))

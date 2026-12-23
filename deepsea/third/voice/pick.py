"""Listens to every reading of every line and ranks them: right words first, then how much it sounds like a real old man remembering."""
import glob, json, os
from concurrent.futures import ThreadPoolExecutor
import gemini
S = json.load(open('script.json'))
SCHEMA = {'type': 'OBJECT', 'properties': {'words_correct': {'type': 'BOOLEAN'}, 'what_is_said': {'type': 'STRING'}, 'human_0_10': {'type': 'NUMBER'}, 'restrained_gravity_0_10': {'type': 'NUMBER'}, 'british_0_10': {'type': 'NUMBER'}, 'artefact': {'type': 'STRING'}}, 'required': ['words_correct', 'what_is_said', 'human_0_10', 'restrained_gravity_0_10', 'british_0_10', 'artefact']}
def one(job):
    take, k = job; p = f'lines/{take}/{k}.wav'
    if not os.path.exists(p): return take, k, None
    q = f'An elderly British scientist remembers an expedition. The script of this clip is: "{S[k]}". Is every word right (ignore punctuation; contractions must match)? How human and unrehearsed does it sound, how restrained and grave (10 = quietly devastating, 0 = theatrical or flat), how strongly British? "artefact": click, cut-off word, robotic sound, or "none". Be strict, use the whole scale.'
    try: return take, k, gemini.listen(p, q, SCHEMA)
    except Exception as e: return take, k, None
takes = [f'Rasalgethi_{i}' for i in range(1, 8)]
with ThreadPoolExecutor(8) as pool: rows = list(pool.map(one, [(t, k) for k in S for t in takes]))
best = {}
for k in S:
    c = [(t, r) for t, q, r in rows if q == k and r]; score = lambda r: (r['words_correct'] * 6) + r['human_0_10'] + r['restrained_gravity_0_10'] + .5 * r['british_0_10'] - (2 if r['artefact'].strip().lower() not in ('none', 'none.', '') else 0)
    c.sort(key=lambda q: -score(q[1])); best[k] = [t for t, _ in c]
    print(k, ' | '.join(f"{t[-1]}:{score(r):.1f}{'' if r['words_correct'] else ' WORDS(' + r['what_is_said'][:40] + ')'}{'' if r['artefact'].strip().lower() in ('none', 'none.', '') else ' [' + r['artefact'][:34] + ']'}" for t, r in c))
json.dump(best, open('ranking.json', 'w'), indent=1)
import collections
tot = collections.Counter(); [tot.update({t: len(v) - i}) for v in best.values() for i, t in enumerate(v)]; print('overall', tot.most_common())

"""Records single lines later on, inside the same lead-in and between the same neighbours, so that they sound like the rest."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import gemini, takes
S = takes.LINES; order = list(S); keys = sys.argv[1].split(','); n = int(sys.argv[2]); tag = sys.argv[3] if len(sys.argv) > 3 else 'extra'
def one(job):
    k, i = job; at = order.index(k); near = [S[q] for q in order[max(0, at - 2):at + 2]]
    path = takes.OUT / f'{tag}_{k}_{i}.wav'
    try: return path.stem, gemini.speak(takes.TONE + takes.LEAD + '\n\n[long pause]\n\n' + '\n\n[long pause]\n\n'.join(near), 'Rasalgethi', path, language='en-GB')
    except Exception as e: return path.stem, str(e)[:160]
with ThreadPoolExecutor(4) as pool: print(list(pool.map(one, [(k, i) for k in keys for i in range(1, n + 1)])))

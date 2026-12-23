import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import gemini
from audition import ASK, SCHEMA
OUT = Path(__file__).parent / 'auditions'; S = json.load(open(Path(__file__).parent / 'script.json')); FULL = '\n\n'.join(S.values())
SHORT = 'In a very strong, old-fashioned upper-class English accent (Received Pronunciation), low, quiet, dry and unhurried, like an elderly British scientist giving testimony, say: '
def one(job):
    voice, kind = job; path = OUT / f'full_{voice}_{kind}.wav'
    try:
        s = gemini.speak(SHORT + FULL if kind == 'prefix' else FULL, voice, path) if kind == 'prefix' else None
        return path.stem, s, gemini.listen(path, ASK, SCHEMA)
    except Exception as e: return path.stem, 0, str(e)[:200]
with ThreadPoolExecutor(4) as pool: rows = list(pool.map(one, [(v, 'prefix') for v in ('Rasalgethi', 'Charon', 'Iapetus', 'Sadaltager', 'Schedar', 'Orus')]))
for name, s, r in rows: print(f'{name:26} {s:5.1f} s', r if isinstance(r, str) else f"British {r['british_strength_0_10']} gravitas {r['gravitas_0_10']} natural {r['natural_0_10']} theatrical {r['theatrical_0_10']} | {r['sounds_like'][:80]} | problems: {r['problems'][:140]} | begins: {r['transcript'][:60]!r}")

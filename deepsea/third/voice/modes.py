from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import gemini
from audition import ASK, SCHEMA, TEXT
OUT = Path(__file__).parent / 'auditions'
SYSTEM = 'You are the voice of an elderly British scientist giving testimony. Speak in a very strong upper-class English accent (Received Pronunciation, non-rhotic, crisp consonants). Low, quiet, close to the microphone, dry, slow, with real pauses. Grave but restrained, never theatrical. Speak only the text you are given.'
def one(job):
    name, voice, k = job; path = OUT / f'mode_{name}_{voice}.wav'
    try: s = gemini.speak(k.pop('text', TEXT), voice, path, **k); return path.stem, s, gemini.listen(path, ASK, SCHEMA)
    except Exception as e: return path.stem, 0, str(e)[:260]
jobs = [('system', 'Charon', dict(system=SYSTEM)), ('lang', 'Charon', dict(language='en-GB')), ('both', 'Charon', dict(system=SYSTEM, language='en-GB')),
        ('tag', 'Charon', dict(language='en-GB', text='[slowly, low and grave, very strong upper-class British accent] ' + TEXT)),
        ('langS', 'Sadaltager', dict(language='en-GB')), ('langR', 'Rasalgethi', dict(language='en-GB')), ('langI', 'Iapetus', dict(language='en-GB')),
        ('pro', 'Sadaltager', dict(model='gemini-2.5-pro-preview-tts', text='In a very strong, old-fashioned upper-class English accent, low, quiet, dry and restrained, like an elderly British scientist giving testimony, say: ' + TEXT))]
with ThreadPoolExecutor(4) as pool: rows = list(pool.map(one, jobs))
for name, s, r in rows: print(f'{name:22} {s:5.1f} s', r if isinstance(r, str) else f"British {r['british_strength_0_10']} gravitas {r['gravitas_0_10']} natural {r['natural_0_10']} theatrical {r['theatrical_0_10']} | {r['accent'][:50]} | {r['sounds_like'][:70]} | problems: {r['problems'][:120]} | begins {r['transcript'][:40]!r}")

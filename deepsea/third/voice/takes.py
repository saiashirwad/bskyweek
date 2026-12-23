"""Records the whole narration in one go, so that it sounds like one person on one afternoon. The spoken lead-in sets the tone and is cut off."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import gemini
HERE = Path(__file__).parent; OUT = HERE / 'takes'; LINES = json.load(open(HERE / 'script.json'))
TONE = '[An elderly English professor, very strong old-fashioned Received Pronunciation, BBC archive interview. Plain, quiet, dry, matter-of-fact, unhurried. He is not performing. He is remembering.] '
LEAD = "My name is Edmund Hale. I was the geologist on the second survey. I am eighty-one years old now, and I have been asked to say, as plainly as I can, what we found. I shall try not to embroider it."
SCHEMA = {'type': 'OBJECT', 'properties': {'accent': {'type': 'STRING'}, 'british_strength_0_10': {'type': 'NUMBER'}, 'gravitas_0_10': {'type': 'NUMBER'}, 'natural_0_10': {'type': 'NUMBER'}, 'theatrical_0_10': {'type': 'NUMBER'}, 'consistent_voice': {'type': 'BOOLEAN'}, 'missing_or_changed_words': {'type': 'STRING'}, 'problems': {'type': 'STRING'}}, 'required': ['accent', 'british_strength_0_10', 'gravitas_0_10', 'natural_0_10', 'theatrical_0_10', 'consistent_voice', 'missing_or_changed_words', 'problems']}
def text(): return TONE + LEAD + '\n\n[long pause]\n\n' + '\n\n[long pause]\n\n'.join(LINES.values())
ASK = 'You are a strict British casting director and dialect coach. This is a full recording for a serious, restrained science fiction film. Judge the exact accent, how strongly British it is, gravitas, how natural and human it sounds, how theatrical it is (0 = a real person remembering, 10 = trailer voice). Say whether it is the same consistent voice throughout. Compare with this script and list missing or changed words, or "none": ' + LEAD + ' ' + ' '.join(LINES.values()) + ' In "problems" name wrong vowels, American sounds, odd stress and artefacts with their time, or "none". Use the whole scale.'
def one(job):
    voice, k = job; path = OUT / f'{voice}_{k}.wav'
    try: s = gemini.speak(text(), voice, path, language='en-GB'); return path.stem, s, gemini.listen(path, ASK, SCHEMA)
    except Exception as e: return path.stem, 0, str(e)[:240]
if __name__ == '__main__':
    voices, n = sys.argv[1].split(','), int(sys.argv[2])
    with ThreadPoolExecutor(5) as pool: rows = list(pool.map(one, [(v, k) for v in voices for k in range(int(sys.argv[3]) if len(sys.argv) > 3 else 1, (int(sys.argv[3]) if len(sys.argv) > 3 else 1) + n)]))
    ok = [r for r in rows if isinstance(r[2], dict)]; json.dump({r[0]: r[2] | {'seconds': r[1]} for r in ok}, open(OUT / 'scores.json', 'w'), indent=1)
    for name, s, r in sorted(rows, key=lambda q: -(q[2]['british_strength_0_10'] + q[2]['gravitas_0_10'] + 1.5 * q[2]['natural_0_10'] - q[2]['theatrical_0_10']) if isinstance(q[2], dict) else 99):
        print(f'{name:16} {s:5.1f} s', r if isinstance(r, str) else f"British {r['british_strength_0_10']} gravitas {r['gravitas_0_10']} natural {r['natural_0_10']} theatrical {r['theatrical_0_10']} same voice {r['consistent_voice']} | missing: {r['missing_or_changed_words'][:90]} | problems: {r['problems'][:150]}")

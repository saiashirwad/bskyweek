import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from gemini import listen, speak
OUT = Path(__file__).parent / 'auditions'; OUT.mkdir(exist_ok=True)
STYLE = '''Performance notes. The speaker is a British field scientist of about sixty, giving testimony years after an expedition that went wrong.
Accent: very strong, unmistakable upper-class English Received Pronunciation, as in a classic BBC documentary. Non-rhotic, crisp consonants, long English vowels. Never American, never mid-Atlantic.
Delivery: low, quiet, close to the microphone, dry understatement. Slow, with real pauses between sentences. Grave, never theatrical, never like a film trailer.
Read only the words after TRANSCRIPT.

TRANSCRIPT:
'''
TEXT = 'It was alive. And on its back, somebody had built a city. ... It knew that we were there. One by one, it put out its lights. We thought it was afraid of us. ... They hadn\'t lost the light. They had put it out.'
SCHEMA = {'type': 'OBJECT', 'properties': {'transcript': {'type': 'STRING'}, 'accent': {'type': 'STRING'}, 'british_strength_0_10': {'type': 'NUMBER'}, 'gravitas_0_10': {'type': 'NUMBER'}, 'natural_0_10': {'type': 'NUMBER'}, 'theatrical_0_10': {'type': 'NUMBER'}, 'sounds_like': {'type': 'STRING'}, 'problems': {'type': 'STRING'}}, 'required': ['transcript', 'accent', 'british_strength_0_10', 'gravitas_0_10', 'natural_0_10', 'theatrical_0_10', 'sounds_like', 'problems']}
ASK = 'You are a strict British casting director and dialect coach choosing the narrator of a serious science fiction film. Describe the exact accent (country and region), how strongly British it is, the gravitas, how natural and human it sounds, and how theatrical it is (0 = restrained, 10 = trailer voice). In "sounds_like" give age, sex and character in ten words. In "problems" name wrong vowels, American sounds, odd stress, artefacts, or "none". Be critical and use the whole scale.'
VOICES = [(v, m) for m in ('gemini-3.8-flash-tts', 'gemini-2.5-pro-preview-tts') for v in ('Charon', 'Algenib', 'Iapetus', 'Rasalgethi', 'Schedar', 'Gacrux', 'Sadaltager', 'Vindemiatrix')]
def one(job):
    voice, model = job; path = OUT / f'{voice}_{"38" if "3.8" in model else "25pro"}.wav'
    try: seconds = speak(STYLE + TEXT, voice, path, model); return path.stem, seconds, listen(path, ASK, SCHEMA)
    except Exception as e: return path.stem, 0, str(e)[:200]
if __name__ != "__main__": VOICES = []
with ThreadPoolExecutor(4) as pool: rows = list(pool.map(one, VOICES))
for name, s, r in sorted(rows, key=lambda q: -(q[2]['british_strength_0_10'] + q[2]['gravitas_0_10'] + q[2]['natural_0_10'] - .5 * q[2]['theatrical_0_10']) if isinstance(q[2], dict) else 99):
    print(f'{name:20} {s:5.1f} s', r if isinstance(r, str) else f"British {r['british_strength_0_10']} gravitas {r['gravitas_0_10']} natural {r['natural_0_10']} theatrical {r['theatrical_0_10']} | {r['accent'][:60]} | {r['sounds_like'][:80]} | problems: {r['problems'][:110]}")

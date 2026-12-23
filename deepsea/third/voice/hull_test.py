"""Which real recordings, slowed down, sound like the hull of a sub under pressure? Each candidate is heard on its own, without being told what it should be."""
import sys, json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, soundfile as sf
sys.path[:0] = [str(Path('..').resolve()), str(Path('../../edit/sound').resolve())]
from studio import ORCHESTRA, NOAA, SR, Tape
import gemini
from cut import pauses
x, sr = sf.read('lines/Rasalgethi_3/3a.wav'); print('pauses in 3a', [(round(a, 2), round(b, 2)) for a, b in pauses(x, sr)])
S = {'type': 'STRING'}; SCHEMA = {'type': 'OBJECT', 'properties': {'what_it_sounds_like': S, 'submarine_hull_creak_0_10': {'type': 'NUMBER'}, 'huge_and_heavy_0_10': {'type': 'NUMBER'}, 'unpleasant_or_musical_0_10': {'type': 'NUMBER'}}, 'required': ['what_it_sounds_like', 'submarine_hull_creak_0_10', 'huge_and_heavy_0_10', 'unpleasant_or_musical_0_10']}
C = {'scrape1_.22': ('gong_scrape_1.wav', .22, (0, 1.2)), 'scrape1_.35': ('gong_scrape_1.wav', .35, (0, 1.6)), 'scrape3_.18': ('gong_scrape_3.wav', .18, (0, 1.0)), 'scrape2_.25': ('gong_scrape_2.wav', .25, (0, 1.2)), 'gongscrape_.5': ('gongscrape_pp.wav', .5, (0, 2.2)), 'gongscrape_.32': ('gongscrape_pp.wav', .32, (0, 1.6)), 'brick_.3': ('brick_scrape.wav', .3, (0, 1.2)), 'brick2_.35': ('brick_scrape2.wav', .35, (0, 1.4)), 'rub2_1.6': ('bassdrum_rub2_v1.wav', 1.6, (.2, 3.5)), 'rub4_1.4': ('bassdrum_rub4_v1.wav', 1.4, (.2, 4.5))}
def make(k):
    f, speed, src = C[k]; n = (src[1] - src[0]) / speed; t = Tape(n + 3, seed=2); t.clip(ORCHESTRA + f, src, .3, [(.3, -70), (.3 + .12 * n, -22), (.3 + .55 * n, -26), (.3 + n, -70)], speed=speed, lo=70, hi=2600, send=.8, pan=.5); p = f'/private/var/folders/_f/yb2trsh50c1gv2dpybhtbw7r0000gn/T/opencode/hull_{k}.wav'; t.master(p, lufs_gain_db=0, mute=None, fade=.5) if False else t.master(p); return p
def one(k):
    try: return k, gemini.listen(make(k), 'What do you hear in this short clip, plainly? Then rate: how much is it like the metal hull of a submarine creaking under the pressure of the deep sea, how huge and heavy is the thing that makes the sound, and how unpleasant or musical (like an instrument) is it?', SCHEMA)
    except Exception as e: return k, {'error': str(e)[:200]}
with ThreadPoolExecutor(5) as pool:
    for k, r in pool.map(one, C): print(k, list(r.values()))

"""The sound of "Dark Water". usage: python sound.py out.wav [--no-voice]

One old man's voice, close and dry, over the deep. The music has three stages: before the lamp there is only pressure and one low
call that nobody understands. When the lamp wakes, a chord opens for the first time, and it grows until the whole city sings. From
the sealed windows on, the same chord loses its light, note by note. At the end only the ground is left, and it moves.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, resample_poly

HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parent / 'edit/sound')]
import timeline as T  # noqa: E402
from studio import NOAA, ORCHESTRA, SR, Shot, Tape, band, level, smooth  # noqa: E402

CUES = json.load(open(HERE / 'voice/cues.json'))  # [{"file": ..., "at": seconds in the film, "part": [from, to] seconds in the file}]


# ------------------------------------------------------------------ the voice
# Two readings have a tick of the lips before the first word, as loud as the loudest syllable. Everything before this second is muted.
TICK = {'lines/extra_10_8/10.wav': .15, 'lines/extra_8a_8/8a.wav': .145}


def narration(n):
    out, active = np.zeros(n), np.zeros(n)
    for c in CUES:
        x, sr = sf.read(HERE / 'voice' / c['file']); x = x if x.ndim == 1 else x.mean(1)
        if c.get('part'): x = x[int(c['part'][0] * sr):int(c['part'][1] * sr)]
        if c['file'] in TICK and c['part'][0] == 0: k = int(TICK[c['file']] * sr); x[:k] = 0; x[k:k + sr // 125] *= np.linspace(0, 1, sr // 125)
        x = resample_poly(x, SR, sr); f = int(.025 * SR); x[:f] *= np.linspace(0, 1, f); x[-4 * f:] *= np.linspace(1, 0, 4 * f) ** 2
        x = x / (np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2)) + 1e-9) * 10 ** (c.get('db', 0) / 20); a = int(c['at'] * SR); m = min(len(x), n - a); out[a:a + m] += x[:m]; active[max(0, a - int(.25 * SR)):a + m + int(.35 * SR)] = 1
    x = band(out[:, None], lo=62)[:, 0]
    x = x + .55 * band(x[:, None], lo=80, hi=190)[:, 0] + .16 * band(x[:, None], lo=2600, hi=7500)[:, 0]  # chest, and a little air
    x = x - .3 * band(x[:, None], lo=2350, hi=3300)[:, 0]  # takes a slight sharpness off the consonants
    e = np.sqrt(smooth(x ** 2, .05) + 1e-9); g = np.minimum(1, (e / 1.0) ** -.38); slow = np.sqrt(np.maximum(smooth(x ** 2, .45), 0) + 1e-9); ride = np.where(slow > .12, np.clip((.85 / np.maximum(slow, .12)) ** .5, 1, 1.6), 1); x = x * smooth(g, .03) * smooth(ride, .3)                    # evens it out gently
    t = np.arange(int(.5 * SR)) / SR; rng = np.random.default_rng(3); room = np.stack([band((rng.standard_normal(len(t)) * 10 ** (-3 * t / .32))[:, None], lo=180, hi=4200)[:, 0] for _ in range(2)], 1); room /= np.sqrt((room ** 2).sum(0)); room = np.pad(room, ((int(.011 * SR), 0), (0, 0)))
    wet = np.stack([fftconvolve(x, room[:, c])[:n] for c in (0, 1)], 1); return x[:, None] * np.array([1, 1]) + .13 * wet, np.clip(smooth(active, .35), 0, 1)


# ------------------------------------------------------------------ the deep
def deep(s, a, b, db=-44):
    for i in range(int(np.ceil((b - a) / 4.8))):
        at = a + i * 4.8; s.clip(NOAA + 'challenger_deep_x10.wav', (0.2, 5.8), at, [(at, db - 5), (at + .8, db), (at + 4.8, db), (at + 5.6, db - 5)], hi=1100, send=.25)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (110, 110 + b - a), a, [(a, -70), (a + 1.5, db + 9), (b - 1.5, db + 9), (b, -70)], hi=140, send=.2)


def call(s, at, db=-26, low=1.0):
    """The animal: an iceberg singing on the seabed and a real blue whale, slowed down until they are one voice."""
    s.clip(NOAA + 'iceberg_tremor.wav', (5.0, 12.5), at, [(at, -70), (at + 1.6, db), (at + 4.2, db - 2), (at + 8.4, -70)], speed=.86 * low, lo=26, hi=380, send=.7, pan=.45)
    s.clip(NOAA + 'blue_s_pacific_10x.wav', (2.6, 6.4), at + .7, [(at + .7, -70), (at + 2.4, db - 7), (at + 5.0, db - 10), (at + 7.8, -70)], speed=.5 * low, lo=50, hi=340, send=.95, pan=.58)


def boom(s, at, db=-13, speed=.75): s.hit(ORCHESTRA + 'bdrum_f_1.wav', at, db, speed=speed, hi=230, send=.7)
def swell(s, at, peak, end, notes, db=-33, section='cellos', send=.65, dark=None):
    for i, m in enumerate(notes): s.play(section, m, [(at + .15 * i, -70), (peak, db), (peak + (end - peak) * .4, db - 2), (end, -70)], send=send, **({'dark': dark} if dark else {}))


def gong(s, t, db, speed, hi=1900, pan=.5, ring=6, send=.8): s.hit(ORCHESTRA + 'gongHit_p.wav', t, db, speed=speed, hi=hi, send=send, pan=pan, ring=ring)


def heart(s, t, db, size=1.0, pan=.5):
    """The heart of the animal, two heavy strokes. We hear it for the first time after the words "It was alive". It slows down while the lights go out, as the heart of a
    diving whale does, and stops. The very last sound of the film is the same heart, only very much larger."""
    for i, (gap, less, high) in enumerate(((0, 0, 1), (.46 * size, 3.5, 1.13))): s.hit(ORCHESTRA + 'bdrum_mp_1.wav', t + gap, db - less, speed=.54 * high, hi=210, send=.55, pan=pan)


def hull(s, *at):
    """Steel under the pressure of the deep. (second, level, left to right, which)"""
    for t, db, pan, k in at:
        f, speed, src = (('bassdrum_rub2_v1.wav', 1.6, (.2, 3.5)), ('brick_scrape2.wav', .35, (0, 1.4)), ('gongscrape_pp.wav', .5, (0, 2.2)))[k]; n = (src[1] - src[0]) / speed
        s.clip(ORCHESTRA + f, src, t, [(t, -70), (t + .14 * n, db), (t + .55 * n, db - 4), (t + n, -70)], speed=speed, lo=70, hi=2400, send=.85, pan=pan)


def bubbles(s, *at):
    """The sub itself: a little air that escapes. (second, level, left to right)"""
    for i, (t, db, pan) in enumerate(at): f = ('bubbles.wav', 'bubbles2.wav', 'bubbles4.wav')[i % 3]; s.clip(ORCHESTRA + f, (.2, 2.0), t, [(t, -70), (t + .5, db), (t + 1.6, db - 3), (t + 2.5, -70)], speed=.72, lo=120, hi=1500, send=.5, pan=pan)


def world(s, n):
    """An ocean without land: water, a very low note, and one cold line far above it."""
    s.noise([(-.5, -46), (1.5, -36), (3.2, -42), (5.4, -34), (7.4, -36), (n - .5, -26), (n + .1, -70)], 90, 900, send=.3, grain=.5)
    s.noise([(-.5, -56), (2.6, -46), (4.6, -52), (6.8, -45), (n - .4, -40), (n + .2, -70)], 900, 4200, send=.35, grain=.7)
    s.play('basses', 26, [(-.5, -70), (3, -31), (7.6, -28), (n + 1.5, -34), (n + 4, -70)], dark=420); s.play('organ', 38, [(1, -70), (4.5, -42), (8.4, -38), (n + 3, -70)])
    s.play('violins', 81, [(2.5, -70), (5.5, -46), (n - .4, -42), (n + 2.5, -70)], send=.9); boom(s, n + .02, -11)  # the surface closes over us
    bubbles(s, (3.1, -33, .38), (4.4, -34, .38), (5.9, -37, .4), (n - .7, -29, .5))


def mountain(s, n):
    """Nothing but pressure, until it moves."""
    s.play('basses', 25, [(.2, -70), (3, -32), (6.2, -30), (8, -24), (n - .6, -30), (n + 1, -70)], dark=380)
    s.clip(ORCHESTRA + 'bdrum_roll_quieter.wav', (.5, 7), 4.2, [(4.2, -70), (6.0, -34), (7.2, -21), (9.4, -32), (10.6, -70)], hi=420, send=.55)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (80, 91), 6.2, [(6.2, -70), (7.2, -19), (9.2, -24), (11.4, -36), (13.5, -70)], hi=420, send=.6)
    s.clip(ORCHESTRA + 'bassdrum_rub3_v1.wav', (.6, 7.4), 6.1, [(6.1, -70), (7.2, -21), (9.0, -24), (n + .4, -34), (n + 2.4, -70)], speed=.8, lo=40, hi=900, send=.7)
    boom(s, 6.5, -7, .66); s.noise([(6.4, -70), (7.8, -37), (10, -41), (12.5, -70)], 260, 2600, send=.4); bubbles(s, (1.0, -41, .3), (4.6, -42, .35)); hull(s, (4.85, -30, .36, 0))


def alive(s, n):
    """The call, and under it the first two notes of a chord that isn't complete yet."""
    call(s, .4, -24); swell(s, 1, 6.5, n - 1, (38, 45), -33, 'cellos'); swell(s, 5, n - 4, n + .8, (50, 57), -35, 'violas'); s.play('horns', 50, [(7.5, -70), (n - 2.5, -34), (n + 1, -70)], send=.7)
    s.play('basses', 26, [(.6, -70), (4, -30), (n - 2, -28), (n + 1.2, -70)], dark=420); [heart(s, t, db) for t, db in ((2.15, -15), (4.35, -17), (6.55, -16), (8.8, -17), (11.05, -16), (13.35, -16))]; hull(s, (6.75, -36, .44, 0)); s.play('violins_trem', 74, [(8, -70), (n - 2, -44), (n + 1, -70)], send=.85); bubbles(s, (.3, -38, .48), (7.5, -41, .42))


def lights(s, n):
    """It puts out its lights: one overtone after another, each a little lower. Then nothing at all."""
    s.play('basses', 26, [(.2, -70), (3, -33), (7, -33), (10.6, -40), (11.6, -70)], dark=380); call(s, 1.4, -31); [heart(s, t, db) for t, db in ((1.86, -16), (4.35, -16), (7.2, -16), (10.65, -18))]  # slower and slower, and the last one is alone in the dark
    for i, (t, v) in enumerate(((6.0, 2.02), (6.6, 1.8), (7.05, 1.7), (7.6, 1.52), (8.0, 1.35), (8.5, 1.2), (8.9, 1.14), (9.4, 1.02), (9.9, .9), (10.5, .8), (11.2, .68))): gong(s, t, -34 - .7 * i, v, 2600, .5 + .34 * (-1) ** i * (i / 11), 2.6, .92)


def lamp(s, n):
    """The beam, the face, and then the first warm sound of the film."""
    s.play('basses', 26, [(0, -70), (3, -36), (7.4, -33), (9, -70)], dark=380); s.play('violins', 86, [(2, -70), (6, -48), (8.2, -44), (9.4, -70)], send=.92)
    for t, v, db in ((8.2, .51, -11), (9.2, .57, -16), (9.9, .64, -17), (10.4, .68, -18), (10.8, .76, -19), (11.15, .85, -20), (11.45, .9, -21), (11.75, 1.01, -22)): gong(s, t, db, v, 1700, pan=.72 - .12 * (t - 8.2), ring=8); gong(s, t + .01, db - 17, v * 2, 2400, pan=.72 - .12 * (t - 8.2), ring=4, send=.95)
    s.clip(ORCHESTRA + 'susCymb1-bow-2.wav', (.2, 5), 7.9, [(7.9, -70), (8.6, -43), (10.2, -40), (n, -52), (n + .6, -70)], speed=.7, hi=2600, send=.9)
    for sec, m, a, db in (('cellos', 46, 8.3, -31), ('cellos', 53, 9.0, -32), ('violas', 62, 9.8, -33), ('horns', 58, 10.3, -34), ('violas', 65, 10.9, -34)): s.play(sec, m, [(a, -70), (a + 1.8, db), (n + .6, db + 1), (n + 3, -70)], send=.7)


def city(s, n):
    """B flat major with everything in it, slow and enormous. It reaches its height when the last districts light up."""
    for sec, m, late, db in (('basses', 34, 0, -24), ('tuba', 34, .2, -28), ('organ', 41, 0, -32), ('cellos', 46, .2, -26), ('cellos', 53, .5, -26), ('horns', 53, 1.0, -27), ('horns', 57, 1.6, -28), ('violas', 62, 1.2, -28), ('violas', 65, 2.0, -29), ('violins_full', 69, 2.6, -29), ('violins_full', 74, 3.4, -30), ('violins_full', 81, 4.2, -33)):
        s.play(sec, m, [(.1 + late, -70), (3.2 + late * .6, db - 7), (8.6, db), (n - .3, db - 2), (n + 1.0, db - 14), (n + 2.4, -70)], send=.65)
    s.clip(ORCHESTRA + 'susCymb1-bow-1.wav', (.4, 8.4), 1.4, [(1.4, -70), (6.4, -42), (8.8, -36), (n + .4, -70)], send=.9); boom(s, .05, -13, .8); boom(s, 8.5, -9, .7)
    for i, t in enumerate((1.4, 2.7, 3.85, 4.85, 5.7, 6.4, 7.0, 7.5, 7.95)): s.hit(ORCHESTRA + 'bdrum_mp_1.wav', t, -21 + .9 * i, speed=.62 + .012 * i, hi=170, send=.75, pan=.5 + .22 * (-1) ** i * (i + 2) / 11)
    s.clip(ORCHESTRA + 'gong_roll_long_ff.wav', (2.6, 8.4), 1.0, [(1.0, -70), (3.5, -40), (6.6, -31), (8.6, -26), (n + .4, -40), (n + 1.6, -70)], speed=.72, lo=70, hi=1500, send=.85)


def home(s, n):
    """What it was like to live here. The big chord thins out into something almost tender: a slow line for one section at a time, and lamps that touch each other."""
    for sec, m, db in (('basses', 34, -31), ('cellos', 46, -33), ('cellos', 53, -35), ('violas', 62, -37)): s.play(sec, m, [(-.4, -70), (1.6, db), (n - 1.4, db), (n + 1.6, -70)], send=.72)
    for (a, b, m), db in zip(((.2, 2.9, 74), (2.4, 5.0, 77), (4.5, 7.0, 72), (6.5, n + 1.4, 69)), (-35, -34, -35, -36)): s.play('violins', m, [(a, -70), (a + .9, db), (b - .8, db - 1), (b, -70)], send=.88)
    for i, (t, v) in enumerate(((1.1, 1.52), (2.3, 2.02), (3.0, 1.8), (4.4, 1.36), (5.6, 2.02), (6.3, 1.7), (7.5, 1.52))): gong(s, t, -31 - (i % 3), v / 2, 1500, .3 + .4 * ((i * .37) % 1), 4, .94)


def sealed(s, n):
    """The chord goes on, but the light has gone out of it: the third falls, and the top disappears."""
    for sec, m, end, db in (('cellos', 46, n + .5, -32), ('cellos', 53, 9, -34), ('violas', 61, n - 1.5, -34), ('violins', 69, 5.5, -40)): s.play(sec, m, [(.2, -70), (2.6, db), (end - 2.5, db - 1), (end, -70)], send=.7)
    s.play('basses', 33, [(.5, -70), (4, -31), (n - 2, -30), (n + .6, -70)], dark=420); boom(s, 9.1, -12, .72)
    s.clip(ORCHESTRA + 'brick_scrape.wav', (0, 2.2), 8.7, [(8.7, -70), (9.3, -37), (10.6, -70)], speed=.55, lo=60, hi=1500, send=.75); hull(s, (4.5, -31, .6, 2)); s.play('violins_trem', 68, [(8.6, -70), (n - 1.2, -42), (n + .4, -70)], send=.85)


def hiding(s, n):
    """One dissonance, very quiet, and the tone of the lamp from inside the stone."""
    s.play('basses', 25, [(.2, -70), (4, -31), (n - 2.5, -28), (n + .2, -70)], dark=380); swell(s, 1, 6, n + .2, (49, 50), -37, 'cellos_trem'); s.play('violas_trem', 61, [(5, -70), (n - 3, -39), (n + .2, -70)], send=.7)
    for t, v, db in ((9.5, .51, -17), (11.2, .54, -20), (12.1, .48, -21)): gong(s, t, db, v, 1500, .42, 6, .88); gong(s, t + .01, db - 15, v * 2, 2800, .42, 4, .95)
    s.play('organ', 37, [(8, -70), (n - 1.5, -38), (n + .3, -70)]); hull(s, (7.6, -31, .58, 1))


def ground(s, n):
    """Only the voice. Then sand. Then the ground: under everything the real Bloop, the sound from the deep Pacific that nobody could explain in 1997, slowed down
    until it is a groan. The animal has seen it too, and for the first time it calls out in fear. Everything ends with the picture."""
    s.noise([(5.7, -70), (6.3, -43), (7.6, -36), (9.5, -31), (n - .1, -24), (n, -70)], 300, 3800, send=.4, grain=.8)  # silt running off
    s.clip(NOAA + 'bloop_16x.wav', (1.2, 5.6), 6.4, [(6.4, -70), (7.2, -24), (9.0, -18), (11.0, -20), (n - .05, -17), (n, -70)], speed=.52, lo=38, hi=900, send=.6, pan=.46)
    s.clip(NOAA + 'bloop_16x.wav', (2.0, 4.6), 9.6, [(9.6, -70), (10.8, -23), (n - .05, -13), (n, -70)], speed=.68, lo=60, hi=1300, send=.55, pan=.56)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (258.2, 268), 6.3, [(6.3, -70), (7.4, -23), (n - 2.6, -18), (n - .1, -13), (n, -70)], hi=420, send=.5)
    s.clip(NOAA + 'volcanic_tremor_16x.wav', (28, 36), 6.6, [(6.6, -70), (9, -27), (n - .1, -17), (n, -70)], speed=.6, hi=700, send=.45)
    s.clip(ORCHESTRA + 'bdrum_roll_long1.wav', (1, 8), 7.6, [(7.6, -70), (10, -24), (n - .1, -12), (n, -70)], hi=420, send=.45)
    s.clip(ORCHESTRA + 'bassdrum_rub3_v1.wav', (.6, 6.2), 6.7, [(6.7, -70), (8.2, -20), (10, -19), (n - .05, -15), (n, -70)], speed=.86, lo=45, hi=1100, send=.6, pan=.42)
    s.clip(ORCHESTRA + 'gong_roll_long_f.wav', (3.2, 8.3), n - 6.2, [(n - 6.2, -70), (n - 3.5, -31), (n - 1.2, -22), (n - .05, -15), (n, -70)], speed=.82, lo=90, hi=3000, send=.6)
    for at, db in ((7.5, -21), (10.3, -19)): s.clip(NOAA + 'iceberg_tremor.wav', (5.0, 9.2), at, [(at, -70), (at + .5, db), (at + 1.5, db - 3), (at + 2.6, -70)], speed=1.55, lo=60, hi=1100, send=.85, pan=.52); s.clip(NOAA + 'blue_s_pacific_10x.wav', (2.6, 5.6), at + .1, [(at + .1, -70), (at + .8, db - 3), (at + 2.0, db - 7), (at + 2.6, -70)], speed=1.12, lo=90, hi=1200, send=.95, pan=.58)
    for sec, m, db in (('basses', 25, -24), ('tuba', 37, -27), ('trombones', 38, -28), ('trombones', 44, -29), ('cellos_trem', 37, -28), ('violas_trem', 50, -31), ('violins_trem', 63, -34), ('violins_trem', 74, -36)): s.play(sec, m, [(7.0, -70), (9.8, db - 12), (n - .1, db + 4), (n, -70)], send=.5)
    boom(s, 6.6, -8, .6); boom(s, 9.0, -8, .58); boom(s, 10.8, -7, .57); boom(s, n - 1.1, -5, .56)
    for t, db in ((7.4, -15), (8.7, -14), (9.85, -13), (10.85, -12), (11.7, -11), (12.4, -10)): heart(s, t, db, .8, .53)  # the animal is afraid
    blow(s, n + 2.8)


def blow(s, at):
    """After the last word: a heart, but not the one we know. It is awake. Two strokes, and between them only breath and the steel around us."""
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', at, -5, speed=.34, hi=75, send=.4); boom(s, at, -4, .5); s.hit(ORCHESTRA + 'bdrum_f_1.wav', at + .012, -7, speed=.92, hi=2600, send=.9); s.hit(ORCHESTRA + 'gong_hit_mp.wav', at + .02, -13, speed=.42, hi=1500, send=.9, ring=4.2); s.hit(ORCHESTRA + 'gong_hit_mp.wav', at + .03, -19, speed=.71, hi=2600, send=.95, ring=3)
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', at + 1.25, -8, speed=.4, hi=90, send=.4); boom(s, at + 1.25, -7, .57); s.hit(ORCHESTRA + 'bdrum_f_1.wav', at + 1.262, -12, speed=1.02, hi=1900, send=.9)
    s.clip(NOAA + 'bloop_16x.wav', (1.4, 3.8), at + .02, [(at + .02, -40), (at + .12, -14), (at + 1.4, -21), (at + 3.0, -31), (at + 4.2, -70)], speed=.55, lo=45, hi=1400, send=.9)
    s.clip(ORCHESTRA + 'gongscrape_pp.wav', (0, 2.2), at + .2, [(at + .2, -70), (at + .5, -25), (at + 1.8, -31), (at + 3.4, -70)], speed=.55, lo=90, hi=2400, send=.95, pan=.6)
    s.clip(ORCHESTRA + 'bassdrum_rub3_v1.wav', (2.0, 5.0), at + .7, [(at + .7, -70), (at + 1.8, -25), (at + 3.0, -33), (at + 4.0, -70)], speed=.7, lo=40, hi=800, send=.9, pan=.4)


PARTS = {1: world, 2: mountain, 3: alive, 4: lights, 5: lamp, 6: city, 10: home, 7: sealed, 8: hiding, 9: ground}


def small_speakers(music):
    """Phones play nothing below about 250 Hz, and there the biggest moments of the film would be quieter than the narrator. This adds the overtones of the deepest notes, as loud as
    the bass itself is at every moment, so that the ear completes the note that is missing. Only where the ground or the animal moves."""
    n = len(music); t = np.arange(n) / SR; low = band(music.mean(1)[:, None], lo=28, hi=175)[:, 0]; e = np.sqrt(np.maximum(smooth(low ** 2, .035), 0)) + 1e-5; x = np.tanh(2.4 * low / e + .4) * e; h = band(x[:, None], lo=230, hi=1900)[:, 0]
    a = np.zeros(n)
    for k, b, c, much in ((2, 6.2, 10.0, 1.5), (3, 1.9, 14, 1.2), (4, 1.6, 12.7, 1.3), (5, 8.0, 9.6, .6), (6, 1.2, 10.2, .4), (7, 8.9, 10.2, .8), (9, 6.4, 13.0, .95), (9, 15.7, 19.5, 1.7)): z = T.START[k]; a = np.maximum(a, much * ((t > z + b) & (t < z + c)))
    soft = smooth(((t > T.START[5] + 7.9) & (t < T.START[6] + 11)).astype(float), .5)  # the brass is a little sharp there on small speakers
    return music + (smooth(a, .12) * h * AIR)[:, None] - .3 * soft[:, None] * band(music, lo=2250, hi=3500)


def make_room(music, v, gap=10.5, most=11):
    """Takes the music down only where speech is understood (250 to 4200 Hz), only while he speaks, and only as far as each line needs."""
    mid = band(music, lo=250, hi=4200); say = band(v.mean(1)[:, None], lo=250, hi=4200)[:, 0]; bed = mid.mean(1); less = np.zeros(len(music)); power = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12)
    for c in CUES:
        i, j = int(c['at'] * SR), int((c['at'] + c['part'][1] - c['part'][0]) * SR); w = say[i:j]; need = np.clip(gap - (power(w[np.abs(w) > .1 * np.abs(w).max()]) - power(bed[i:j])), 0, most); a, b = max(0, i - int(.3 * SR)), j + int(.3 * SR); less[a:b] = np.maximum(less[a:b], need)
    return music - mid * (1 - 10 ** (-smooth(less, .4) / 20))[:, None]


def main(out, voice=True):
    tape = Tape(T.LENGTH, seed=11); order = [k for k, _ in T.CUT]; ends = {k: T.START[k] + n / T.FPS for k, n in T.CUT}
    for a, b in ((ends[1] - .4, ends[2] + 1), (T.START[3] - .5, ends[3] + 1), (T.START[4], ends[4] - .3), (T.START[5] - .5, ends[5] + 1), (T.START[6], ends[10]), (T.START[7] - .4, ends[7] + 1), (T.START[8], ends[8] + .4)): deep(Shot(tape, 0, seed=3), a, b)
    for i, k in enumerate(order): PARTS[k](Shot(tape, T.START[k], seed=20 + i), dict(T.CUT)[k] / T.FPS)
    n = tape.n; t = np.arange(n) / SR; cut, dark = T.START[9], T.DARK
    # Before the ground moves there is nothing at all, and in the black there is only the voice and one last step.
    mute = np.where((t > cut) & (t < cut + 5.68), np.clip((cut + 1.0 - t) / 1.0, 0, 1) ** 1.4, 1.0) * np.where((t > dark) & (t < dark + 2.76), np.clip((dark + .06 - t) / .06, 0, 1), 1)
    tape.rng = np.random.default_rng(5); tmp = HERE / 'voice/_music.wav'; tape.master(str(tmp), lufs_gain_db=3.0, mute=mute, fade=1.0); music, _ = sf.read(tmp); tmp.unlink(); music = small_speakers(music)
    v, active = narration(n) if voice else (np.zeros((n, 2)), np.zeros(n)); music = make_room(music * (1 - .5 * active)[:, None], v * VOICE) if voice else music * (1 - .5 * active)[:, None]; mix = music + v * VOICE
    p = np.abs(mix).max(1); w = int(.006 * SR); need = np.minimum(1, .8 / np.maximum(p, 1e-6)); m = need.copy()
    for q in [2 ** i for i in range(int(np.log2(w)) + 1)]: m[:-q] = np.minimum(m[:-q], m[q:]); m[q:] = np.minimum(m[q:], m[:-q])
    mix = np.clip(mix * smooth(m, .02)[:, None], -.89, .89); sf.write(out, mix, SR, subtype='PCM_24'); r = lambda a, b, x: round(float(10 * np.log10((x[int(a * SR):int(b * SR)] ** 2).mean() + 1e-12)))
    print(json.dumps({'length': round(n / SR, 2), 'peak': round(float(np.abs(mix).max()), 2), 'shot: music, voice (dB)': {k: (r(T.START[k], ends[k], music), r(T.START[k], ends[k], v * VOICE)) for k in order}, 'silence before the ground': r(cut + 2.45, cut + 3.1, mix), 'ground': r(ends[9] - 2, ends[9], mix), 'black': r(dark + .1, dark + .5, mix)}))


VOICE, AIR = .125, 3.1
if __name__ == '__main__': main(sys.argv[1], '--no-voice' not in sys.argv)

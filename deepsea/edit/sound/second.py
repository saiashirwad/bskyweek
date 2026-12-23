"""The sound of the second film, "Leave One On", cut to second/FILM_TWO.md. usage: python second.py out.wav [gain dB]

The first film is played by a whole orchestra. This one is about a single person and has a single soft piano note, the A of the
lamp. A city hums in D major. When its light fails, the chord turns minor and loses one voice after another, until only the A is
left. The eye lights the lamp, and the piano plays the A for the first time. It plays it again when the lamp is put down, and
once more after ten thousand years of silence. Then the gong of the first film answers, and the major third comes back.
"""
import json
import sys

import numpy as np

from film import kingdom, water
from studio import NOAA, ORCHESTRA, SR, Shot, Tape, hz
from take import passing

CITY, GIFT, GATE, ROAD, AFTER, END = 0.0, 11.0, 28.0, 40.0, 59.0, 76.0  # where each picture starts
LENGTH = END + 2.5
PIANO = {29: '004', 37: '008', 45: '012', 53: '016', 61: '020', 69: '024'}
LAMP = 69
OUT = (2.0, 3.1, 4.0, 5.2, 6.0, 7.2, 8.3)  # picture 3: when each pair of great orbs goes out, near to far


def piano(s, midi, at, db, pan=0.5, send=0.72, ring=None):
    near = min(PIANO, key=lambda m: abs(m - midi))
    s.hit(ORCHESTRA + f'Player_dyn1_rr1_{PIANO[near]}.wav', at, db, speed=hz(midi) / hz(near), lo=hz(midi) * 0.7, hi=3800, send=send, pan=pan, ring=ring)


def city(s):
    """Hundreds of lit windows: a warm chord, almost a hum. At 3 s it falters, F sharp sinks to F, and the voices leave from the bottom up."""
    for section, m, db, end in (('basses', 26, -31, 5.2), ('organ', 38, -36, 5.8), ('organ', 45, -38, 6.6), ('cellos', 50, -34, 7.2), ('cellos', 57, -35, 8.0), ('violas', 62, -36, 8.8)):
        s.play(section, m, [(-0.4, db - 14), (1.2, db), (2.9, db + 1), (3.2, db - 12), (3.9, db - 4), (end - 0.9, db - 5), (end + 0.6, -70)], send=0.65)
    s.play('violas', 66, [(-0.4, -50), (1.2, -36), (2.9, -35), (3.3, -70)], send=0.7)
    s.play('violas', 65, [(3.0, -70), (3.9, -39), (7.4, -39), (8.9, -70)], send=0.7)
    s.play('violins', LAMP, [(-0.4, -54), (1.2, -42), (4.0, -43), (8.6, -38), (10.6, -38), (11.4, -44), (12.2, -70)], send=0.8)
    s.clip(NOAA + 'iceberg_tremor.wav', (7.0, 11.4), 2.7, [(2.7, -70), (3.2, -30), (4.4, -36), (7.0, -70)], speed=0.85, lo=28, hi=320, send=0.6)
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', 3.02, -19, speed=0.8, hi=220, send=0.7)
    for i, t in enumerate(np.linspace(3.9, 8.8, 9)): s.hit(ORCHESTRA + 'bdrum_pp_1.wav', float(t), -31 - 0.7 * i, speed=1 + 0.03 * i, hi=300, send=0.8, pan=0.5 + 0.28 * (-1) ** i)


def gift(s):
    # The lamp trembles, goes out, and nothing is left but the breath of something enormous.
    s.play('violins_trem', LAMP, [(0.2, -70), (1.4, -42), (3.6, -43), (4.6, -48), (5.0, -70)], send=0.75)
    s.play('basses', 26, [(-0.6, -70), (1.6, -33), (3.4, -38), (5.4, -32), (7.2, -38), (8.0, -34), (9.4, -31), (10.9, -27), (12.8, -36), (15.4, -40), (17.2, -70)], dark=420)
    # It sees the person. Then its light runs together, one long breath in.
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', 8.0, -13, speed=0.72, hi=220, send=0.65)
    s.clip(NOAA + 'iceberg_tremor.wav', (5.0, 11.0), 7.8, [(7.8, -70), (8.5, -31), (10.8, -27), (11.6, -40), (13.0, -70)], lo=28, hi=380, send=0.55)
    for section, m, a, db in (('cellos', 38, 8.4, -31), ('cellos', 50, 8.7, -32), ('cellos', 57, 9.1, -33), ('violas', 62, 9.5, -34), ('violas', 65, 9.9, -35)):
        s.play(section, m, [(a, -70), (10.9, db), (11.5, db - 8), (12.6, -70)], send=0.65)
    s.clip(ORCHESTRA + 'susCymb1-bow-1.wav', (0.4, 5.4), 8.3, [(8.3, -70), (10.9, -40), (11.4, -52), (12.4, -70)], send=0.9)
    # The lamp comes on: one note on the piano, and the chord of the kingdom opens quietly under it.
    piano(s, LAMP, 11.0, -15); piano(s, LAMP - 12, 11.03, -25, pan=0.44)
    kingdom(s, 10.7, 12.2, 16.2, top=-8.5)
    # The eye closes and falls asleep.
    s.clip(NOAA + 'iceberg_tremor.wav', (5.0, 9.0), 12.9, [(12.9, -70), (14.0, -32), (15.4, -36), (17.4, -70)], speed=0.72, lo=26, hi=260, send=0.6)
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', 15.95, -20, speed=0.68, hi=180, send=0.75)
    s.play('violins', LAMP, [(11.6, -70), (13.4, -44), (15.6, -40), (17.6, -46), (18.6, -70)], send=0.85)


def gate(s):
    """A slow procession in four chords. Every pair of great orbs that goes out takes something with it."""
    for i, (a, low, cellos, violas, top) in enumerate(((0.2, 26, (50, 57), (62, 65), 69), (3.1, 34, (46, 53), (62, 65), 69), (6.0, 31, (43, 50), (58, 62), 67), (8.9, 33, (45, 52), (57, 62), 64))):
        b, db = a + 3.9, -31.5 - 1.6 * i; e = [(a, -70), (a + 1.5, db), (b - 1.4, db + 1), (b, -70)]
        s.play('basses', low, [(x, y + 3 if y > -70 else y) for x, y in e], dark=600)
        for m in cellos: s.play('cellos', m, e, send=0.65)
        for m in violas: s.play('violas', m, [(x + 0.1, y - 1 if y > -70 else y) for x, y in e], send=0.7)
        if i < 3: s.play('violins', top, [(x + 0.2, y - 4 if y > -70 else y) for x, y in e], send=0.8)
        piano(s, (53, 53, 50, 45)[i], a + 0.5, -24 - i, pan=0.42)
    for i, t in enumerate(OUT):
        s.hit(ORCHESTRA + 'bdrum_mp_1.wav', t, -17 - 1.7 * i, speed=0.86 + 0.02 * i, hi=260 - 14 * i, send=0.55 + 0.05 * i, pan=0.5 + 0.2 * (-1) ** i)
    # Thousands of feet, far away.
    s.clip(NOAA + 'iceberg_calving_3x.wav', (110, 121.5), 0.2, [(0.2, -70), (2.0, -34), (7.0, -37), (11.6, -70)], hi=300, send=0.6)


def road(s):
    # Everyone else is far away by now.
    s.clip(NOAA + 'iceberg_calving_3x.wav', (113, 118), -0.8, [(-0.8, -70), (0.4, -38), (2.0, -42), (4.0, -70)], hi=300, send=0.7)
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', 2.5, -15, speed=0.84, hi=260, send=0.65, pan=0.8); s.hit(ORCHESTRA + 'bdrum_f_1.wav', 4.0, -14, speed=0.78, hi=240, send=0.65, pan=0.2)
    # One person, one lamp.
    s.play('violins', LAMP, [(3.6, -70), (5.4, -43), (8.6, -41), (10.4, -46), (11.4, -70)], send=0.85)
    for m, db in ((38, -35), (45, -37)): s.play('cellos', m, [(4.4, -70), (6.2, db), (8.4, db - 3), (10.2, -70)], send=0.65)
    s.play('violas', 53, [(5.0, -70), (6.8, -39), (8.6, -42), (10.2, -70)], send=0.7)
    # The fin of the animal passes over us, as in the first film, and for a moment only the lamp is left.
    passing(s, 11.9, 14.6, 17.0, db=-2, rub=False)
    # It touches the stone. Then the steps go on in the dark, lower and quieter each time. When the light comes back, nobody is there.
    piano(s, LAMP, 10.0, -17)
    for i, (m, t) in enumerate(((65, 12.2), (62, 13.4), (57, 14.6), (50, 15.8))): piano(s, m, t, -23 - 2.5 * i, pan=0.5 + 0.03 * i)


def after(s):
    # Ten thousand years of nothing. Then a light comes.
    s.play('basses', 26, [(6.0, -70), (8.6, -40), (10.8, -36), (12.6, -34), (15.6, -29), (17.0, -32), (19.2, -70)], dark=450)
    s.clip(NOAA + 'blue_s_pacific_10x.wav', (2.6, 5.4), 6.6, [(6.6, -70), (8.2, -43), (9.8, -46), (11.4, -70)], speed=0.5, lo=70, hi=360, send=0.95, pan=0.62)
    piano(s, LAMP, 11.0, -14)
    # The great orb answers, with the very first sound of the first film.
    for t, db in ((12.5, -30), (12.95, -27)): s.hit(ORCHESTRA + 'gongHit_p.wav', t, db, speed=1.02, hi=1400, send=0.75, pan=0.3, ring=1.2)
    s.hit(ORCHESTRA + 'gongHit_p.wav', 13.5, -19, speed=1.02, hi=1400, send=0.75, pan=0.3, ring=6)
    s.play('cellos', 45, [(13.4, -70), (14.5, -31), (16.6, -29), (17.4, -34), (19.2, -70)], send=0.6)
    s.play('cellos', 50, [(14.0, -70), (15.2, -33), (16.8, -31), (19.0, -70)], send=0.6); s.play('violas', 57, [(14.4, -70), (15.8, -35), (16.9, -33), (19.0, -70)], send=0.65)
    s.play('violas', 66, [(15.0, -70), (16.4, -35), (17.2, -34), (19.2, -70)], send=0.75); s.play('violins', LAMP, [(14.6, -70), (16.4, -38), (17.2, -37), (19.3, -70)], send=0.85)


if __name__ == '__main__':
    tape = Tape(LENGTH)
    whole = Shot(tape, 0, seed=5)
    for a, b in ((-0.6, 14.0), (13.0, 29.0), (28.0, 41.0)): water(whole, a, b, db=-46)
    whole.clip(NOAA + 'challenger_deep_x10.wav', (0.2, 5.8), 40.0, [(40.0, -51), (41, -47), (44.8, -47), (45.6, -52)], hi=1500, send=0.2)
    whole.clip(NOAA + 'challenger_deep_x10.wav', (0.2, 5.8), 44.8, [(44.8, -52), (45.6, -48), (49.6, -50), (50.4, -56)], hi=1500, send=0.2)
    whole.clip(NOAA + 'challenger_deep_x10.wav', (0.2, 5.8), 49.6, [(49.6, -56), (50.4, -51), (54.4, -52), (55.2, -57)], hi=1500, send=0.2)
    whole.clip(NOAA + 'challenger_deep_x10.wav', (0.2, 3.6), 54.4, [(54.4, -57), (55.2, -53), (56.4, -58), (57.8, -70)], hi=1500, send=0.2)
    water(whole, AFTER + 6.0, LENGTH, db=-47)
    for part, start, seed in ((city, CITY, 7), (gift, GIFT, 8), (gate, GATE, 9), (road, ROAD, 10), (after, AFTER, 11)): part(Shot(tape, start, seed))
    # Between 58 and 65 s there is nothing at all: the echo of the hall fades out completely before the cut.
    t = np.arange(tape.n) / SR; mute = np.maximum(np.clip((ROAD + 17.8 - t) / 1.8, 0, 1), np.clip((t - AFTER - 6.0) / 0.8, 0, 1)) ** 1.5
    tape.rng = np.random.default_rng(11)
    x, limited = tape.master(sys.argv[1], lufs_gain_db=float(sys.argv[2]) if len(sys.argv) > 2 else 4.5, fade=2.0, mute=mute)
    rms = lambda a, b: round(float(10 * np.log10((x[int(a * SR):int(b * SR)] ** 2).mean() + 1e-12)))
    print(json.dumps({'rms_dB_per_second': {i: rms(i, i + 1) for i in range(int(LENGTH))}, 'city': rms(1, 3), 'lamp_lit': rms(GIFT + 11, GIFT + 12.5), 'put_down': rms(ROAD + 10, ROAD + 11), 'silence': rms(ROAD + 17.9, AFTER + 6), 'wakes': rms(AFTER + 11, AFTER + 12), 'peak': round(float(np.abs(x).max()), 2), 'limiter_dB': round(20 * np.log10(limited), 1)}))

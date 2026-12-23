"""The sound of the film, cut to the timings in FILM.md. usage: python film.py out.wav [gain dB] [avenue|well|carrier|sleeper]

The kingdom has one piece of harmony: an open D that turns into B flat major when it shows itself, first at the gate and
then on the animal's back. Only when the eye opens, at the very end, does it arrive in D major.
"""
import json
import sys

import numpy as np

from studio import NOAA, ORCHESTRA, SR, Shot, Tape

# The Sleeper joins the film at its frame 33, so its own clock starts 1.333 s before the cut at 32 s.
START, LENGTH = {'avenue': 0, 'well': 12, 'carrier': 22, 'sleeper': 30.667}, 47.9


def water(s, a, b, db=-47):
    """The bottom of the Mariana Trench, and under it the rumble of drifting ice."""
    n = int(np.ceil((b - a) / 4.8))
    for i in range(n):
        at = a + i * 4.8; s.clip(NOAA + 'challenger_deep_x10.wav', (0.2, 5.8), at, [(at, db - 5), (at + 0.8, db), (at + 4.8, db), (at + 5.6, db - 5)], hi=1500, send=0.2)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (110, 110 + b - a), a, [(a, -70), (a + 1.5, db + 9), (b - 1.5, db + 9), (b, -70)], hi=160, send=0.2)


def kingdom(s, start, peak, end, top=0.0):
    """B flat major seventh, held by everyone."""
    for section, midi, db, late in (('basses', 34, -24, 0), ('tuba', 34, -29, 0.1), ('organ', 41, -33, 0), ('cellos', 46, -26, 0.1), ('cellos', 53, -26, 0.2), ('horns', 50, -27, 0.1), ('horns', 53, -26, 0.3), ('horns', 57, -27, 0.5), ('violas', 62, -28, 0.4), ('violas', 65, -29, 0.6), ('violins', 69, -29, 0.5)):
        a = start + late * min(1, (peak - start) / 2); s.play(section, midi, [(a, -70), (a + (peak - a) * 0.5, db + top - 7), (peak, db + top), (peak + (end - peak) * 0.35, db + top - 4), (end, -70)], send=0.6)


def avenue(s):
    water(s, -0.6, 12.6)
    s.play('basses', 26, [(0, -70), (2.4, -37), (7.6, -34), (10.3, -28), (11.2, -70)], dark=500)
    s.play('organ', 38, [(0.8, -70), (2.8, -43), (7.6, -38), (10.3, -31), (11.1, -70)])
    # Each lamp that catches is one soft stroke on a gong, and one more voice joins the chord and stays.
    for (t, section, midi, seat), db in zip(((2.6, 'cellos', 45, 0.30), (3.5, 'cellos', 50, 0.86), (4.6, 'cellos', 57, 0.24), (5.2, 'violas', 62, 0.74), (5.6, 'violas', 64, 0.36), (5.9, 'violins', 69, 0.62), (6.2, 'violins', 76, 0.47)), (0, -3, -5, -7, -8, -9, -10)):
        s.hit(ORCHESTRA + 'gongHit_p.wav', t, -21 + db, speed=1.02, hi=1400, send=0.75, pan=seat, ring=11 - t * 0.6)
        s.play(section, midi, [(t, -70), (t + 1.0, -33 + db * 0.3), (t + 2.4, -37 + db * 0.3), (8.4, -36 + db * 0.3), (10.4, -30 + db * 0.3), (11.1, -70)], send=0.6)
    # The writing climbs around the gate, and then the portal fills with light.
    s.clip(ORCHESTRA + 'susCymb1-bow-1.wav', (0.4, 8.4), 6.0, [(6.0, -70), (8.4, -41), (10.4, -37), (11.6, -52), (13, -70)], speed=1.04, send=0.85, pan=0.4)
    s.play('violins_trem', 74, [(6.2, -70), (8.6, -40), (10.4, -34), (11.2, -70)], send=0.7)
    s.play('horns', 50, [(7.6, -70), (9.4, -36), (10.4, -29), (11.2, -70)], send=0.65); s.play('horns', 57, [(8.2, -70), (9.8, -36), (10.5, -30), (11.2, -70)], send=0.65)
    s.play('tuba', 38, [(7.8, -70), (9.8, -36), (10.5, -31), (11.2, -70)])
    s.clip(ORCHESTRA + 'bdrum_roll_quieter.wav', (0.5, 6.0), 6.8, [(6.8, -70), (9.0, -33), (10.5, -25), (11.6, -40), (12.3, -70)], hi=700, send=0.5)
    s.clip(ORCHESTRA + 'gong_roll_long_f.wav', (1.0, 7.0), 7.6, [(7.6, -70), (9.4, -40), (10.6, -31), (12.0, -36), (13.6, -70)], hi=2600, send=0.7)
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', 10.6, -15, hi=400, send=0.5)
    kingdom(s, 9.9, 10.95, 13.6, top=0.5)


def well(s):
    water(s, 0, 10.4, -49)
    # The lanterns climb while we sink, so the violins go up as the basses go down.
    steps = ((0.4, 3.4, 43, 58, 62, 74), (2.8, 5.8, 41, 57, 62, 77), (5.1, 7.7, 40, 55, 60, 79), (7.0, 8.7, 38, 57, 62, 81))
    for a, b, low, mid, high, top in steps:
        e = min(b, 8.5)
        s.play('basses', low - 12, [(a, -70), (a + 0.9, -29), (b - 0.9, -29), (b, -70)], dark=700); s.play('cellos', low, [(a, -70), (a + 1.0, -30), (b - 0.9, -30), (b, -70)])
        s.play('cellos', mid, [(a, -70), (a + 1.1, -33), (b - 0.9, -33), (b, -70)]); s.play('violas', high, [(a, -70), (a + 1.1, -34), (b - 0.9, -34), (b, -70)], send=0.65)
        s.play('violins', top, [(a + 0.1, -70), (a + 1.2, -34), (e - 0.7, -34), (e, -70)], send=0.8); s.play('violins_trem', top, [(a + 0.3, -70), (a + 1.4, -40), (e - 0.7, -40), (e, -70)], send=0.85)
    # Something enormous passes slowly over the mouth of the well, from right to left. Its body reaches the middle at 8.1 s.
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', 8.1, -14, speed=0.85, hi=300, send=0.6)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (256.6, 262), 6.0, [(6.0, -70), (8.2, -26), (9.2, -34), (10.6, -70)], hi=420, send=0.5, pan=0.82)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (262, 268), 7.3, [(7.3, -70), (9.1, -25), (10.4, -36), (12.4, -70)], hi=420, send=0.55, pan=0.2)
    s.play('basses', 26, [(7.0, -70), (8.8, -25), (10.0, -33), (11.6, -70)], dark=500); s.play('basses', 27, [(7.3, -70), (9.0, -27), (10.0, -36), (11.4, -70)], dark=500)
    s.play('tuba', 39, [(8.0, -70), (9.2, -30), (10.0, -40), (10.8, -70)]); s.play('trombones', 41, [(8.2, -70), (9.3, -33), (10.0, -42), (10.7, -70)])


def carrier(s):
    """2.5 s the hill moves, 6.0 s we see the city, 8.0 s the animal dives, 10.0 s black."""
    for at in (-0.5, 4.3, 9.1): s.clip(NOAA + 'challenger_deep_x10.wav', (0.2, 5.8), at, [(at, -52), (at + 0.8, -47), (at + 4.8, -47), (at + 5.6, -52)], hi=1500, send=0.2)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (110, 123), 0, [(0, -48), (1.5, -38), (9.5, -38), (10.2, -46), (13, -52)], hi=160, send=0.2)
    # The hill moves: ice breaking far away, a long roll on a real bass drum, silt.
    s.clip(NOAA + 'iceberg_calving_3x.wav', (80, 91), 1.7, [(1.7, -70), (2.7, -27), (4.2, -24), (6.5, -31), (9.5, -40), (12, -70)], hi=420, send=0.55, pan=0.42)
    s.clip(ORCHESTRA + 'bdrum_roll-quietest.wav', (1.0, 12.5), 1.5, [(1.5, -70), (3.4, -30), (6.8, -24), (8.2, -27), (10, -70)], hi=700, send=0.5)
    s.noise([(2.4, -70), (3.6, -46), (5.4, -41), (7.5, -45), (9.6, -58), (10.2, -70)], 900, 4200, send=0.35)
    # Its voice: a real iceberg grinding over the seabed, then a real blue whale at half speed, a long way off.
    s.clip(NOAA + 'iceberg_tremor.wav', (5.0, 16.5), 1.2, [(1.2, -70), (3.4, -30), (6.2, -23), (8.0, -25), (10, -36), (12, -70)], lo=28, hi=420, send=0.55)
    s.clip(NOAA + 'blue_s_pacific_10x.wav', (2.6, 8.6), 3.1, [(3.1, -70), (4.4, -34), (6.4, -36), (9.4, -40), (10.6, -36), (12.2, -38), (13, -50)], speed=0.55, lo=70, hi=420, send=0.95, pan=0.6)
    # D, open and still
    s.play('basses', 26, [(0.0, -70), (2.2, -34), (5.4, -27), (6.4, -70)], dark=600)
    s.play('basses', 38, [(0.2, -70), (2.4, -36), (5.4, -28), (6.5, -70)])
    s.play('organ', 38, [(0.0, -70), (1.6, -40), (5.2, -33), (6.6, -70)])
    s.play('cellos', 45, [(1.8, -70), (4.0, -37), (5.6, -29), (6.6, -70)])
    s.play('cellos', 50, [(2.6, -70), (4.6, -36), (5.7, -29), (6.7, -70)])
    s.play('horns', 50, [(3.4, -70), (5.2, -37), (6.0, -31), (7.0, -70)], send=0.65)
    # B flat major seventh: the city
    for section, midi, top, start in (('basses', 34, -24, 5.5), ('tuba', 34, -29, 5.6), ('organ', 41, -33, 5.5), ('cellos', 46, -26, 5.6), ('cellos', 53, -26, 5.7), ('horns', 50, -27, 5.6), ('horns', 53, -26, 5.8), ('horns', 57, -27, 6.0), ('violas', 62, -28, 5.9), ('violas', 65, -29, 6.1), ('violins', 69, -29, 6.0)):
        s.play(section, midi, [(start, -70), (start + 1.0, top - 7), (7.6, top), (8.3, top - 4), (9.7, -70)], send=0.6)
    # It sinks. The low D comes back, and one high note stays with the lamp.
    s.play('basses', 26, [(7.6, -70), (8.8, -30), (9.8, -38), (11.5, -70)], dark=300)
    s.play('cellos', 45, [(7.8, -70), (8.9, -33), (9.9, -46), (11, -70)], dark=900)
    s.play('violins', 86, [(6.6, -70), (8.2, -36), (9.6, -38), (10.1, -50), (10.6, -70)], send=0.8)


def sleeper(s):
    water(s, 2.4, 14.0, -48)
    # Darkness, and the whale from the last shot is still calling. The sub's own small sounds bring us back to it.
    s.clip(ORCHESTRA + 'bubbles.wav', (0.1, 2.6), 3.0, [(3.0, -70), (3.6, -43), (5.0, -47), (5.6, -70)], hi=1600, send=0.35, pan=0.35)
    s.play('basses', 33, [(2.2, -70), (4.6, -37), (7.6, -34), (12.2, -29), (12.9, -70)], dark=450)
    s.play('organ', 45, [(3.0, -70), (5.2, -41), (8.6, -39), (12.2, -34), (12.9, -70)])
    # We understand that it is a face.
    s.play('violins', 76, [(4.3, -70), (6.6, -34), (8.0, -36), (9.8, -70)], send=0.8); s.play('violins', 69, [(4.7, -70), (6.8, -35), (8.2, -37), (9.8, -70)], send=0.8)
    # Gold runs through the cracks. The strings begin to tremble, and a heart starts again.
    for section, midi, start, top in (('cellos_trem', 45, 6.8, -29), ('violas_trem', 52, 7.4, -31), ('cellos_trem', 57, 8.4, -30), ('violas_trem', 64, 9.4, -32), ('violins_trem', 71, 10.2, -33)):
        s.play(section, midi, [(start, -70), (start + 1.3, top - 12), (12.1, top), (12.7, top - 9), (13.3, -70)], send=0.55)
    for t, db in ((8.0, -19), (9.6, -16), (11.0, -13), (12.1, -10)): s.hit(ORCHESTRA + 'bdrum_mp_1.wav', t, db, hi=260, send=0.45); s.hit(ORCHESTRA + 'bdrum_pp_1.wav', t + 0.27, db - 5, hi=220, send=0.45)
    for i, t in enumerate((7.3, 8.15, 8.9, 9.7, 10.3, 10.85, 11.3, 11.7, 12.0)): s.hit(ORCHESTRA + f'brick_scrape{"2" if i % 2 else ""}.wav', t, -39 + i * 0.8, speed=(0.8, 0.62, 0.95, 0.7, 0.55)[i % 5], hi=3200, send=0.75, pan=(0.35, 0.6, 0.45, 0.7, 0.3)[i % 5])
    # The lid is stone, and it opens in D major.
    s.clip(ORCHESTRA + 'brick_scrape2.wav', (0.05, 1.15), 12.2, [(12.2, -70), (12.7, -27), (13.9, -23), (14.02, -70)], speed=0.55, hi=2400, send=0.4)
    s.clip(NOAA + 'iceberg_tremor.wav', (7.0, 11.0), 11.6, [(11.6, -70), (12.8, -29), (13.95, -23), (14.03, -70)], lo=28, hi=420, send=0.5)
    s.clip(ORCHESTRA + 'gong_roll_long_ff.wav', (2.2, 4.6), 11.9, [(11.9, -70), (12.9, -36), (13.97, -24), (14.04, -70)], hi=5000, send=0.6)
    for section, midi, top in (('basses', 26, -21), ('basses', 38, -23), ('cellos', 45, -23), ('cellos', 50, -24), ('tuba', 38, -26), ('trombones', 45, -27), ('trombones', 50, -27), ('horns', 50, -24), ('horns', 54, -25), ('horns', 57, -25), ('organ', 38, -28), ('organ', 45, -30), ('organ', 54, -31), ('violas', 62, -25), ('violas', 66, -26), ('violins_full', 69, -26), ('violins_full', 74, -27), ('violins_full', 76, -29), ('violins_trem', 86, -33)):
        s.play(section, midi, [(12.2, -70), (13.0, top - 7), (13.96, top + 3.5), (14.03, -70)], send=0.5)
    s.hit(ORCHESTRA + 'gongHit_p.wav', 15.5, -25, speed=1.02, hi=1400, send=0.8, pan=0.42)  # the first lamp again, in the dark


if __name__ == '__main__':
    one = sys.argv[3] if len(sys.argv) > 3 else None
    tape = Tape(13 if one == 'carrier' else 17 if one == 'sleeper' else 14 if one else LENGTH)
    for name, start in START.items():
        if one in (None, name): globals()[name](Shot(tape, 0 if one else start))
    if not one: tape.rng = np.random.default_rng(11)
    x, limited = tape.master(sys.argv[1], lufs_gain_db=float(sys.argv[2]) if len(sys.argv) > 2 else 0)
    rms = lambda a, b: round(float(10 * np.log10((x[int(a * SR):int(b * SR)] ** 2).mean() + 1e-12)))
    print(json.dumps({'rms_dB_per_second': [rms(i, i + 1) for i in range(int(len(x) / SR))], 'peak': round(float(np.abs(x).max()), 2), 'limiter_dB': round(20 * np.log10(limited), 1)}))

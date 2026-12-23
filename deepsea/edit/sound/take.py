"""The sound of the one-shot version, cut to the timings in ONE_TAKE.md. usage: python take.py out.wav [gain dB]

One arc instead of four pieces. The gate fills with B flat major. While the camera pulls back, six slow chords breathe, each
wider than the last, and they come home to B flat, with the whole orchestra, when we see what carries the city. The violins
climb while we sink into the shaft. At the bottom everything falls silent, and something looks at us.
"""
import json
import sys

import numpy as np

from film import avenue, kingdom, water
from studio import NOAA, ORCHESTRA, SR, Shot, Tape

LENGTH = 72.0
WIDE, RIM, TOUCH, TWITCH, INSIDE = 34.5, 49.8, 56.5, 59.0, 68.5


def pull_back(s):
    # (from, to, basses, cellos, horns, violas, violins, level, brass)
    chords = (
        (12.6, 17.2, 31, (43, 50), (), (58, 62), 74, -37, None),             # G minor, strings alone: the street gets smaller
        (16.3, 20.9, 27, (39, 46), (55,), (62, 67), 74, -35, None),          # E flat major: it was only one street
        (20.0, 24.6, 24, (43, 48), (51, 58), (62, 67), 79, -33.5, None),     # C minor: ruins as far as we can see
        (23.7, 28.3, 32, (44, 51), (56, 60), (63, 67), 79, -32, None),       # A flat major: the city ends
        (27.4, 31.6, 31, (43, 51), (55, 58), (63, 67), 82, -30.5, None),     # E flat over G: the ground is skin
        (30.7, 34.7, 29, (41, 48), (53, 58), (60, 65), 84, -29, (41, 46)),   # F, waiting
    )
    for a, b, low, cellos, horns, violas, top, db, brass in chords:
        a, b = a - 0.9, b + (0.9 if b < 34 else 0.4); up, down = a + 2.2, b - 1.7  # they overlap, so that it is one long build and not six waves
        s.play('basses', low, [(a, -70), (up, db + 2), (down, db + 4), (b, -70)], dark=700)
        for m in cellos: s.play('cellos', m, [(a + 0.1, -70), (up, db), (down, db + 3), (b, -70)])
        for m in horns: s.play('horns', m, [(a + 0.4, -70), (up + 0.3, db), (down, db + 3), (b, -70)], send=0.65)
        for m in violas: s.play('violas', m, [(a + 0.2, -70), (up, db - 1), (down, db + 2), (b, -70)], send=0.65)
        s.play('violins', top, [(a + 0.4, -70), (up + 0.2, db - 2), (down, db + 1), (b, -70)], send=0.8)
        for m in brass or (): s.play('trombones', m, [(a + 0.8, -70), (up + 0.8, db - 2), (down, db + 3), (b, -70)], send=0.6)
    # One small light after another comes on along the body: bowed metal and trembling strings, very quiet.
    s.clip(ORCHESTRA + 'susCymb1-bow-1.wav', (0.4, 8.4), 26.8, [(26.8, -70), (30.5, -44), (33.8, -39), (34.6, -70)], speed=1.04, send=0.9, pan=0.35)
    s.clip(ORCHESTRA + 'susCymb1-bow-1.wav', (0.4, 8.4), 29.4, [(29.4, -70), (33.0, -46), (35.6, -42), (37.0, -70)], speed=0.92, send=0.9, pan=0.7)
    for m, a in ((74, 27.0), (81, 28.6), (86, 30.4)): s.play('violins_trem', m, [(a, -70), (a + 3.0, -45), (34.4, -40), (36.6, -70)], send=0.85)
    # Under it, something wakes: a long roll on a real bass drum, and an iceberg grinding over the seabed.
    s.clip(ORCHESTRA + 'bdrum_roll_quieter.wav', (0.5, 9.5), 26.4, [(26.4, -70), (30.0, -39), (33.6, -28), (34.9, -34), (35.4, -70)], hi=700, send=0.5)
    s.clip(NOAA + 'iceberg_tremor.wav', (5.0, 16.5), 27.6, [(27.6, -70), (31.0, -37), (34.6, -25), (37.0, -24), (38.6, -34), (39.1, -70)], lo=28, hi=420, send=0.55)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (80, 91), 32.4, [(32.4, -70), (33.6, -31), (35.4, -26), (37.6, -31), (40, -42), (43.3, -70)], hi=420, send=0.55, pan=0.42)


def animal(s):
    # The widest view: this is what carries the city. Then it calls, a long way off.
    s.clip(ORCHESTRA + 'gong_roll_long_f.wav', (1.0, 6.0), 31.9, [(31.9, -70), (33.6, -42), (34.7, -31), (35.8, -37), (36.9, -70)], hi=2600, send=0.7)
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', WIDE, -16, speed=0.9, hi=320, send=0.6)
    kingdom(s, 33.3, 34.9, 39.6, top=-0.5)
    for m, db in ((46, -32), (53, -33)): s.play('trombones', m, [(33.5, -70), (34.9, db), (36.4, db - 5), (38.4, -70)], send=0.65)
    s.noise([(34.8, -70), (36.4, -45), (38.2, -43), (40.0, -52), (42.0, -70)], 900, 4200, send=0.35)  # silt slides off the streets
    s.clip(NOAA + 'blue_s_pacific_10x.wav', (2.6, 8.6), 35.6, [(35.6, -70), (37.2, -35), (39.4, -36), (42.0, -42), (45.4, -70)], speed=0.55, lo=70, hi=420, send=0.95, pan=0.62)
    s.play('basses', 26, [(36.0, -70), (38.2, -28), (40.4, -30), (42.4, -70)], dark=450)  # it breathes on a low D
    s.play('violins', 86, [(37.0, -70), (39.0, -39), (41.2, -40), (42.8, -70)], send=0.85)


def fall(s):
    # The violins climb as we sink and the basses go down. Every step is a little louder than the last.
    steps = ((40.2, 43.7, 43, (50, 58), 62, 74), (42.9, 46.4, 41, (50, 57), 62, 77), (45.6, 49.1, 40, (48, 55), 60, 79), (48.3, 51.8, 38, (50, 57), 62, 81), (51.0, 54.5, 36, (48, 57), 64, 84), (53.6, 56.75, 34, (46, 53), 62, 86))
    for i, (a, b, low, mid, high, top) in enumerate(steps):
        last = i == len(steps) - 1; a, b = a - 0.5, b + (0 if last else 0.5); db, up, down = -36 + 1.6 * i, a + 1.3, b - 1.2
        e = [(TOUCH - 0.1, db + 4), (b, -70)] if last else [(down, db + 1), (b, -70)]
        s.play('basses', low - 12, [(a, -70), (up, db + 3)] + [(x, y + (3 if y > -70 else 0)) for x, y in e], dark=700); s.play('cellos', low, [(a, -70), (up, db + 1)] + e)
        for m in mid: s.play('cellos', m, [(a + 0.1, -70), (up, db - 1)] + e)
        s.play('violas', high, [(a + 0.1, -70), (up, db - 1)] + e, send=0.65); s.play('violins', top, [(a + 0.2, -70), (up + 0.1, db - 2)] + e, send=0.8)
        s.play('violins_trem', min(top, 86), [(a + 0.3, -70), (up + 0.2, db - 8)] + e, send=0.85)
        if i >= 3:
            for m in (50, 57) if not last else (50, 53, 57): s.play('horns', m, [(a + 0.3, -70), (up + 0.3, db - 1)] + e, send=0.65)
    # Water rushes past, and the rim of the shaft closes over us.
    s.noise([(41, -70), (44.5, -54), (49, -45), (52, -47), (55.6, -42), (56.8, -70)], 260, 1500, send=0.3, grain=0.3)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (256.6, 262), RIM - 2.9, [(RIM - 2.9, -70), (RIM - 0.9, -29), (RIM + 0.3, -36), (RIM + 2.1, -70)], hi=420, send=0.55, pan=0.5)
    s.hit(ORCHESTRA + 'gongHit_p.wav', RIM, -24, speed=1.02, hi=1400, send=0.8, pan=0.28, ring=6)  # the lamp of the great statue
    # The gold takes over, and then the lamp touches it.
    s.clip(ORCHESTRA + 'bdrum_roll_quieter.wav', (0.5, 6.0), 51.6, [(51.6, -70), (54.4, -34), (56.4, -23), (56.9, -40), (57.1, -70)], hi=700, send=0.5)
    s.clip(ORCHESTRA + 'gong_roll_long_f.wav', (1.0, 5.6), 52.6, [(52.6, -70), (55.0, -39), (56.5, -28), (57.2, -70)], hi=4000, send=0.75)
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', TOUCH, -17, speed=0.85, hi=260, send=0.75)
    s.play('violins', 86, [(55.6, -70), (56.5, -34), (57.2, -42), (58.4, -70)], send=0.9)


def eye(s):
    # The membrane draws back. Wet, slow and very close.
    s.clip(ORCHESTRA + 'bubbles.wav', (0.1, 1.2), 56.7, [(56.7, -70), (57.5, -36), (58.8, -34), (59.6, -70)], speed=0.36, hi=900, send=0.4, pan=0.45)
    s.clip(NOAA + 'iceberg_tremor.wav', (7.0, 10.4), 56.4, [(56.4, -70), (57.6, -35), (58.9, -31), (59.4, -70)], lo=28, hi=300, send=0.45)
    # It has seen us.
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', TWITCH, -7, speed=0.72, hi=240, send=0.6)
    s.hit(ORCHESTRA + 'gongHit_p.wav', TWITCH + 0.02, -24, speed=0.62, hi=900, send=0.8, pan=0.5, ring=7)
    for section, m, db in (('cellos_trem', 38, -29), ('cellos_trem', 39, -32), ('violas_trem', 50, -35), ('basses', 26, -25)): s.play(section, m, [(TWITCH - 0.03, -70), (TWITCH + 0.12, db + 4), (TWITCH + 0.9, db - 6), (TWITCH + 2.4, -70)], send=0.6)
    # We sink towards it. One voice after another joins, all of them trembling, and a heart beats far below.
    s.play('basses', 26, [(60.0, -70), (62.0, -36), (66.0, -31), (68.2, -25), (69.4, -31), (71.4, -70)], dark=450)
    s.play('organ', 38, [(60.4, -70), (62.6, -42), (66.4, -36), (68.2, -30), (70.0, -70)])
    for section, m, a, top in (('cellos_trem', 45, 60.6, -31), ('violas_trem', 52, 61.6, -33), ('cellos_trem', 54, 62.6, -32), ('violas_trem', 61, 63.7, -33), ('violins_trem', 68, 64.8, -34), ('violins_trem', 76, 65.8, -35)):
        s.play(section, m, [(a, -70), (a + 1.6, top - 12), (67.9, top + 2), (68.4, top - 6), (69.0, -70)], send=0.6)
    for t, db in ((60.9, -22), (62.8, -20), (64.6, -18), (66.2, -15), (67.5, -12)):
        s.hit(ORCHESTRA + 'bdrum_mp_1.wav', t, db, speed=0.9, hi=240, send=0.45); s.hit(ORCHESTRA + 'bdrum_pp_1.wav', t + 0.4, db - 5, speed=0.9, hi=200, send=0.45)
    s.clip(ORCHESTRA + 'susCymb1-bow-1.wav', (0.4, 7.6), 61.4, [(61.4, -70), (65.0, -43), (67.8, -35), (68.6, -70)], speed=1.0, send=0.9, pan=0.5)
    # D major with a raised fourth: wide, bright and strange. The pupil swallows it from the top down.
    for section, m, top, end in (('tuba', 38, -27, 69.4), ('trombones', 45, -29, 69.0), ('trombones', 50, -29, 69.0), ('horns', 50, -26, 69.2), ('horns', 54, -27, 69.1), ('horns', 57, -27, 69.0), ('horns', 61, -29, 68.9), ('cellos', 38, -25, 70.0), ('cellos', 45, -25, 69.8), ('violas', 62, -27, 68.9), ('violas', 66, -28, 68.8), ('violins_full', 69, -28, 68.7), ('violins_full', 73, -29, 68.6), ('violins_full', 76, -30, 68.6), ('violins_full', 80, -31, 68.5)):
        s.play(section, m, [(64.4, -70), (66.4, top - 9), (68.0, top + 2), (68.35, top - 1), (end, -70)], send=0.6)
    s.clip(ORCHESTRA + 'bdrum_roll_quieter.wav', (0.5, 5.4), 63.8, [(63.8, -70), (66.2, -36), (68.1, -24), (68.7, -70)], hi=600, send=0.5)
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', INSIDE, -13, speed=0.78, hi=220, send=0.75)
    # Inside it is dark. Something calls, much closer than before.
    s.clip(NOAA + 'blue_s_pacific_10x.wav', (2.6, 5.0), 68.6, [(68.6, -70), (69.8, -34), (71.2, -38), (72.0, -56)], speed=0.5, lo=60, hi=360, send=0.8, pan=0.5)


def passing(s, start, peak, end, db=0.0, low=26, rub=True):
    """The animal's fin goes over us: ice breaking far away, water pushed aside, and a deep note. It sounds the same all three
    times, because it is the same fin. rub adds the note next to it, for as long as we don't know what it is."""
    s.hit(ORCHESTRA + 'bdrum_f_1.wav', peak, -18 + db, speed=0.8, hi=240, send=0.7)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (256.6, 262), start, [(start, -70), (peak - 0.3, -27 + db), (peak + 0.9, -35 + db), (start + 5.3, -70)], hi=420, send=0.55, pan=0.22)
    s.clip(NOAA + 'iceberg_calving_3x.wav', (262, 268), peak - 1.0, [(peak - 1.0, -70), (peak + 0.8, -26 + db), (peak + 2.3, -36 + db), (peak + 4.6, -70)], hi=420, send=0.55, pan=0.78)
    s.play('cellos', low + 12, [(start + 0.6, -70), (peak, -33 + db), (peak + 1.2, -41 + db), (end + 0.4, -70)], dark=600)
    s.play('basses', low, [(start + 0.4, -70), (peak, -27 + db), (peak + 1.2, -34 + db), (end + 0.6, -70)], dark=420)
    if rub: s.play('basses', low + 1, [(start + 0.8, -70), (peak + 0.2, -30 + db), (peak + 1.2, -38 + db), (end, -70)], dark=420)
    s.noise([(start, -70), (peak - 0.2, -41 + db), (peak + 0.9, -44 + db), (end + 0.4, -70)], 70, 600, send=0.35, grain=0.25)


if __name__ == '__main__':
    tape = Tape(LENGTH)
    avenue(Shot(tape, 0)); whole = Shot(tape, 0, seed=21)
    for a, b in ((11.6, 25.0), (24.0, 41.0), (40.0, 57.0), (56.0, 72.4)): water(whole, a, b)
    pull_back(whole); animal(whole); fall(whole); eye(whole)
    fin = Shot(tape, 0, seed=33)
    passing(fin, 4.4, 6.8, 9.0, db=4)  # a shadow over the avenue
    fin.noise([(34.2, -70), (37.6, -42), (40.2, -38), (43.6, -70)], 60, 480, send=0.4, grain=0.2)  # the fin rises: so that was it
    passing(fin, 36.8, 39.6, 43.0, db=1, rub=False)
    passing(fin, 50.9, 53.3, 55.9, db=3.5, low=24)  # and once more over the shaft
    tape.rng = np.random.default_rng(11)
    x, limited = tape.master(sys.argv[1], lufs_gain_db=float(sys.argv[2]) if len(sys.argv) > 2 else 0)
    rms = lambda a, b: round(float(10 * np.log10((x[int(a * SR):int(b * SR)] ** 2).mean() + 1e-12)))
    print(json.dumps({'rms_dB_per_second': {i: rms(i, i + 1) for i in range(int(len(x) / SR))}, 'gate': rms(10.7, 11.7), 'animal': rms(34.6, 35.8), 'touch': rms(56.0, 56.6), 'silence': rms(57.6, 58.8), 'twitch': rms(59.0, 59.5), 'end': rms(67.6, 68.5), 'peak': round(float(np.abs(x).max()), 2), 'limiter_dB': round(20 * np.log10(limited), 1)}))

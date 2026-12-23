"""The cut of "Dark Water": shot, last frame used, in the order of the film. Everything else (sound, voice, edit) reads it from here."""
FPS = 24
CUT = [(1, 214), (2, 250), (3, 342), (4, 307), (5, 290), (6, 256), (10, 240), (7, 286), (8, 308), (9, 312)]
BLACK = 6.8  # seconds after the last picture
IN = {2: 18}  # frames cut off at the start of a shot
START, _t = {}, 0.0  # START is the moment in the film when a shot's own clock reads zero, so an early cut-in moves nothing inside the shot
for _k, _n in CUT: START[_k] = _t - IN.get(_k, 0) / FPS; _t = START[_k] + _n / FPS
DARK = _t; LENGTH = _t + BLACK
if __name__ == '__main__': print({k: round(v, 2) for k, v in START.items()}, 'black', round(DARK, 2), 'end', round(LENGTH, 2))

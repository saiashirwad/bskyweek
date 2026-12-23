"""The one-shot film: joins the three sets, matches their colours, adds a little grain and the score, and ends on black.

usage: take.py <folder with avenue/ animal/ well/> <out.mp4> [first last]

The dissolves and the colour matching come from shots/take/join.py, so the rough and the final version are cut the same
way. A set that only has every second frame gets the ones between estimated, so this also runs on the rough frames and
their movement can be judged. first and last limit the film to a part of it, for a quick look.
"""
import importlib.util, subprocess, sys, wave
from pathlib import Path
from threading import Thread
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOUND = ROOT / 'edit' / 'sound' / 'take.wav'
FPS = 24


def film_size(folder):
    """Full HD if the frames are, otherwise 720p."""
    for p in folder.glob('*/frame_*.png'):
        with Image.open(p) as im: return (1920, 1080) if im.width >= 1920 else (1280, 720)
    raise SystemExit(f'no frames in {folder}')


SIZE = film_size(Path(sys.argv[1]).resolve())

spec = importlib.util.spec_from_file_location('join', ROOT / 'shots' / 'take' / 'join.py')
join = importlib.util.module_from_spec(spec); spec.loader.exec_module(join)
join.OUT, join.SIZE = Path(sys.argv[1]).resolve(), SIZE


def source(name, f):
    """The frame itself, or the one before it where only every second frame exists."""
    path = original(name, f)
    return path if path.is_file() else original(name, f - 1)


original, join.source = join.source, source


def graded(name, f, grades):
    """One set, with its water brought towards that of its neighbour around the join. Lamps and gate keep their light."""
    img = join.picture(name, f)
    for a, b, before, after, gain in grades:
        if name == before and f >= a - 48: g = 1 / join.mix(1, gain, join.smooth(f, a - 48, a))
        elif name == after and f <= b + 48: g = join.mix(1, gain, 1 - join.smooth(f, b, b + 48))
        else: continue
        water = np.clip((186 - img.max(axis=2)) / 98, 0, 1)
        img *= 1 + water[:, :, None] * (g - 1)
    return img


def compose(f, grades):
    names = join.edit(f)
    if not names: return np.zeros((SIZE[1], SIZE[0], 3), np.float32)
    parts = [graded(name, f, grades) for name in names]
    if len(parts) == 1: return parts[0]
    a, b = next((a, b) for a, b, *pair in join.JOINS if pair == names)
    return join.mix(*parts, join.smooth(f, a, b))


def frames(first, last, grades):
    """Every frame of the film. Missing ones are estimated from the movement between their neighbours."""
    whole = lambda f: all(original(name, f).is_file() for name in join.edit(f))
    if all(whole(f) for f in range(first, last + 1)):
        for f in range(first, last + 1): yield f, compose(f, grades)
        return
    raw = ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{SIZE[0]}x{SIZE[1]}']; start = first - 1 + first % 2  # rough frames are odd
    p = subprocess.Popen(['ffmpeg', '-v', 'error', *raw, '-r', str(FPS // 2), '-i', '-', '-vf', f'tpad=stop_mode=clone:stop_duration=1,minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)

    def feed():
        try:
            for f in range(start, last + 1, 2): p.stdin.write(np.clip(compose(f, grades) + 0.5, 0, 255).astype(np.uint8).tobytes())
            p.stdin.close()
        except BrokenPipeError: pass
    Thread(target=feed, daemon=True).start()
    for f in range(start, last + 1):
        data = p.stdout.read(SIZE[0] * SIZE[1] * 3)
        if f >= first: yield f, compose(f, grades) if whole(f) else np.frombuffer(data, np.uint8).reshape(SIZE[1], SIZE[0], 3).astype(np.float32)
    p.kill()


def main():
    with wave.open(str(SOUND)) as w: total = round(w.getnframes() / w.getframerate() * FPS)
    first, last = (int(x) for x in sys.argv[3:5]) if len(sys.argv) > 4 else (1, total)
    joins = [j for j in join.JOINS if first - 48 <= j[1] and j[0] <= last + 48]  # only the ones this part touches
    needed = {(name, f) for f in range(first, last + 1) for name in join.edit(f)}
    needed |= {(name, f) for a, b, *pair in joins for f in range(a, b + 1, 2) for name in pair}
    missing = sorted(str(original(n, f)) for n, f in needed if not source(n, f).is_file())
    if missing: raise SystemExit(f'{len(missing)} frames missing, for example {missing[0]}')
    estimated = sum(not original(n, f).is_file() for n, f in needed)
    grades = join.grade(joins)
    # A keyframe renews the grain of the whole picture at once. Every 312 frames keeps it away from 10.3 s, where the camera rests.
    cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{SIZE[0]}x{SIZE[1]}', '-r', str(FPS), '-i', '-',
           '-ss', str((first - 1) / FPS), '-t', str((last - first + 1) / FPS), '-i', str(SOUND), '-map', '0:v', '-map', '1:a',
           '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
           '-c:v', 'libx264', '-threads', '2', '-preset', 'slow', '-crf', '17', '-g', '312', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']
    if first > 1 or last < total: cmd += ['-af', f'afade=t=in:d=0.6,afade=t=out:st={(last - first + 1) / FPS - 1}:d=1']  # a part starts and ends softly
    cmd += ['-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', sys.argv[2]]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as p:
        for f, img in frames(first, last, grades):
            # the grain goes on before rounding to 8 bits, so it also hides steps in the dark gradients
            if join.edit(f): img = img + np.random.default_rng(f).uniform(-2.3, 2.3, (SIZE[1], SIZE[0], 1)).astype(np.float32)
            p.stdin.write(np.clip(img + 0.5, 0, 255).astype(np.uint8).tobytes())
        p.stdin.close()
        if p.wait(): raise SystemExit('ffmpeg failed')
    print(f'{last - first + 1} frames, {(last - first + 1) / FPS:.2f} s, {estimated} of {len(needed)} source frames estimated')


if __name__ == '__main__': main()

"""Inspect one full-duration shot nine motion sample, in display order."""
from pathlib import Path
from statistics import median

from PIL import Image, ImageChops, ImageStat

folder = Path(__file__).resolve().parents[1] / 'test' / '9'
frames = list(range(1, 313, 4))
paths = [folder / f'frame_{frame:04}.png' for frame in frames]
assert paths == sorted(folder.glob('frame_*.png')), 'Expected 78 frames at four-frame intervals'

changes = {}
prev = None
for frame, path in zip(frames, paths):
    with Image.open(path) as image:
        assert image.size == (640, 268), (path, image.size)
        luma = image.convert('L')
    if prev is not None:
        diff = ImageChops.difference(prev, luma)
        changes[frame] = ImageStat.Stat(diff).mean[0]
    prev = luma
for first, last in [(5, 137), (141, 157), (161, 193), (197, 241), (245, 281), (285, 309)]:
    values = [changes[f] for f in range(first, last + 1, 4)]
    print(f'{first:3d}–{last:3d}  mean change   median {median(values):.3f}   peak {max(values):.3f}')
steps = [f for f in frames[2:-1] if changes[f] > max(.35, 1.6 * max(changes[f-4], changes[f+4]))]
print('Isolated peaks to inspect', steps)

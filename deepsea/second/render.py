"""Final frames of the second film, through the same queue as the first one: one slot, makes room for artists, can be stopped and
resumed at any time. Every picture is one file, final/<number>.blend, that renders correctly after nothing but frame_set.
usage: BA_SESSION=astra_carrier ./final.sh 1 2 5      or a part of a picture: ./final.sh 2:1-200
"""
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'shots/take'))
import final_render as queue

LENGTHS = {1: 264, 2: 408, 3: 288, 4: 456, 5: 408}
WIDTH, HEIGHT = 1920, 804
SETTINGS = queue.SETTINGS.replace('resolution_y=1080', f'resolution_y={HEIGHT}')
FRAME = queue.FRAME.replace('height:1080', f'height:{HEIGHT}')
assert SETTINGS != queue.SETTINGS and FRAME != queue.FRAME

queue.HERE, queue.OUT, queue.FRAME = HERE, HERE / 'final', FRAME
queue.SETS = {str(k): (HERE / f'final/{k}.blend', None, 1, n, 0) for k, n in LENGTHS.items()}
queue.segment = lambda name, frame: queue.SETS[name][:2]


def prepare(session, name, frame, folder):
    queue.ba(session, 'session.open', '--path', str(queue.SETS[name][0]))
    queue.ba(session, 'script', '-', '--root', str(HERE), code=SETTINGS + '\nreturn C.scene.eevee.overscan_size;')


def publish(tmp, dest):
    with tmp.open('rb') as f:
        head = f.read(24); f.seek(-12, os.SEEK_END); tail = f.read()
    if head[:8] != b'\x89PNG\r\n\x1a\n' or head[16:24] != WIDTH.to_bytes(4, 'big') + HEIGHT.to_bytes(4, 'big') or tail[4:8] != b'IEND':
        raise ValueError(f'Incomplete or wrong-size image: {tmp}')
    os.replace(tmp, dest)


def parse(args):
    jobs = []
    for a in args:
        k, _, part = a.partition(':'); first, _, last = part.partition('-'); n = LENGTHS[int(k)]
        first, last = int(first or 1), int(last or n)
        if not 1 <= first <= last <= n: raise SystemExit(f'picture {k} has frames 1 to {n}')
        jobs.append((k, first, last))
    return jobs


queue.prepare, queue.publish, queue.parse = prepare, publish, parse

if __name__ == '__main__':
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    try: queue.main(sys.argv[1:])
    except subprocess.CalledProcessError as exc: raise SystemExit((exc.stdout or '')[-1600:] or str(exc))

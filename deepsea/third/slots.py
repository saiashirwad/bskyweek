"""Two Blender slots for everybody. usage: slots.py take NAME (waits until one is free) | give NAME | status
The final render uses the same slots and makes room as soon as an artist is waiting."""
import os
import sys
import time
from pathlib import Path

D = Path(__file__).resolve().parent / '.slots'; D.mkdir(exist_ok=True)


def holders():
    found = {}
    for k in (1, 2):
        try: found[k] = ((D / str(k)).read_text().split() or ['?'])[0]
        except FileNotFoundError: pass
    return found


def waiting(): return [p.name[5:] for p in sorted(D.glob('wait.*'), key=lambda p: p.stat().st_mtime)]


def grab(name):
    for k in (1, 2):
        try: fd = os.open(D / str(k), os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        except FileExistsError: continue
        os.write(fd, f'{name} {time.strftime("%H:%M:%S")}\n'.encode()); os.close(fd); return k


def take(name, patience=1700):
    if name in holders().values(): return True
    me = D / f'wait.{name}'; me.touch(); end = time.time() + patience
    try:
        while time.time() < end:
            if name in waiting()[:2 - len(holders())] and grab(name): return True
            time.sleep(1.5)
        return False
    finally: me.unlink(missing_ok=True)


def give(name):
    for k, n in holders().items():
        if n == name: (D / str(k)).unlink(missing_ok=True)


if __name__ == '__main__':
    what, name = (sys.argv + ['status', ''])[1:3]
    if what == 'take': print(f'{name} has a slot' if take(name) else 'no slot yet, call again'); sys.exit(0 if name in holders().values() else 1)
    if what == 'give': give(name)
    print('slots:', {k: (D / str(k)).read_text().strip() for k in holders()}, '| waiting:', waiting())

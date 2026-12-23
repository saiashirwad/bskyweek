"""Final frames of "Dark Water". usage: python3 -B render.py run | status

Renders every approved shot: third/final/<n>.blend with a newer third/final/<n>.ok. Works in both slots of slots.py, gives a slot
back as soon as an artist is waiting, pauses when the battery gets low, and can be stopped and started again at any time."""
import json
import os
import re
import signal
import subprocess
import sys
import threading
import time
from pathlib import Path

import slots
import timeline

HERE = Path(__file__).resolve().parent; ROOT = HERE.parent; OUT = HERE / 'final'
LENGTHS = {1: 216, 2: 264, 3: 384, 4: 360, 5: 312, 6: 264, 10: 240, 7: 312, 8: 336, 9: 312}  # in the order of the film
LENGTHS = {k: min(n, dict(timeline.CUT)[k] + 6) for k, n in LENGTHS.items()}  # only what the cut uses, with a quarter of a second in reserve
FIRST = (1, 2, 5, 7, 8, 10, 6, 9, 3, 4)  # the quick ones first, so that they can be checked early
W, H, SAMPLES, LOW, HIGH = 1920, 804, 16, 9, 16
SETUP = f"""C.scene.render.engine='BLENDER_EEVEE';C.scene.render.resolution_x={W};C.scene.render.resolution_y={H};C.scene.render.resolution_percentage=100;
C.scene.render.image_settings.file_format='PNG';C.scene.eevee.taa_render_samples={SAMPLES};C.scene.eevee.use_overscan=true;C.scene.eevee.overscan_size=4;return 1;"""
FRAME = f"C.scene.frame_set(params.frame);await ba.render.frame({{path:params.path,width:{W},height:{H},percentage:100,samples:{SAMPLES},file_format:'PNG'}});return 1;"
lock, claimed, stop = threading.Lock(), set(), threading.Event()


def battery(): m = re.search(r'(\d+)%', subprocess.run(['pmset', '-g', 'batt'], capture_output=True, text=True).stdout); return int(m[1]) if m else 100
def path(k, f): return OUT / str(k) / f'frame_{f:04}.png'
def missing(k):
    """Frames that don't exist yet or are older than their scene: whoever saves a scene again gets it rendered again."""
    b = OUT / f'{k}.blend'; since = b.stat().st_mtime if b.is_file() else 0; return [f for f in range(1, LENGTHS[k] + 1) if not (path(k, f).is_file() and path(k, f).stat().st_mtime >= since)]
def approved(k): b, ok = OUT / f'{k}.blend', OUT / f'{k}.ok'; return b.is_file() and ok.is_file() and ok.stat().st_mtime >= b.stat().st_mtime
def say(t):
    with (HERE / 'render.log').open('a') as f: f.write(time.strftime('%H:%M:%S ') + t + '\n')


def ba(session, *args, code=None):
    r = subprocess.run(['ba', '--session', session, *args], input=code, capture_output=True, text=True)
    if r.returncode: raise RuntimeError((r.stdout + r.stderr)[-400:])
    return r.stdout


def claim(prefer):
    """The next frame. A worker stays with its shot, because opening a scene costs time."""
    with lock:
        todo = [k for k in FIRST if approved(k)]
        for k in ([prefer] if prefer in todo else []) + sorted(todo, key=lambda k: sum(c[0] == k for c in claimed)):
            for f in missing(k):
                if (k, f) not in claimed: claimed.add((k, f)); return k, f
    return None


def worker(n):
    name, open_shot, times = f'final_{n}', None, []
    def close():
        nonlocal open_shot
        if name in slots.holders().values():
            subprocess.run(['ba', '--session', name, 'session.shutdown'], capture_output=True); slots.give(name)
        open_shot = None
    low = False
    while not stop.is_set():
        level = battery(); low = level <= LOW or (low and level < HIGH)
        guests = [w for w in slots.waiting() if not w.startswith('final_')]; mine = [v for v in slots.holders().values() if v.startswith('final_')]
        if low or (guests and len(slots.holders()) >= 2 and mine and mine[-1] == name):
            if open_shot: say(f'{name} makes room ({"battery " + str(level) + " %" if low else guests[0]})')
            close(); time.sleep(4); continue
        job = claim(open_shot)
        if not job: close(); time.sleep(6); continue
        k, f = job
        try:
            if name not in slots.holders().values():
                if guests or not slots.take(name, 5): continue
                subprocess.run([str(ROOT / 'edit/low.sh'), name], check=True, capture_output=True); open_shot = None
            stamp = (OUT / f'{k}.blend').stat().st_mtime
            if open_shot != k:
                ba(name, 'session.open', '--path', str(OUT / f'{k}.blend')); ba(name, 'script', '-', '--root', str(HERE), code=SETUP); open_shot, times = k, []; say(f'{name} opens shot {k}, {len(missing(k))} frames left')
            path(k, f).parent.mkdir(exist_ok=True); tmp = path(k, f).with_name(f'.part-{f:04}-{n}.png'); t = time.time()
            ba(name, 'script', '-', '--root', str(HERE), '--timeout_ms', '600000', '--params', json.dumps({'frame': f, 'path': str(tmp)}), code=FRAME)
            head = tmp.open('rb').read(24)
            if head[16:24] != W.to_bytes(4, 'big') + H.to_bytes(4, 'big'): raise RuntimeError('wrong size')
            if approved(k) and (OUT / f'{k}.blend').stat().st_mtime == stamp: os.replace(tmp, path(k, f))
            else: tmp.unlink(); open_shot = None
            times.append(time.time() - t)
            if len(times) % 24 == 0: say(f'{name} shot {k}: {sorted(times)[len(times) // 2]:.2f} s per frame, {len(missing(k))} left, battery {battery()} %')
        except Exception as e: say(f'{name} shot {k} frame {f}: {str(e)[-240:]}'); close(); time.sleep(8)
        finally:
            with lock: claimed.discard(job)
    close()


def status():
    for k, n in LENGTHS.items(): print(f'shot {k}: {n - len(missing(k)):4} of {n}', 'approved' if approved(k) else ('saved, not approved' if (OUT / f'{k}.blend').is_file() else ''))
    print('left in approved shots:', sum(len(missing(k)) for k in LENGTHS if approved(k)), '| battery', battery(), '% |', slots.holders(), 'waiting', slots.waiting())


if __name__ == '__main__':
    if sys.argv[1:] == ['run']:
        signal.signal(signal.SIGTERM, lambda *_: stop.set()); say('queue started'); T = [threading.Thread(target=worker, args=(n,)) for n in (1, 2)]
        for t in T: t.start()
        for t in T:
            while t.is_alive(): t.join(1)
        say('queue stopped')
    else: status()

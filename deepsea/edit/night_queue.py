"""Keeps both render slots busy until every approved frame of both films exists.

python3 night_queue.py run            the watchman itself, one line per event in night_queue.log
python3 night_queue.py status         what is done, what is left
python3 night_queue.py wait 1 | 2     returns when film 1 or 2 is complete, or when nothing has been rendered for 25 minutes

It starts the same renderers as the artists do (shots/take/final.sh and second/final.sh), so slots, handoffs and resuming work as
always, and it never starts a set that somebody is already rendering. A picture of the second film is rendered once the director has
approved it: second/final/<number>.ok has to be newer than <number>.blend. Jobs named in hold.txt wait.
"""
import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TAKE, SECOND = ROOT / 'shots/take', ROOT / 'second'
LENGTHS = {1: 264, 2: 408, 3: 288, 4: 456, 5: 408}
JOBS = {'animal B': (1, 'animal', 817, 1225), 'animal A': (1, 'animal', 391, 816), 'opening': (1, 'avenue', 1, 216), 'avenue': (1, 'avenue', 217, 439), 'well': (1, 'well', 1201, 1645)}
JOBS |= {f'picture {k}': (2, str(k), 1, n) for k, n in LENGTHS.items()}
JOBS['picture 4'] = (2, '4', 1, 456)  # final hold after the lamp is left alone
HOLD = ROOT / 'edit/hold.txt'  # one job per line that must not be rendered for now
SESSIONS = {1: 'astra_carrier', 2: 'astra_well'}
ORDER = {1: ['well', 'animal B', 'animal A', 'avenue', 'opening', 'picture 5', 'picture 4', 'picture 3', 'picture 2', 'picture 1'],
         2: ['opening', 'avenue', 'animal A', 'animal B', 'well', 'picture 1', 'picture 2', 'picture 3', 'picture 4', 'picture 5']}


def missing(job):
    film, name, a, b = JOBS[job]; folder = (TAKE if film == 1 else SECOND) / 'final' / name
    return [f for f in range(a, b + 1) if not (folder / f'frame_{f:04}.png').is_file()]


def approved(job):
    film, name = JOBS[job][:2]
    if HOLD.is_file() and job in HOLD.read_text().splitlines(): return False
    if film == 1: return True
    ok, blend = SECOND / f'final/{name}.ok', SECOND / f'final/{name}.blend'
    return ok.is_file() and blend.is_file() and ok.stat().st_mtime >= blend.stat().st_mtime


def renderers():
    """Every running renderer: {slot: set of jobs it works on}."""
    found = {}
    for line in subprocess.run(['ps', '-axo', 'pid=,command='], capture_output=True, text=True).stdout.splitlines():
        pid, _, command = line.strip().partition(' '); words = command.split()
        script = next((i for i, w in enumerate(words) if w in ('final_render.py', 'render.py')), None)
        if script is None or '-u' not in words[:script]: continue
        env = subprocess.run(['ps', 'eww', '-o', 'command=', '-p', pid], capture_output=True, text=True).stdout.split()
        session = next((w[11:] for w in env if w.startswith('BA_SESSION=')), 'astra_well'); slot = next(k for k, v in SESSIONS.items() if v == session)
        jobs, args = found.setdefault(slot, set()), words[script + 1:]
        if words[script] == 'render.py': jobs |= {'picture ' + a.split(':')[0] for a in args if a.split(':')[0].isdigit()}; continue
        for i, w in enumerate(args):
            if not w.isalpha(): continue
            span = [int(x) for x in args[i + 1:i + 3] if x.isdigit()]; a, b = span if len(span) == 2 else (0, 9999)
            jobs |= {j for j, (film, name, x, y) in JOBS.items() if film == 1 and name == w and a <= y and b >= x}
    return found


def start(slot, job, first=None):
    film, name, a, b = JOBS[job]; a = first or a
    args = ['./final.sh', name, str(a), str(b)] if film == 1 else ['./final.sh', f'{name}:{a}-{b}']
    log = (ROOT / f'edit/night_slot_{slot}.log').open('a')
    return subprocess.Popen(args, cwd=TAKE if film == 1 else SECOND, env=os.environ | {'BA_SESSION': SESSIONS[slot]}, stdout=log, stderr=log, stdin=subprocess.DEVNULL, start_new_session=True)


LOW, HIGH, PAUSE = 10, 18, ROOT / 'edit/BATTERY_PAUSE'


def battery():
    m = re.search(r'(\d+)%', subprocess.run(['pmset', '-g', 'batt'], capture_output=True, text=True).stdout)
    return int(m.group(1)) if m else 100


def guard(level):
    """The charger gives 23 W and two renders need about 37 W, so the battery runs down while we work. Below LOW both slots are
    taken away from the renderers until it is back at HIGH. An artist who has a slot keeps it."""
    slots = [ROOT / f'edit/WANT_SLOT_{k}' for k in (1, 2)]
    if level <= LOW and not PAUSE.exists(): PAUSE.touch(); say(f'battery at {level} %: rendering pauses until it is at {HIGH} %')
    if not PAUSE.exists(): return
    for f in slots:
        if level >= HIGH:
            if f.is_file() and f.read_text().strip() == 'battery': f.unlink()
        elif not f.exists(): f.write_text('battery\n')
    if level >= HIGH: PAUSE.unlink(); say(f'battery at {level} %: rendering goes on')


def say(text):
    with (ROOT / 'edit/night_queue.log').open('a') as f: f.write(time.strftime('%H:%M:%S ') + text + '\n')


def run():
    say('watchman started'); mine, retry, noted = {}, {1: 0, 2: 0}, 0
    while True:
        level = battery(); guard(level)
        if time.time() - noted > 900: say(f'battery {level} %'); noted = time.time()
        for slot, (job, p) in list(mine.items()):
            if p.poll() is not None:
                say(f'slot {slot}: {job} ended with code {p.returncode}, {len(missing(job))} frames left'); del mine[slot]; retry[slot] = time.time() + (60 if p.returncode else 0)
        busy = renderers(); left = {j: len(missing(j)) for j in JOBS}
        if not any(left.values()): say('everything is rendered'); return
        for slot in (1, 2):
            if slot in busy or slot in mine or time.time() < retry[slot]: continue
            taken = set().union(*busy.values(), {j for j, _ in mine.values()})
            job = next((j for j in ORDER[slot] if left[j] and approved(j) and j not in taken), None); first = None
            if job is None:  # nothing of its own: take the second half of the longest job in the other slot
                job = max((j for j in taken if left[j] > 80 and approved(j)), key=left.get, default=None)
                if job is None: continue
                m = missing(job); first = m[len(m) // 2]
            mine[slot] = (job, start(slot, job, first)); busy = renderers(); say(f'slot {slot}: {job}' + (f' from {first}' if first else '') + f', {left[job]} frames to do')
        time.sleep(15)


def status():
    for j in JOBS:
        n = JOBS[j][3] - JOBS[j][2] + 1
        print(f'film {JOBS[j][0]}  {j:10} {n - len(missing(j)):4} of {n}' + ('' if approved(j) else '   waiting for approval'))
    print('rendering:', {k: sorted(v) for k, v in renderers().items()})


def newest():
    return max((p.stat().st_mtime for d in (TAKE / 'final', SECOND / 'final') for p in d.glob('*/frame_*.png')), default=0)


def wait(film):
    begin = time.time()
    while True:
        if PAUSE.exists(): begin = time.time()
        left = sum(len(missing(j)) for j in JOBS if JOBS[j][0] == film)
        if not left: print(f'film {film}: every frame is there'); return
        if time.time() - max(newest(), begin) > 1500: print(f'film {film}: nothing rendered for 25 minutes, {left} frames left'); status(); return
        time.sleep(20)


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'status'
    {'run': run, 'status': status}[what]() if what in ('run', 'status') else wait(int(sys.argv[2]))

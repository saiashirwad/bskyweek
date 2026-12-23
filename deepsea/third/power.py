"""Watts and frames: how much energy does one finished frame cost right now? usage: power.py <seconds>"""
import glob, os, re, subprocess, sys, time
def load():
    o = subprocess.run(['ioreg', '-rn', 'AppleSmartBattery', '-w', '0'], capture_output=True, text=True).stdout
    g = lambda k: int(re.search(rf'"{k}"=(\d+)', o)[1]); return g('SystemLoad') / 1000, g('SystemPowerIn') / 1000
def frames(t): return [p for p in glob.glob('final/[0-9]*/frame_*.png') if os.path.getmtime(p) >= t]
t0 = time.time(); w = []
while time.time() - t0 < float(sys.argv[1]): w.append(load()); time.sleep(2)
dt = time.time() - t0; n = len(frames(t0)); a = sum(x for x, _ in w) / len(w); i = sum(x for _, x in w) / len(w); shots = sorted({p.split('/')[1] for p in frames(t0)})
print(f'{dt:.0f} s, {n} frames of shots {shots}, load {a:.1f} W, charger {i:.1f} W, {a * dt / max(n, 1):.0f} J per frame, battery loses {(a - i) * dt / max(n, 1):.0f} J per frame, {n / dt:.2f} frames per second')

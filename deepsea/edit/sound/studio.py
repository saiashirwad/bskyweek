"""Film sound from real recordings: orchestra samples (VSCO 2 Community Edition) and NOAA hydrophones. See SOURCES.md.

Tape(seconds) is an empty stereo recording. play() adds a held note of a real instrument, clip() adds a stretch of a
recording, hit() adds one stroke, noise() adds moving silt, and master() adds the hall and writes the file.
Shot(tape, start) does the same with times counted from the start of a shot.
Level curves are lists of (time, dB) and move smoothly between the points. Anything at or below -70 dB is silent.
"""
import os

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, resample, sosfiltfilt

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ORCHESTRA, NOAA = os.path.join(HERE, 'sources/orchestra/'), os.path.join(HERE, 'sources/noaa/')

# instrument -> (seat from left 0 to right 1, {midi note: [soft recording, full recording]})
SECTIONS = {
    'basses': (0.68, {28: ['BKCtbss_SusNV_E0_v3_rr1'], 31: ['BKCtbss_SusNV_G0_v3_rr1'], 36: ['BKCtbss_SusNV_C1_v1_rr1', 'BKCtbss_SusNV_C1_v3_rr1'], 38: ['BKCtbss_SusNV_D1_v1_rr1', 'BKCtbss_SusNV_D1_v3_rr1'], 45: ['BKCtbss_SusNV_A1_v1_rr1', 'BKCtbss_SusNV_A1_v3_rr1']}),
    'cellos': (0.62, {m: [f'susvib_{n}_v1_1', f'susvib_{n}_v3_1'] for m, n in ((36, 'C1'), (40, 'E1'), (43, 'G1'), (50, 'D2'), (53, 'F2'), (57, 'A2'), (60, 'C3'))}),
    'violas': (0.46, {m: [f'ViolaEns_susvib_{n}_v1_1', f'ViolaEns_susvib_{n}_v2_1'] for m, n in ((50, 'D2'), (62, 'D3'), (65, 'F3'), (69, 'A3'))}),
    'violins': (0.32, {m: [f'VlnEns_susVib_{n}_v1'] for m, n in ((62, 'D3'), (66, 'Fs3'), (69, 'A3'), (76, 'E4'), (79, 'G4'), (83, 'B4'), (86, 'D5'))}),
    'violins_full': (0.32, {m: [f'VlnEns_susVib_{n}_v1', f'VlnEns_susVib_{n}_v2'] for m, n in ((62, 'D3'), (69, 'A3'), (76, 'E4'), (86, 'D5'))}),
    'cellos_trem': (0.62, {m: [f'trem_{n}_v1_1', f'trem_{n}_v2_1'] for m, n in ((43, 'G1'), (50, 'D2'), (57, 'A2'), (60, 'C3'))}),
    'violas_trem': (0.46, {m: [f'Violas_trem_{n}_v1_rr1', f'Violas_trem_{n}_v2_rr1'] for m, n in ((52, 'E2'), (62, 'D3'), (65, 'F3'), (69, 'A3'))}),
    'violins_trem': (0.32, {m: [f'VlnEns_Trem_{n}_v1', f'VlnEns_Trem_{n}_v2'] for m, n in ((62, 'D3'), (69, 'A3'), (76, 'E4'), (86, 'D5'))}),
    'trombones': (0.6, {46: ['tenortbn_sus_As1_v3_1'], 41: ['tenortbn_sus_F1_v1_1', 'tenortbn_sus_F1_v3_1'], 50: ['tenortbn_sus_D2_v1_1', 'tenortbn_sus_D2_v3_1']}),
    'horns': (0.38, {m: [f'MOHorn_sus_{n}_v1_1', f'MOHorn_sus_{n}_v2_1'] for m, n in ((46, 'As1'), (50, 'D2'), (53, 'F2'), (57, 'A2'))}),
    'tuba': (0.56, {m: [f'Tuba3_sus_{n}_v2_rr1_Mid'] for m, n in ((34, 'As0'), (39, 'Ds1'), (41, 'F1'))}),
    'organ': (0.5, {m: [f'NT5_PedalQuiet_{n}_rr1'] for m, n in ((36, '064'), (39, '067'), (42, '070'), (45, '073'), (48, '076'), (51, '079'), (54, '082'))}),
}


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def band(x, lo=None, hi=None, order=2):
    if lo: x = sosfiltfilt(butter(order, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfiltfilt(butter(order, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x


def smooth(x, seconds):
    n = max(1, int(seconds * SR)); k = np.hanning(n + 2)[1:-1]
    return fftconvolve(np.pad(x, n, mode='edge'), k / k.sum(), 'same')[n:-n]


def level(points, n, t0=0.0):
    """Gain per sample for a curve of (time, dB)."""
    t = t0 + np.arange(n) / SR; T, D = [p[0] for p in points], [p[1] for p in points]
    i = np.clip(np.searchsorted(T, t, 'right') - 1, 0, max(0, len(T) - 2)); T, D = np.array(T, float), np.array(D, float)
    if len(T) == 1: db = np.full(n, D[0])
    else:
        u = np.clip((t - T[i]) / np.maximum(T[i + 1] - T[i], 1e-6), 0, 1); u = u * u * (3 - 2 * u); db = D[i] + (D[i + 1] - D[i]) * u
    return np.where(db <= -69.9, 0, 10 ** (db / 20)) * np.clip((db + 70) / 12, 0, 1)


def read(path, speed=1.0):
    """A recording as 48 kHz stereo. speed 0.5 plays it at half speed and an octave lower."""
    x, sr = sf.read(path, always_2d=True); x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
    pad = sr // 2; x = np.pad(x, ((pad, pad), (0, 0))); n = int(round(len(x) * SR / sr / speed)); cut = int(round(pad * SR / sr / speed))
    return resample(x, n, axis=0)[cut:-cut]


def declick(x, limit=18, near=2400, width=40):
    """Removes clicks from the recording of a held note: single steps far larger than anything around them."""
    fixed = 0
    for c in range(x.shape[1]):
        d = np.abs(np.diff(x[:, c], 2)); w = np.sqrt(np.convolve(d ** 2, np.ones(2 * near) / (2 * near), 'same')) + 1e-9; hot = np.where(d > limit * w)[0]
        for group in np.split(hot, np.where(np.diff(hot) > width)[0] + 1) if len(hot) else []:
            a, b = group[0] - width, group[-1] + width + 2
            if a < width or b > len(x) - width or b - a > 12 * width: continue
            t = np.arange(a - width, b + width); keep = (t < a) | (t >= b); fit = np.polynomial.Polynomial.fit(t[keep], x[t[keep], c], 5); line = fit(np.arange(a, b))
            edge = np.linspace(x[a - 1, c] - fit(a - 1), x[b, c] - fit(b), b - a); x[a:b, c] = line + edge; fixed += 1
    return fixed


_held = {}


def held(name, ratio, seconds, offset):
    """The steady part of a held note at an even level, joined to itself when the line is longer than the bow."""
    key = (name, round(ratio, 5))
    if key not in _held:
        x = read(ORCHESTRA + name + '.wav', ratio); declick(x); e = np.sqrt(smooth((x ** 2).mean(1), 0.35)); on = np.where(e > e.max() * 0.45)[0]
        if on[-1] - on[0] < 2.5 * SR: on = np.where(e > np.percentile(e[int(0.4 * SR):], 70) * 0.5)[0]; on = on[on > 0.25 * SR]  # a loud first stroke hides the steady part
        a, b = on[0] + int(0.35 * SR), on[-1] - int(0.35 * SR); y, e = x[a:b], e[a:b]; _held[key] = y / np.maximum(e, e.max() * 0.2)[:, None]
    y, n, fade = _held[key], int(seconds * SR), int(1.1 * SR); out, at = np.zeros((n, 2)), 0; pos = int(offset * (len(y) - 2.4 * SR)) if len(y) > 2.6 * SR else 0
    while at < n:
        s = y[pos:].copy(); f = min(fade, len(s) // 2); r = np.sin(np.linspace(0, np.pi / 2, f))[:, None]
        if at: s[:f] *= r
        s[-f:] *= r[::-1]; m = min(len(s), n - at); out[at:at + m] += s[:m]; at += len(s) - f; pos = 0
    return out


class Tape:
    def __init__(self, seconds, seed=7):
        self.n = int(seconds * SR); self.dry, self.wet = np.zeros((self.n, 2)), np.zeros((self.n, 2)); self.rng = np.random.default_rng(seed)

    def put(self, x, t0, send):
        a = int(round(t0 * SR)); s, e = max(0, -a), min(len(x), self.n - a)
        if e > s: self.dry[a + s:a + e] += x[s:e] * (1 - 0.55 * send); self.wet[a + s:a + e] += x[s:e] * send

    def play(self, section, midi, curve, send=0.5, dark=None):
        """A section holds one note. It moves from its soft to its full recording as it gets louder, as real players do."""
        seat, notes = SECTIONS[section]; near = min(notes, key=lambda m: abs(m - midi)); ratio = hz(midi) / hz(near); t0, t1 = curve[0][0], curve[-1][0]; n = int((t1 - t0) * SR)
        layers = [held(f, ratio, t1 - t0, self.rng.uniform(0, 0.5))[:n] for f in notes[near]]; g = level(curve, n, t0)
        if len(layers) == 2:
            v = np.clip((20 * np.log10(np.maximum(g, 1e-6)) + 40) / 16, 0, 1) * np.pi / 2; x = layers[0] * np.cos(v)[:, None] + layers[1] * np.sin(v)[:, None]
        else: x = layers[0]
        if dark: x = band(x, hi=dark)
        self.put(x * g[:, None] * np.array([np.cos(seat * np.pi / 2), np.sin(seat * np.pi / 2)]) * 1.414, t0, send)

    def clip(self, path, src, at, curve, speed=1.0, lo=None, hi=None, send=0.6, pan=0.5, tone=None):
        """Seconds src[0] to src[1] of a recording, starting at film time `at`, evened out to the level curve."""
        x = read(path, speed)[int(src[0] / speed * SR):int(src[1] / speed * SR)]; x = band(x, lo, hi)
        if tone: x = tone(x)
        x = x / (np.sqrt((x ** 2).mean()) + 1e-9); n = len(x); f = min(int(0.4 * SR), n // 3); r = np.sin(np.linspace(0, np.pi / 2, f))[:, None] ** 2; x[:f] *= r; x[-f:] *= r[::-1]
        self.put(x * level(curve, n, at)[:, None] * np.array([np.cos(pan * np.pi / 2), np.sin(pan * np.pi / 2)]) * 1.414, at, send)

    def hit(self, path, at, db, speed=1.0, lo=None, hi=None, send=0.7, pan=0.5, ring=None):
        """One stroke, placed where it starts to sound. db is its peak. It rings out, or fades within `ring` seconds."""
        x = band(read(path, speed), lo, hi); p = np.abs(x).max(1); x = x[max(0, int(np.argmax(p > p.max() * 0.1)) - 240):] / p.max(); f = min(SR // 200, len(x)); x[:f] *= np.linspace(0, 1, f)[:, None]
        if ring: x = x[:int(ring * SR)]
        f = min(int(ring * SR * 0.6) if ring else SR // 2, len(x)); x[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None]; self.put(x * 10 ** (db / 20) * np.array([np.cos(pan * np.pi / 2), np.sin(pan * np.pi / 2)]) * 1.414, at, send)

    def noise(self, curve, lo, hi, send=0.3, grain=0.5):
        """Silt and water on the move: soft filtered noise with the uneven flow of sand."""
        t0, t1 = curve[0][0], curve[-1][0]; n = int((t1 - t0) * SR); x = band(self.rng.standard_normal((n, 2)), lo, hi); x /= np.sqrt((x ** 2).mean())
        w = np.stack([smooth(self.rng.standard_normal(n), 0.09) for _ in range(2)], 1); w = w / w.std(); x *= np.clip(1 + grain * w, 0, 3); self.put(x * level(curve, n, t0)[:, None], t0, send)

    def hall(self, seconds=(6.0, 4.8, 2.4, 1.0)):
        """A very large dark space: noise that dies away faster the higher it is."""
        n = int(7 * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2)); edges = [(None, 220), (220, 1100), (1100, 4200), (4200, None)]
        for (lo, hi), rt, g in zip(edges, seconds, (0.8, 1.0, 0.75, 0.3)): ir += band(self.rng.standard_normal((n, 2)), lo, hi, 1) * (10 ** (-3 * t / rt))[:, None] * g
        ir *= np.clip(t / 0.09, 0, 1)[:, None] ** 0.7; mid = ir.mean(1, keepdims=True); ir = mid + band(ir - mid, lo=130); ir /= np.sqrt((ir ** 2).sum(0).mean())
        return np.pad(ir, ((int(0.045 * SR), 0), (0, 0)))

    def master(self, path, lufs_gain_db=0.0, wet=0.9, ceiling=0.8, fade=1.2, mute=None):
        """Adds the hall, limits the peaks and writes the file. mute is a gain per sample that also silences the hall."""
        rev = np.stack([fftconvolve(self.wet[:, c], h, 'full')[:self.n] for c, h in enumerate(self.hall().T)], 1); x = band(self.dry + rev * wet, lo=24) * 10 ** (lufs_gain_db / 20)
        if mute is not None: x *= mute[:, None]
        # limiter: looks ahead 8 ms and lets go slowly, so loud passages keep their shape
        p = np.abs(x).max(1); k = int(0.008 * SR); need = np.minimum(1, ceiling / np.maximum(p, 1e-9)); m = need.copy()
        for s in [2 ** i for i in range(int(np.log2(k)) + 1)]: m[:-s] = np.minimum(m[:-s], m[s:]); m[s:] = np.minimum(m[s:], m[:-s])
        g = np.minimum(smooth(m, 0.12), m if m.min() > 0.98 else smooth(m, 0.02)); x *= g[:, None]; x *= np.clip((self.n - np.arange(self.n)) / (fade * SR), 0, 1)[:, None] ** 1.5
        x = np.clip(x, -0.89, 0.89); sf.write(path, x, SR, subtype='PCM_24'); return x, float(g.min())


class Shot:
    def __init__(self, tape, start, seed=7):
        self.t, self.s = tape, start; tape.rng = np.random.default_rng(seed)

    def move(self, curve): return [(a + self.s, b) for a, b in curve]
    def play(self, section, midi, curve, **k): self.t.play(section, midi, self.move(curve), **k)
    def clip(self, path, src, at, curve, **k): self.t.clip(path, src, at + self.s, self.move(curve), **k)
    def noise(self, curve, *a, **k): self.t.noise(self.move(curve), *a, **k)
    def hit(self, path, at, db, **k): self.t.hit(path, at + self.s, db, **k)

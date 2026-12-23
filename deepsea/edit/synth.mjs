// Instruments, reverb and mastering shared by the film score and the clips. studio(seconds) gives an empty tape;
// finish(path, sections) writes it as a WAV file and prints the loudness of each named section.
import fs from 'node:fs';

export function studio(LEN) {
const SR = 48000, N = Math.round(SR * LEN), TAU = Math.PI * 2;
const dry = [new Float64Array(N), new Float64Array(N)], wet = [new Float64Array(N), new Float64Array(N)];

// ---------------------------------------------------------------- tools
let seed = 20261222;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const noise = () => rnd() * 2 - 1;
const mix = (a, b, t) => a + (b - a) * t;
const pan = (p) => [Math.cos(p * Math.PI / 2), Math.sin(p * Math.PI / 2)];
const curve = (...pts) => (t) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i], u = (t - a) / (b - a); return mix(x, y, u * u * (3 - 2 * u)); }
  return pts[pts.length - 1][1];
};
class Saw { // band-limited
  constructor(f) { this.f = f; this.p = rnd(); }
  run(m = 1) {
    const dt = this.f * m / SR; this.p += dt; if (this.p >= 1) this.p -= 1;
    let p = this.p, b = 0;
    if (p < dt) { p /= dt; b = p + p - p * p - 1; } else if (p > 1 - dt) { p = (p - 1) / dt; b = p * p + p + p + 1; }
    return 2 * this.p - 1 - b;
  }
}
class Filter { // state variable, unity gain at the band-pass centre
  constructor() { this.a = 0; this.b = 0; this.lp = 0; this.bp = 0; this.hp = 0; }
  run(x, fc, q) {
    const g = Math.tan(Math.PI * Math.min(fc, SR * 0.45) / SR), k = 1 / q, v1 = (this.a + g * (x - this.b)) / (1 + g * (g + k)), v2 = this.b + g * v1;
    this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b; this.lp = v2; this.bp = v1 * k; this.hp = x - k * v1 - v2;
  }
}
// fn(local time, film time) -> [left, right]; send is how much of it goes to the reverb
function add(t0, dur, fn, send = 0.3) {
  const a = Math.round(t0 * SR), b = Math.min(N, Math.round((t0 + dur) * SR)), d = 1 - send * 0.6;
  for (let i = Math.max(0, a); i < b; i++) { const [l, r] = fn((i - a) / SR, i / SR); dry[0][i] += l * d; dry[1][i] += r * d; wet[0][i] += l * send; wet[1][i] += r * send; }
}

// ---------------------------------------------------------------- instruments
function strings(t0, t1, notes, { voices = 4, spread = 0.0045, cutoff, level, send = 0.45, vib = 0.002, trem = 0 }) {
  const v = notes.flatMap((f, n) => Array.from({ length: voices }, (_, k) => { const d = voices > 1 ? k / (voices - 1) * 2 - 1 : 0; return { s: new Saw(f * (1 + d * spread + 0.0008 * noise())), p: pan(0.5 + d * 0.4), r: 4.2 + rnd() * 1.4, h: rnd() * TAU, w: 1 / Math.sqrt(1 + n * 0.5) }; }));
  const L = [new Filter(), new Filter()], R = [new Filter(), new Filter()];
  add(t0, t1 - t0, (t, T) => {
    let l = 0, r = 0; for (const o of v) { const x = o.s.run(1 + vib * Math.sin(TAU * o.r * t + o.h)) * o.w; l += x * o.p[0]; r += x * o.p[1]; }
    const fc = cutoff(T), g = level(T) * (1 - trem * (0.5 + 0.5 * Math.sin(TAU * 5.6 * t))) * 1.6 / Math.sqrt(v.length);
    L[0].run(l, fc, 0.8); L[1].run(L[0].lp, fc * 1.4, 0.6); R[0].run(r, fc, 0.8); R[1].run(R[0].lp, fc * 1.4, 0.6);
    return [Math.tanh(L[1].lp * g), Math.tanh(R[1].lp * g)];
  }, send);
}
function choir(t0, t1, notes, { level, send = 0.65 }) {
  const v = notes.flatMap((f) => [-1, 0, 1].map((d) => ({ s: new Saw(f * (1 + d * 0.0045 + 0.001 * noise())), p: pan(0.5 + d * 0.38), r: 4.6 + rnd(), h: rnd() * TAU })));
  const F = [[640, 7, 1], [1080, 8, 0.5], [2650, 10, 0.14]], L = F.map(() => new Filter()), R = F.map(() => new Filter()), bl = new Filter(), br = new Filter();
  add(t0, t1 - t0, (t, T) => {
    let l = 0, r = 0; for (const o of v) { const x = o.s.run(1 + 0.0045 * Math.sin(TAU * o.r * t + o.h)); l += x * o.p[0]; r += x * o.p[1]; }
    l += noise() * 0.6; r += noise() * 0.6; // breath
    let a = 0, b = 0; for (let i = 0; i < 3; i++) { const [f, q, g] = F[i]; L[i].run(l, f, q); R[i].run(r, f, q); a += L[i].bp * g; b += R[i].bp * g; }
    bl.run(l, 420, 0.7); br.run(r, 420, 0.7); const g = level(T) * 1.8 / Math.sqrt(v.length);
    return [(a + bl.lp * 0.35) * g, (b + br.lp * 0.35) * g];
  }, send);
}
function bell(t, f, { gain = 0.2, at = 0.5, dur = 5, send = 0.8, soft = 1 } = {}) {
  const P = [[1, 1, 1], [2.003, 0.5, 0.7], [2.76, 0.34, 0.45], [4.07, 0.17, 0.3], [5.42, 0.12, 0.2], [8.93, 0.05, 0.1]], p = pan(at);
  add(t, dur, (x) => { let s = 0; for (const [k, a, d] of P) s += (k === 1 ? a : a * soft) * Math.sin(TAU * f * k * x) * Math.exp(-x * 4 / (dur * d)); s *= gain * Math.min(1, x / 0.007); return [s * p[0], s * p[1]]; }, send);
}
function boom(t, { gain = 0.8, from = 74, to = 33, dur = 3.2, send = 0.4 } = {}) {
  let ph = 0; const f = new Filter();
  add(t, dur, (x) => { ph += mix(to, from, Math.exp(-x * 7)) / SR; f.run(noise(), 210, 0.7); const s = (Math.sin(TAU * ph) + 0.35 * Math.sin(TAU * ph * 2) + 0.16 * Math.sin(TAU * ph * 3)) * Math.exp(-x * 3.6 / dur * 1.6) * Math.min(1, x / 0.012) + f.lp * 0.9 * Math.exp(-x * 11); return [s * gain, s * gain]; }, send);
}
function call(t0, dur, path, { gain = 0.5, send = 0.7, at = 0.5, dark = 3000 } = {}) { // the animals
  let ph = 0; const a = new Filter(), b = new Filter(), c = new Filter(), p = pan(at), shape = curve([0, 0], [0.16, 1], [0.7, 0.85], [1, 0]), v1 = curve([0, 230], [0.4, 520], [0.75, 380], [1, 210]), v2 = curve([0, 620], [0.35, 1250], [0.8, 880], [1, 560]);
  add(t0, dur, (x) => {
    const u = x / dur; ph += path(u) * (1 + 0.007 * Math.sin(TAU * 4.7 * x) * u) / SR; let s = 0; for (let k = 1; k <= 18; k++) s += Math.sin(TAU * ph * k) / Math.pow(k, 0.85);
    s *= 1 + 0.4 * Math.sin(TAU * ph * 0.5); s += noise() * 0.25;
    a.run(s, v1(u), 3.2); b.run(s, v2(u), 4.5); c.run(a.bp * 1.3 + b.bp * 0.75 + s * 0.1, dark, 0.7); const y = c.lp * shape(u) * gain; return [y * p[0], y * p[1]];
  }, send);
}
function rush(t0, t1, level, fc, { q = 0.9, at = () => 0.5, send = 0.3, chatter = 0 } = {}) { // moving water, moving stone
  const a = new Filter(), b = new Filter(); let g = 1, k = 0;
  add(t0, t1 - t0, (t, T) => { if (chatter && --k <= 0) { g = 1 - chatter * rnd(); k = SR / (9 + rnd() * 22); } const f = fc(T), p = pan(at(T)), v = level(T) * g; a.run(noise(), f, q); b.run(noise(), f * 1.08, q); return [a.bp * v * p[0] * 3, b.bp * v * p[1] * 3]; }, send);
}
function crack(t, gain, at) { const a = new Filter(), b = new Filter(), p = pan(at), f = 700 + rnd() * 1500; add(t, 0.7, (x) => { const n = noise(); a.run(n, f, 2.5); b.run(n, 120, 1.2); const s = (a.bp * Math.exp(-x * 38) * 1.4 + b.bp * Math.exp(-x * 13) * 2.4) * gain; return [s * p[0], s * p[1]]; }, 0.7); }
function creak(t, dur, f0, gain, at) { let ph = 0, j = 1, k = 0; const a = new Filter(), p = pan(at); add(t, dur, (x) => { if (--k <= 0) { j = 1 + noise() * 0.09; k = SR / (14 + rnd() * 30); } const u = x / dur; ph += f0 * j * (1 + 0.35 * u) / SR; const s = Math.sin(TAU * ph + 3.2 * Math.sin(TAU * ph * 1.41)); a.run(s, 620 + 500 * u, 3); const y = a.bp * Math.sin(Math.PI * u) ** 2 * gain; return [y * p[0], y * p[1]]; }, 0.75); }

// ---------------------------------------------------------------- water, always
function water(lv) {
  const c = [0, 1].map(() => ({ b: 0, lo: new Filter(), hi: new Filter() }));
  add(0, LEN, (t, T) => c.map((o, k) => { o.b = o.b * 0.998 + noise() * 0.06; o.lo.run(o.b, 150 + 60 * Math.sin(TAU * 0.07 * T + k * 2), 0.7); o.hi.run(noise(), 900 + 300 * Math.sin(TAU * 0.05 * T + k), 0.6); return (o.lo.lp * 0.42 + o.hi.bp * 0.018) * lv(T); }), 0.1);
}

// ---------------------------------------------------------------- a drowned cathedral
function reverb(inp, t60, damp) {
  const D = [2633, 3079, 3659, 4297, 4993, 5783, 6661, 7681], buf = D.map((d) => new Float64Array(d)), ix = new Int32Array(8), lp = new Float64Array(8), y = new Float64Array(8), g = D.map((d) => Math.pow(10, -3 * d / SR / t60)), c = Math.exp(-TAU * damp / SR), pre = Math.round(0.04 * SR);
  const A = [[347, 1051], [401, 947]].map((q) => q.map((d) => ({ b: new Float64Array(d), i: 0 }))), out = [new Float64Array(N), new Float64Array(N)], h = [new Filter(), new Filter()];
  const diffuse = (x, k) => { for (const a of A[k]) { const z = a.b[a.i], v = x + z * 0.62; a.b[a.i] = v; a.i = (a.i + 1) % a.b.length; x = z - v * 0.62; } return x; };
  for (let i = 0; i < N; i++) {
    const L = diffuse(i >= pre ? inp[0][i - pre] : 0, 0), R = diffuse(i >= pre ? inp[1][i - pre] : 0, 1); let s = 0;
    for (let k = 0; k < 8; k++) { y[k] = buf[k][ix[k]]; s += y[k]; } s *= 0.25;
    for (let k = 0; k < 8; k++) { const x = (y[k] - s) * g[k] + (k & 1 ? R : L) * 0.45; lp[k] = x * (1 - c) + lp[k] * c; buf[k][ix[k]] = lp[k]; ix[k] = (ix[k] + 1) % D[k]; }
    h[0].run((y[0] - y[2] + y[4] - y[6] + 0.5 * (y[1] - y[5])) * 0.6, 48, 0.7); h[1].run((y[1] - y[3] + y[5] - y[7] + 0.5 * (y[2] - y[6])) * 0.6, 48, 0.7); out[0][i] = h[0].hp; out[1][i] = h[1].hp;
  }
  return out;
}
function finish(path, sections) {
const rev = reverb(wet, 7.5, 3200), master = [new Float64Array(N), new Float64Array(N)]; let peak = 0;
for (let c = 0; c < 2; c++) { const h = new Filter(); for (let i = 0; i < N; i++) { h.run(dry[c][i] + rev[c][i], 27, 0.7); const x = Math.tanh(h.hp * 0.9) * Math.min(1, (N - i) / (SR * 0.8)); master[c][i] = x; peak = Math.max(peak, Math.abs(x)); } }
const G = 0.86 / peak, file = Buffer.alloc(44 + N * 8);
file.write('RIFF', 0); file.writeUInt32LE(36 + N * 8, 4); file.write('WAVEfmt ', 8); file.writeUInt32LE(16, 16); file.writeUInt16LE(3, 20); file.writeUInt16LE(2, 22); file.writeUInt32LE(SR, 24); file.writeUInt32LE(SR * 8, 28); file.writeUInt16LE(8, 32); file.writeUInt16LE(32, 34); file.write('data', 36); file.writeUInt32LE(N * 8, 40);
for (let i = 0; i < N; i++) { file.writeFloatLE(master[0][i] * G, 44 + i * 8); file.writeFloatLE(master[1][i] * G, 48 + i * 8); }
fs.writeFileSync(path, file);
const rms = (a, b) => { let s = 0; for (let i = a * SR; i < b * SR; i++) s += master[0][Math.floor(i)] ** 2; return (10 * Math.log10(s / ((b - a) * SR)) + 20 * Math.log10(G)).toFixed(1); };
console.log(JSON.stringify({ peakBefore: peak.toFixed(3), rmsDb: Object.fromEntries(Object.entries(sections).map(([k, [a, b]]) => [k, rms(a, b)])) }));
}

return { SR, TAU, rnd, noise, mix, pan, curve, Filter, add, strings, choir, bell, boom, call, rush, crack, creak, water, finish };
}

// Grown, shell-like architecture. One unit is about 40 m, so a floor is roughly 0.1.
import bpy from 'bpy';
import { TAU, clamp, lerp, smooth, rng, fbm, Geo, toObject, material, library, pad } from './core.js';
const D = bpy.data;

// materials: 0 shell with windows, 1 dark metal trim, 2 warm glow, 3 glass, 4 cool glow, 5 garden
export function cityMats({ shell = [0.34, 0.40, 0.42], shell2 = [0.10, 0.15, 0.19], warm = [1, 0.52, 0.16], cool = [0.12, 0.85, 1], lit = 0.42, power = 5, tag = '' } = {}) {
  const wall = material('Shell' + tag, (N) => {
    const d = N.dat(), rnd = N.rand(), nz = N.abs(N.sep(N.geom('Normal'))[2]);
    const u = N.times(d.a, 12.5), v = N.times(d.b, 9.5), fu = N.fract(u), fv = N.fract(v), row = N.floor(v);
    const seed = N.plus(N.times(rnd, 91.7), N.times(d.c, 13.1));
    const w = N.white(N.comb(N.floor(u), row, seed)), rowR = N.white(N.comb(row, seed, 3.3)).val;
    const block = N.noise(N.comb(N.times(d.a, 1.7), N.times(d.b, 0.9), seed), 1.6, 2).fac;
    const pane = N.times(N.times(N.gt(fu, 0.22), N.lt(fu, 0.8)), N.times(N.gt(fv, 0.24), N.lt(fv, 0.74)));
    const on = N.lt(w.val, N.times(N.map(block, 0.34, 0.66, 0.12, 1.75), lit));
    const upright = N.lt(nz, 0.6);
    const win = N.times(N.times(pane, on), upright);
    const band = N.times(N.times(N.gt(rowR, 0.915), N.times(N.gt(fv, 0.36), N.lt(fv, 0.62))), upright);
    const hue = N.sep(w.color);
    const wc = N.ramp(hue[1], [[0, warm], [0.55, [1, 0.66, 0.3]], [0.8, [1, 0.86, 0.62]], [0.9, cool]], 'CONSTANT');
    const streak = N.noise(N.comb(N.times(d.a, 9), N.times(d.b, 1.2), seed), 2.2, 5, 0.62).fac;
    const base = N.mixc(N.map(streak, 0.3, 0.72), shell2, shell);
    const grime = N.map(d.b, 0, 0.9, 0.45, 1);
    const surf = N.bsdf({ 'Base Color': N.mixc(1, base, N.comb(grime, grime, grime), 'MULTIPLY'), Roughness: 0.42, Metallic: 0.15, 'Coat Weight': 0.25, Normal: N.bump(streak, 0.25, 0.03) });
    const glow = N.emit(wc, N.times(win, N.map(hue[2], 0, 1, power * 0.35, power * 1.5)));
    const line = N.emit(cool, N.times(band, power * 0.55));
    N.out(N.fog(N.adds(N.adds(surf, glow), line)));
  });
  const trim = material('Trim' + tag, (N) => {
    const n = N.noise(N.coord('Object'), 9, 4).fac;
    N.out(N.fog(N.bsdf({ 'Base Color': N.mixc(n, [0.03, 0.045, 0.055], [0.13, 0.16, 0.17]), Metallic: 0.8, Roughness: N.map(n, 0.3, 0.7, 0.25, 0.55) })));
  });
  const hot = material('Lamp warm' + tag, (N) => N.out(N.fog(N.emit(warm, power * 1.7))));
  const glass = material('Glass' + tag, (N) => {
    const f = N.facing(0.35), d = N.dat();
    const rib = N.max(N.gt(N.fract(N.times(d.a, 9)), 0.9), N.gt(N.fract(N.times(d.b, 8)), 0.9));
    const rim = N.pow(f, 2.2);
    const s = N.emit(N.mixc(rim, [0.5, 0.85, 0.7], [0.55, 0.95, 1]), N.times(N.plus(N.times(rim, 0.85), N.plus(0.05, N.times(rib, 0.22))), N.clear()));
    const gl = N.add('ShaderNodeBsdfGlossy', {}, { Color: [0.7, 0.9, 1, 1], Roughness: 0.08 }).outputs[0];
    N.out(N.adds(N.mixs(N.times(N.plus(0.06, N.times(rim, 0.3)), N.clear()), N.glass0([0.88, 0.96, 0.97]), gl), s));
  }, { blend: true });
  const cold = material('Lamp cool' + tag, (N) => N.out(N.fog(N.emit(cool, power * 1.25))));
  const garden = material('Garden' + tag, (N) => {
    const n = N.noise(N.coord('Object'), 14, 3).fac, c = N.ramp(n, [[0.3, [0.01, 0.07, 0.035]], [0.6, [0.05, 0.3, 0.12]], [0.75, [0.3, 0.6, 0.2]]]);
    N.out(N.fog(N.adds(N.bsdf({ 'Base Color': c, Roughness: 0.7 }), N.emit(c, 0.9))));
  });
  return [wall, trim, hot, glass, cold, garden];
}

// ---------------------------------------------------------------- parts
const ring = (g, z, r, w = 0.05, h = 0.03, glow = 2, seg = 28) => {
  g.mat = 1; g.lathe([[r - w, z - h], [r, z - h * 0.6], [r + w, z - h * 0.2], [r + w, z + h * 0.35], [r - w * 0.4, z + h]], seg);
  if (glow) { g.mat = glow; g.lathe([[r + w * 1.02, z - h * 0.15], [r + w * 1.06, z + h * 0.05], [r + w * 1.02, z + h * 0.25]], seg); }
  g.mat = 0;
};
const mast = (g, z, h, r = 0.012, glow = 2) => {
  g.mat = 1; g.tube([[0, 0, z], [0, 0, z + h * 0.6], [0, 0, z + h]], (t) => r * (1 - t * 0.7), 6);
  g.mat = glow; g.sphere(0, 0, z + h, r * 2.1, 8, 6); g.mat = 0;
};

export function spire(g, R, H, r) {
  const k = R.range(0.55, 0.72), n = R.int(2, 4), id = R() * 50;
  g.mat = 0;
  g.lathe([[r * 1.5, -0.4], [r * 1.42, 0], [r * 1.05, H * 0.05], [r * 0.86, H * 0.13], [r * 0.8, H * 0.34], [r * 0.7, H * k], [r * 0.92, H * (k + 0.035)], [r * 0.95, H * (k + 0.07)], [r * 0.6, H * (k + 0.1)], [r * 0.46, H * 0.84], [r * 0.2, H * 0.93], [r * 0.05, H]], 28, { id, uvR: r });
  for (let i = 0; i < n; i++) ring(g, H * lerp(0.14, k - 0.04, i / Math.max(1, n - 1)), r * lerp(0.86, 0.74, i / n), 0.05 + r * 0.16, 0.028, R() < 0.7 ? 2 : 4);
  ring(g, H * (k + 0.085), r * 0.8, r * 0.34, 0.03, 4);
  mast(g, H * 0.98, H * 0.16, 0.014, R() < 0.5 ? 2 : 4);
}
export function stack(g, R, H, r) {
  const n = R.int(5, 9), id = R() * 50;
  g.mat = 0; g.lathe([[r * 0.8, -0.4], [r * 0.62, 0], [r * 0.5, H * 0.1], [r * 0.42, H * 0.92], [r * 0.15, H]], 20, { id, uvR: r * 0.6 });
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), z = lerp(H * 0.12, H * 0.92, Math.pow(t, 0.9)), w = r * lerp(1.35, 0.62, t) * R.range(0.82, 1.1), h = H * 0.028 + 0.03;
    g.mat = 0; g.lathe([[r * 0.4, z - h * 1.4], [w * 0.86, z - h * 0.5], [w * 0.92, z + h * 0.4]], 30, { id: id + i, uvR: w });
    g.mat = 1; g.lathe([[w * 0.86, z - h * 0.52], [w, z - h * 0.45], [w, z - h * 0.3], [w * 0.9, z - h * 0.28]], 30);
    g.lathe([[w * 0.92, z + h * 0.4], [w * 1.02, z + h * 0.48], [w * 0.98, z + h * 0.62], [r * 0.4, z + h * 0.9]], 30);
    if (R() < 0.6) { g.mat = R() < 0.7 ? 2 : 4; g.lathe([[w * 1.022, z + h * 0.46], [w * 1.03, z + h * 0.54], [w * 1.0, z + h * 0.62]], 30); }
  }
  mast(g, H * 0.99, H * 0.2, 0.012);
}
export function bulb(g, R, H, r) {
  const id = R() * 50, ribs = R.int(7, 12), prof = [[r * 0.75, -0.4], [r * 0.7, 0]];
  for (let i = 0; i <= 34; i++) {
    const t = i / 34, q = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.75) * (1.18 - 0.55 * t) + 0.42 * (1 - t) + 0.03;
    prof.push([r * q, H * (0.02 + 0.88 * t)]);
  }
  g.mat = 0; g.lathe(prof, 64, { id, uvR: r, mod: (th, t) => 1 + 0.055 * Math.pow(Math.abs(Math.cos(th * ribs / 2)), 3) * smooth(0, 0.2, t) });
  ring(g, H * 0.06, r * 0.98, 0.06, 0.03, 2);
  mast(g, H * 0.9, H * 0.24, 0.014, 4);
}
export function twist(g, R, H, r) {
  const id = R() * 50, turn = R.range(0.6, 1.9) * (R() < 0.5 ? -1 : 1), sides = R.pick([3, 4, 5]), per = TAU * r;
  const rad = (th) => 1 / Math.pow(Math.pow(Math.abs(Math.cos(th * sides / 4)), 5) + Math.pow(Math.abs(Math.sin(th * sides / 4)), 5), 0.2);
  g.mat = 0;
  g.surf(60, 60, (u, v) => {
    const th = u * TAU, w = r * lerp(1.0, 0.42, Math.pow(v, 1.3)) * rad(th) * 0.86, a = th + turn * v;
    return [Math.cos(a) * w, Math.sin(a) * w, -0.3 + v * (H + 0.3), u * per, v * H, id, u];
  });
  g.surf(60, 1, (u, v) => { const th = u * TAU, w = r * 0.42 * rad(th) * 0.86 * (1 - v), a = th + turn; return [Math.cos(a) * w, Math.sin(a) * w, H, 0, 0, id, 0]; });
  ring(g, H * 0.03, r * 1.02, 0.07, 0.03, 2); ring(g, H * 0.99, r * 0.4, 0.05, 0.025, 4);
  mast(g, H, H * 0.14, 0.012);
}
export function dome(g, R, r) {
  const id = R() * 50;
  g.mat = 0; g.lathe([[r * 1.02, -0.4], [r * 1.06, 0], [r * 1.04, r * 0.16], [r * 0.98, r * 0.2]], 48, { id });
  ring(g, r * 0.2, r * 1.0, 0.05, 0.035, 2, 48);
  g.mat = 5; g.lathe([[r * 0.97, r * 0.2], [r * 0.6, r * 0.24], [r * 0.3, r * 0.3], [0.001, r * 0.32]], 32);
  for (let i = 0; i < 26; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r * 0.8, s = r * R.range(0.05, 0.13); g.sphere(Math.cos(a) * q, Math.sin(a) * q, r * 0.28 + s * 0.8, s, 7, 5, { sz: R.range(0.9, 1.8) }); }
  g.mat = 0; g.lathe([[r * 0.13, r * 0.2], [r * 0.08, r * 0.7], [r * 0.12, r * 0.78], [r * 0.02, r * 0.9]], 14, { id: id + 2 });
  g.mat = 2; g.sphere(0, 0, r * 0.93, r * 0.045, 10, 8);
  g.mat = 3; g.surf(48, 14, (u, v) => { const th = u * TAU, p = v * Math.PI / 2; return [Math.cos(th) * Math.cos(p) * r, Math.sin(th) * Math.cos(p) * r, r * 0.2 + Math.sin(p) * r * 0.95, u, v, 0, 0]; });
  g.mat = 0;
}
export function cluster(g, R, H, r) {
  const n = R.int(5, 10);
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, q = Math.sqrt(R()) * r, h = H * R.range(0.3, 1) * (1 - 0.5 * q / r), w = R.range(0.1, 0.22);
    g.push(Geo.trs([Math.cos(a) * q, Math.sin(a) * q, 0], [0, 0, R() * TAU]));
    g.mat = 0; g.box(0, 0, h / 2 - 0.2, w, w * R.range(0.7, 1.4), h + 0.4, { id: R() * 50, taper: R.range(0.72, 1) });
    g.mat = 1; g.box(0, 0, h + 0.012, w * 0.6, w * 0.6, 0.05);
    if (R() < 0.4) { g.push(Geo.trs([0, 0, 0])); mast(g, h, R.range(0.1, 0.3), 0.008, R() < 0.6 ? 2 : 4); g.pop(); }
    g.pop();
  }
}
export function halo(g, R, H, r) {
  g.mat = 0; g.lathe([[r * 0.5, -0.4], [r * 0.4, 0], [r * 0.2, H * 0.2], [r * 0.16, H * 0.5], [r * 0.24, H * 0.54]], 18, { id: R() * 50, uvR: r * 0.4 });
  const c = H * 0.54 + r, pts = []; for (let i = 0; i <= 40; i++) { const a = TAU * i / 40 - Math.PI / 2; pts.push([Math.cos(a) * r, 0, c + Math.sin(a) * r]); }
  g.mat = 1; g.tube(pts, r * 0.11, 10, { cap: false });
  g.mat = 4; g.tube(pts.map((p) => [p[0] * 0.88, 0, c + (p[2] - c) * 0.88]), r * 0.026, 6, { cap: false });
  g.mat = 2; g.sphere(0, 0, c, r * 0.24, 18, 12);
  g.mat = 1; g.tube([[0, 0, c - r], [0, 0, c - r * 0.2]], r * 0.03, 6); g.mat = 0;
}

// variants by size class: names sort so that index = order below
export async function cityLibrary(name, mats, seed = 11) {
  const lib = library(name), R = rng(seed), out = { small: [], mid: [], tall: [], dome: [], halo: [] };
  let i = 0;
  const add = async (cls, fn) => { const g = new Geo(); fn(g); await toObject(g, `${name} ${pad(i)}`, { mats, coll: lib, sharp: 38 }); out[cls].push(i++); };
  for (let k = 0; k < 5; k++) await add('small', (g) => cluster(g, R, R.range(0.5, 1.0), R.range(0.25, 0.42)));
  await add('small', (g) => stack(g, R, 0.7, 0.2)); await add('small', (g) => bulb(g, R, 0.6, 0.2)); await add('small', (g) => spire(g, R, 0.9, 0.13));
  await add('mid', (g) => spire(g, R, 1.7, 0.2)); await add('mid', (g) => stack(g, R, 1.5, 0.3)); await add('mid', (g) => bulb(g, R, 1.35, 0.3)); await add('mid', (g) => twist(g, R, 1.6, 0.24)); await add('mid', (g) => cluster(g, R, 1.7, 0.4)); await add('mid', (g) => twist(g, R, 1.35, 0.2));
  await add('tall', (g) => spire(g, R, 3.1, 0.32)); await add('tall', (g) => twist(g, R, 2.8, 0.34)); await add('tall', (g) => stack(g, R, 2.6, 0.42)); await add('tall', (g) => bulb(g, R, 2.4, 0.4)); await add('tall', (g) => spire(g, R, 2.5, 0.26));
  for (const r of [0.34, 0.5, 0.72]) await add('dome', (g) => dome(g, R, r));
  await add('halo', (g) => halo(g, R, 1.2, 0.34));
  return { coll: lib, ...out };
}

// small craft: a glowing capsule with a wake, nose toward +Y
export async function craftLibrary(name, { warm = [1, 0.7, 0.35], cool = [0.3, 0.9, 1] } = {}) {
  const lib = library(name);
  const hull = material('Craft hull', (N) => N.out(N.fog(N.bsdf({ 'Base Color': [0.2, 0.25, 0.27], Metallic: 0.7, Roughness: 0.35 }))));
  const lamps = [warm, cool].map((c, i) => material('Craft lamp ' + i, (N) => N.out(N.fog(N.emit(c, 14)))));
  const wake = material('Craft wake', (N) => { const d = N.dat(); N.out(N.adds(N.glass0(), N.emit(N.mixc(d.b, warm, cool), N.times(N.times(N.pow(N.minus(1, d.b), 2.2), N.pow(N.minus(1, N.facing(0.5)), 1.5)), N.times(N.clear(), 0.7))))); }, { blend: true });
  for (let k = 0; k < 2; k++) {
    const g = new Geo();
    g.push(Geo.along([0, 0, 0], [0, 1, 0]));
    g.lathe([[0.001, -0.1], [0.018, -0.09], [0.03, -0.03], [0.03, 0.04], [0.02, 0.08], [0.001, 0.1]], 12);
    g.mat = 1; g.sphere(0, 0, 0.095, 0.013, 8, 6); g.sphere(0.024, 0, -0.07, 0.008, 6, 4); g.sphere(-0.024, 0, -0.07, 0.008, 6, 4);
    g.mat = 2; g.surf(10, 12, (u, v) => { const r = lerp(0.016, 0.05, v), t = u * TAU; return [Math.cos(t) * r, Math.sin(t) * r, -0.1 - v * 1.1, u, v, 0, 0]; }, { wrapU: true });
    const ob = await toObject(g, `${name} ${pad(k)}`, { mats: [hull, lamps[k], wake], coll: lib }); ob.visible_shadow = false;
  }
  return lib;
}

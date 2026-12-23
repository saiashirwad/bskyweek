// Things that live down here: jellyfish, corals, kelp, fish.
import bpy from 'bpy';
import { TAU, V, clamp, lerp, smooth, gauss, rng, fbm, noise3, worley, Geo, toObject, material, library, pad } from './core.js';
const D = bpy.data;

// ---------------------------------------------------------------- jellyfish
export function jellyMats(tag, { rim = [0.35, 0.9, 1], body = [0.1, 0.35, 0.8], heart = [1, 0.35, 0.6], power = 1 } = {}) {
  const bell = material('Jelly bell ' + tag, (N) => {
    const d = N.dat(), f = N.facing(0.42), edge = N.pow(f, 1.9);
    const canal = N.pow(N.abs(N.sin(N.times(d.a, Math.PI * 16))), 26);
    const fine = N.pow(N.abs(N.sin(N.plus(N.times(d.a, Math.PI * 64), N.times(N.noise(N.coord('Object'), 3, 2).fac, 3)))), 14);
    const lines = N.times(N.plus(N.times(canal, 0.9), N.times(fine, 0.22)), N.map(d.b, 0.06, 0.6, 0.15, 1));
    const spots = N.times(N.lt(N.voronoi(N.comb(N.times(d.a, 34), N.times(d.b, 9), 0), 1).dist, 0.17), N.map(d.b, 0.35, 0.98, 0.1, 1.4));
    const lip = N.map(d.b, 0.93, 1, 0, 1), core = N.map(d.b, 0, 0.5, 1, 0, 'SMOOTHSTEP');
    const cloud = N.map(N.noise(N.coord('Object'), 2.4, 4, 0.6).fac, 0.3, 0.7, 0.35, 1.25);
    let c = N.mixc(edge, body, rim); c = N.mixc(N.times(core, 0.75), c, heart);
    const e = N.plus(N.plus(N.times(edge, 1.25), N.times(lines, 0.75)), N.plus(N.times(spots, 1.3), N.plus(N.times(lip, 1.5), N.plus(N.times(core, 0.32), 0.075))));
    const em = N.emit(c, N.times(N.times(N.times(e, cloud), N.clear()), power));
    const gl = N.add('ShaderNodeBsdfGlossy', {}, { Color: [0.8, 0.95, 1, 1], Roughness: 0.18 }).outputs[0];
    N.out(N.adds(N.mixs(N.times(N.plus(0.03, N.times(edge, 0.12)), N.clear()), N.glass0([0.86, 0.9, 0.95]), gl), em));
  }, { blend: true });
  const frill = material('Jelly frill ' + tag, (N) => {
    const d = N.dat(), f = N.facing(0.4), n = N.noise(N.comb(N.times(d.a, 5), N.times(d.b, 26), N.times(d.d, 9)), 1.5, 4, 0.65).fac;
    const hem = N.pow(N.abs(N.minus(N.times(d.a, 2), 1)), 5);
    const fade = N.times(N.pow(N.minus(1, d.b), 0.75), N.map(d.b, 0, 0.04));
    const e = N.times(N.plus(N.plus(0.1, N.times(N.pow(f, 2), 0.7)), N.plus(N.times(hem, 1.2), N.times(N.map(n, 0.48, 0.72), 0.4))), fade);
    N.out(N.adds(N.glass0([0.9, 0.92, 0.95]), N.emit(N.mixc(hem, heart, rim), N.times(N.times(e, N.clear()), power * 0.9))));
  }, { blend: true });
  const thread = material('Jelly thread ' + tag, (N) => {
    const d = N.dat(), bead = N.pow(N.abs(N.sin(N.plus(N.times(d.c, 9), N.times(d.d, 40)))), 16);
    const fade = N.pow(N.minus(1, d.b), 1.15);
    const e = N.times(N.plus(0.42, N.times(bead, 2.6)), fade);
    N.out(N.adds(N.glass0([0.94, 0.96, 0.98]), N.emit(N.mixc(d.b, rim, body), N.times(N.times(e, N.clear()), power * 1.5))));
  }, { blend: true });
  return [bell, frill, thread];
}

// bell profile: v 0 apex, 1 margin -> [radius, z] for unit radius; open 0..1 is the swim pose
export const bellAt = (v, open = 0.5) => {
  const th = v * lerp(2.05, 1.72, open), r = Math.pow(Math.max(Math.sin(th), 0), 0.86) * lerp(0.94, 1.06, open), z = 0.82 * Math.cos(th) + 0.12;
  return [r * (1 + 0.02 * Math.sin(v * 22) * v), z];
};
export function jellyGeo(g, { R = 1, seed = 1, open = 0.5, lobes = 16, threads = 28, threadLen = 5, arms = 5, armLen = 3, sway = 0.5, drift = [0, 0], thick = 0.012, seg = 96, rings = 36 }) {
  const r = rng(seed);
  const shape = (u, v, k) => {
    const [q, z] = bellAt(v, open), th = u * TAU, sc = Math.cos(th * lobes);
    const w = q * k * (1 + 0.035 * sc * Math.pow(v, 4)), wob = 1 + 0.03 * fbm(Math.cos(th) * 1.2 + seed, Math.sin(th) * 1.2, v * 2, 2);
    return [Math.cos(th) * w * R * wob, Math.sin(th) * w * R * wob, (z * (k < 1 ? 0.84 : 1) - 0.07 * (0.5 + 0.5 * sc) * Math.pow(v, 6)) * R, u, v, 0, k];
  };
  g.mat = 0;
  g.surf(seg, rings, (u, v) => shape(u, v, 1), { wrapU: false });
  g.surf(seg, Math.round(rings * 0.7), (u, v) => shape(u, v, 0.84), { flip: true });
  // horseshoe organs glowing through the bell
  for (let k = 0; k < 4; k++) {
    const a = k * TAU / 4 + 0.4, pts = [];
    for (let i = 0; i <= 16; i++) { const t = (i / 16 - 0.5) * 4.6; pts.push([Math.cos(a) * 0.32 * R + Math.cos(a + t) * 0.17 * R, Math.sin(a) * 0.32 * R + Math.sin(a + t) * 0.17 * R, 0.5 * R]); }
    const s = g.n; g.tube(pts, 0.035 * R, 8); for (let i = s; i < g.n; i++) { g.dat[i * 4 + 1] = 0.02; }
  }
  g.mat = 1;
  for (let k = 0; k < arms; k++) {
    const a = k * TAU / arms + r() * 0.5, L = armLen * R * r.range(0.75, 1.2), p1 = r() * 9, w0 = R * r.range(0.16, 0.26), f = r.range(16, 26);
    const ax = Math.cos(a), ay = Math.sin(a), id = r();
    g.surf(10, 110, (u, v) => {
      const s = u * 2 - 1, wid = w0 * Math.pow(1 - v, 0.6) * (1 + 0.35 * Math.sin(v * 13 + p1)), o = 0.16 * R + 0.1 * R * Math.sin(v * 3 + p1);
      const cx = ax * o + sway * R * 0.5 * v * Math.sin(v * 5 + p1) + drift[0] * v * v * L, cy = ay * o + sway * R * 0.5 * v * Math.cos(v * 4.3 + p1 * 1.7) + drift[1] * v * v * L;
      const rf = Math.pow(Math.abs(s), 1.4) * w0 * 0.62 * Math.sin(v * f * 3 + s * 1.5 + p1), tw = a + v * 3.2 + p1;
      return [cx + Math.cos(tw) * s * wid - Math.sin(tw) * rf, cy + Math.sin(tw) * s * wid + Math.cos(tw) * rf, 0.34 * R - v * L + 0.05 * R * Math.sin(v * f * 2 + s * 4), u, v, 0, id];
    });
  }
  g.mat = 2;
  for (let k = 0; k < threads; k++) {
    const a = (k + r() * 0.5) * TAU / threads, L = threadLen * R * r.range(0.5, 1.25), p = r() * 9, [q, z] = bellAt(1, open), pts = [], n = 46;
    for (let i = 0; i <= n; i++) {
      const t = i / n, am = sway * R * 0.34 * Math.pow(t, 0.8);
      pts.push([Math.cos(a) * q * R * (1 - 0.22 * t) + am * Math.sin(t * 7 + p) + drift[0] * t * t * L, Math.sin(a) * q * R * (1 - 0.22 * t) + am * Math.cos(t * 6 + p * 1.3) + drift[1] * t * t * L, (z - 0.05) * R - t * L]);
    }
    g.tube(pts, (t) => thick * R * (1 - 0.65 * t), 5, { id: r(), cap: false });
  }
  g.mat = 0;
}

// ---------------------------------------------------------------- reef
// tint (0..1, per instance) picks from the palette; dat.b is base to tip
export function growthMat(name, palette, { tip = 2.4, rim = 0.5, base = 0.35 } = {}) {
  return material(name, (N) => {
    const d = N.dat(), t = N.attr('tint', 'INSTANCER').fac, n = N.noise(N.coord('Object'), 7, 4, 0.6).fac;
    const pal = N.ramp(t, palette.map((c, i) => [i / palette.length, c]), 'CONSTANT');
    const pores = N.map(N.voronoi(N.coord('Object'), 26).dist, 0.05, 0.4);
    const c = N.mixc(N.map(d.b, 0, 1), N.vmath('SCALE', pal, undefined, base * 0.5), pal);
    const s = N.bsdf({ 'Base Color': N.mixc(N.times(n, 0.5), c, [0.02, 0.03, 0.04]), Roughness: 0.55, 'Coat Weight': 0.2, Normal: N.bump(pores, 0.5, 0.03) });
    const e = N.plus(N.times(N.pow(d.b, 5), tip), N.times(N.pow(N.facing(0.4), 3), N.times(rim, d.b)));
    N.out(N.fog(N.adds(s, N.emit(pal, e))));
  });
}
function branch(g, R, p, dir, len, rad, depth, t0, dt, spread = 0.55, up = 0.35) {
  const n = 7, pts = [p]; let q = p, d = dir;
  for (let i = 0; i < n; i++) {
    d = V.norm([d[0] + (R() - 0.5) * 0.5, d[1] + (R() - 0.5) * 0.5, d[2] + (R() - 0.5) * 0.35 + up * 0.3]);
    q = V.add(q, V.mul(d, len / n)); pts.push(q);
  }
  const s = g.n; g.tube(pts, (t) => rad * lerp(1, 0.68, t), 7);
  for (let i = s; i < g.n; i++) g.dat[i * 4 + 1] = t0 + dt * g.dat[i * 4 + 1];
  if (depth <= 0) { g.sphere(...q, rad * 0.9, 7, 5); for (let i = g.n - 42; i < g.n; i++) g.dat[i * 4 + 1] = t0 + dt; return; }
  const k = R() < 0.35 ? 3 : 2;
  for (let i = 0; i < k; i++) { const a = R() * TAU; branch(g, R, q, V.norm([d[0] + Math.cos(a) * spread, d[1] + Math.sin(a) * spread, d[2] + up]), len * R.range(0.62, 0.85), rad * 0.68, depth - 1, t0 + dt, dt, spread, up); }
}
export const reef = {
  staghorn(g, R) { for (let i = 0; i < 3; i++) { const a = R() * TAU; branch(g, R, [Math.cos(a) * 0.06, Math.sin(a) * 0.06, -0.05], V.norm([Math.cos(a) * 0.6, Math.sin(a) * 0.6, 1]), 0.32, 0.045, 3, 0, 0.25); } },
  tubes(g, R) {
    const n = R.int(5, 9);
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, q = Math.sqrt(R()) * 0.28, h = R.range(0.35, 1.05) * (1 - q), r = R.range(0.05, 0.1), lx = Math.cos(a) * 0.25, ly = Math.sin(a) * 0.25;
      g.surf(16, 14, (u, v) => {
        const th = u * TAU, inn = v > 0.75, t = inn ? 1 - (v - 0.75) * 1.2 : v / 0.75, w = r * (inn ? 0.74 : 1) * (0.72 + 0.4 * t + 0.05 * Math.sin(t * 24)) * (1 + 0.05 * Math.sin(th * 5));
        return [Math.cos(a) * q + lx * t * t * h + Math.cos(th) * w, Math.sin(a) * q + ly * t * t * h + Math.sin(th) * w, -0.05 + t * h, u, inn ? 1.05 : t * 0.96, 0, 0];
      }, { wrapU: true });
    }
  },
  fan(g, R) {
    const seen = [];
    const grow = (x, z, a, len, rad, dep) => {
      const pts = [[x, 0, z]]; for (let i = 0; i < 5; i++) { a += (R() - 0.5) * 0.3; x += Math.sin(a) * len / 5; z += Math.cos(a) * len / 5; pts.push([x, 0.05 * Math.sin(x * 6) + 0.04 * Math.sin(z * 5), z]); }
      const s = g.n; g.tube(pts, (t) => rad * lerp(1, 0.75, t), 5, { cap: false }); for (let i = s; i < g.n; i++) g.dat[i * 4 + 1] = clamp(g.p[i * 3 + 2] / 1.15);
      if (dep <= 0) return; const k = dep > 3 ? 3 : 2;
      for (let i = 0; i < k; i++) grow(x, z, a + lerp(-0.62, 0.62, k === 1 ? 0.5 : i / (k - 1)) + (R() - 0.5) * 0.25, len * R.range(0.74, 0.92), rad * 0.74, dep - 1);
    };
    grow(0, -0.05, 0, 0.3, 0.032, 5);
  },
  anemone(g, R) {
    g.lathe([[0.16, -0.05], [0.12, 0.08], [0.14, 0.2], [0.1, 0.23], [0.001, 0.2]], 18); for (let i = 0; i < g.n; i++) g.dat[i * 4 + 1] = 0.15;
    for (let i = 0; i < 70; i++) {
      const a = i * 2.39996, q = Math.sqrt(i / 70), b = q * 1.35, L = R.range(0.26, 0.42), pts = [];
      for (let k = 0; k <= 7; k++) { const t = k / 7, bb = b + t * t * 0.7; pts.push([Math.cos(a) * (q * 0.13 + Math.sin(bb) * L * t) + 0.02 * Math.sin(t * 6 + i), Math.sin(a) * (q * 0.13 + Math.sin(bb) * L * t), 0.2 + Math.cos(bb) * L * t]); }
      g.tube(pts, (t) => 0.014 * (1 - 0.5 * t) + (t > 0.9 ? 0.006 : 0), 5);
    }
  },
  plate(g, R) {
    for (let k = 0; k < 4; k++) {
      const z = 0.12 + k * 0.17, r = 0.55 * (1 - k * 0.16) * R.range(0.85, 1.1), ox = (R() - 0.5) * 0.2, oy = (R() - 0.5) * 0.2, sd = R() * 50;
      g.surf(48, 12, (u, v) => { const th = u * TAU, w = r * v * (1 + 0.24 * fbm(Math.cos(th) * 1.6 + sd, Math.sin(th) * 1.6, 0, 3)); return [ox + Math.cos(th) * w, oy + Math.sin(th) * w, z + 0.12 * v * v + 0.03 * Math.sin(th * 7 + sd) * v * v, u, v * v, 0, 0]; }, { wrapU: true });
      g.tube([[ox, oy, z + 0.02], [ox * 0.5, oy * 0.5, z - 0.2]], 0.05, 7);
    }
  },
  brain(g, R) {
    const sd = R() * 40;
    g.surf(80, 40, (u, v) => { const th = u * TAU, ph = v * Math.PI * 0.62, x = Math.sin(ph) * Math.cos(th), y = Math.sin(ph) * Math.sin(th), z = Math.cos(ph), n = Math.abs(noise3(x * 4.5 + sd + fbm(x * 3, y * 3, z * 3, 2) * 2, y * 4.5, z * 4.5)), r = 0.42 + 0.05 * smooth(0, 0.28, n); return [x * r, y * r, z * r * 0.8 - 0.05, u, 0.25 + 0.72 * (1 - smooth(0, 0.16, n)), 0, 0]; }, { wrapU: true });
  },
  whip(g, R) { for (let i = 0; i < 6; i++) { const a = R() * TAU, h = R.range(0.8, 1.7), p = R() * 9, pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push([Math.cos(a) * (0.04 + 0.35 * t * t) + 0.06 * Math.sin(t * 5 + p) * t, Math.sin(a) * (0.04 + 0.35 * t * t) + 0.06 * Math.cos(t * 4 + p) * t, t * h - 0.05]); } g.tube(pts, (t) => 0.016 * (1 - 0.6 * t), 5); g.sphere(...pts[16], 0.026, 8, 6); for (let q = g.n - 56; q < g.n; q++) g.dat[q * 4 + 1] = 1; } },
  worm(g, R) {
    for (let i = 0; i < 9; i++) {
      const a = R() * TAU, q = Math.sqrt(R()) * 0.2, h = R.range(0.3, 0.95), x = Math.cos(a) * q, y = Math.sin(a) * q, lx = (R() - 0.5) * 0.3, ly = (R() - 0.5) * 0.3, pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push([x + lx * t * t, y + ly * t * t, t * h - 0.05]); }
      const s = g.n; g.tube(pts, 0.022, 7); for (let k = s; k < g.n; k++) g.dat[k * 4 + 1] *= 0.35;
      for (let k = 0; k < 14; k++) { const b = k * TAU / 14, e = pts[8], o = 0.075; g.tube([e, [e[0] + Math.cos(b) * o * 0.6, e[1] + Math.sin(b) * o * 0.6, e[2] + 0.06], [e[0] + Math.cos(b) * o, e[1] + Math.sin(b) * o, e[2] + 0.075]], (t) => 0.008 * (1 - 0.6 * t), 4); }
    }
  },
};
export async function reefLibrary(name, mats, { seed = 21, kinds = ['staghorn', 'staghorn', 'tubes', 'tubes', 'fan', 'fan', 'anemone', 'anemone', 'plate', 'brain', 'whip', 'whip', 'worm', 'worm'] } = {}) {
  const lib = library(name), R = rng(seed), idx = {};
  for (let i = 0; i < kinds.length; i++) { const g = new Geo(); reef[kinds[i]](g, R); await toObject(g, `${name} ${pad(i)}`, { mats, coll: lib }); (idx[kinds[i]] ??= []).push(i); }
  return { coll: lib, n: kinds.length, ...idx };
}

// long ribbons with lit edges, about 1 unit tall
export async function kelpLibrary(name, { lo = [0.01, 0.06, 0.05], hi = [0.1, 0.75, 0.5], glow = 1.1, lean = 0.5, seed = 31 } = {}) {
  const lib = library(name), R = rng(seed);
  const m = material(name + ' mat', (N) => {
    const d = N.dat(), t = N.attr('tint', 'INSTANCER').fac, edge = N.pow(N.abs(N.minus(N.times(d.a, 2), 1)), 4);
    const c = N.mixc(d.b, lo, hi), n = N.noise(N.comb(N.times(d.a, 3), N.times(d.b, 20), t), 2, 3).fac;
    const s = N.bsdf({ 'Base Color': N.mixc(N.times(n, 0.6), c, lo), Roughness: 0.4 });
    N.out(N.fog(N.adds(s, N.emit(N.mixc(N.map(t, 0.75, 0.76), hi, [0.9, 0.25, 0.6]), N.times(N.times(N.plus(N.times(edge, 0.7), N.pow(d.b, 6)), glow), N.pow(d.b, 1.2))))));
  });
  for (let k = 0; k < 5; k++) {
    const g = new Geo(), n = R.int(5, 9);
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, h = R.range(0.5, 1.15), w = R.range(0.02, 0.045), p = R() * 9, x = Math.cos(a) * 0.08, y = Math.sin(a) * 0.08, tw = R.range(1, 4), o = R() * TAU;
      g.surf(2, 26, (u, v) => { const s = (u - 0.5) * 2 * w * Math.pow(Math.sin(Math.PI * clamp(v * 0.93 + 0.05)), 0.6), th = o + tw * v; return [x + Math.cos(th) * s + 0.07 * Math.sin(v * 5 + p) * v, y + Math.sin(th) * s - lean * v * v * h + 0.05 * Math.cos(v * 4 + p) * v, -0.05 + v * h, u, v, 0, 0]; });
    }
    await toObject(g, `${name} ${pad(k)}`, { mats: [m], coll: lib });
  }
  return lib;
}

// fish: nose toward +Y, about 1 unit long
export async function fishLibrary(name, { back = [0.03, 0.08, 0.12], belly = [0.5, 0.65, 0.7], glow = [0.2, 0.9, 1], power = 1.4 } = {}) {
  const lib = library(name);
  const m = material(name + ' mat', (N) => {
    const d = N.dat(), z = N.sep(N.coord('Object'))[2];
    const line = N.times(N.lt(N.abs(N.minus(z, 0.01)), 0.014), N.gt(N.fract(N.times(d.b, 13)), 0.45));
    N.out(N.fog(N.adds(N.bsdf({ 'Base Color': N.mixc(N.map(z, -0.08, 0.08), belly, back), Metallic: 0.55, Roughness: 0.28 }), N.emit(glow, N.times(line, power)))));
  });
  for (let k = 0; k < 3; k++) {
    const g = new Geo(), bend = (k - 1) * 0.22, h = [0.15, 0.12, 0.17][k];
    const at = (t) => [bend * Math.pow(t, 2) * 0.7, 0.5 - t];
    g.surf(12, 22, (u, v) => { const th = u * TAU, t = v * 0.88, w = Math.pow(Math.sin(Math.PI * Math.pow(clamp(t / 0.92), 0.62)), 0.85), [x, y] = at(t); return [x + Math.cos(th) * w * 0.055, y, Math.sin(th) * (w * h + 0.012), u, v, 0, 0]; }, { wrapU: true });
    const [tx, ty] = at(0.84), [ex, ey] = at(1.02);
    for (const s of [1, -1]) { const b = g.vert(tx, ty, 0, 0, 1), c = g.vert(ex, ey, 0.17 * s, 0, 1), e = g.vert((tx + ex) / 2, ty - 0.1, 0, 0, 1); g.face(b, c, e); }
    const f0 = g.vert(...[at(0.32)[0], at(0.32)[1], h * 0.85], 0, 0.4), f1 = g.vert(at(0.55)[0], at(0.55)[1], h * 1.35, 0, 0.5), f2 = g.vert(at(0.6)[0], at(0.6)[1], h * 0.6, 0, 0.6); g.face(f0, f1, f2);
    await toObject(g, `${name} ${pad(k)}`, { mats: [m], coll: lib });
  }
  return lib;
}

// ---------------------------------------------------------------- the Carrier: a manta the size of a mountain
// Half span S, nose toward +Y. phase drives the wingbeat. dat = span -1..1, chord 0..1, side (1 top), mouth depth
export const ray = {
  S: 14,
  le: (a) => 5.0 + 0.75 * gauss(a - 0.27, 0.13) - 9.3 * Math.pow(a, 1.95) - 0.35 * gauss(a, 0.05),
  te: (a) => -4.7 + 2.9 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(a / 0.985), 0.85)), 0.9) + 0.1 * a,
  thick: (a) => 2.75 * gauss(a, 0.19) + 0.85 * Math.pow(1 - a, 1.3) + 0.05,
  wing: (a, ph) => 14 * (0.3 * Math.pow(a, 1.7) * Math.sin(ph - 1.5 * a) - 0.12 * a * a),
  naca: (c) => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4),
  at(s, c, side, ph) {
    const a = Math.abs(s), l = ray.le(a), t = ray.te(a), h = ray.thick(a) * ray.naca(c);
    const m = (1 - smooth(0, 0.085, c)) * (1 - smooth(0.085, 0.125, a));
    return [s * ray.S * (1 - 0.05 * a * a), lerp(l, t, c) - 1.9 * m, ray.wing(a, ph) + (side ? 1.12 : -0.82) * h * (1 - 0.0 * m) + (side ? 0.25 : 0) * gauss(a, 0.2) * Math.sin(Math.PI * c), m];
  },
  // height of the back above (x, y)
  top(x, y, ph) { const s = x / ray.S, a = Math.abs(s), l = ray.le(a), t = ray.te(a), c = clamp((l - y) / (l - t), 0.001, 0.999); return ray.at(s, c, 1, ph)[2]; },
};
export function leviathan(g, { phase = 0.6, nu = 380, nv = 120, tail = 20 } = {}) {
  for (const side of [1, 0]) g.surf(nu, nv, (u, v) => {
    const s = u * 2 - 1, q = Math.sign(s) * Math.pow(Math.abs(s), 1.12), c = Math.pow(v, 1.9), [x, y, z, m] = ray.at(q, c, side, phase);
    const b = 0.05 * fbm(x * 0.9, y * 0.9, side * 9, 5) + 0.09 * Math.abs(fbm(x * 0.35, y * 0.5, 4, 3)) * gauss(q, 0.4);
    return [x, y, z + (side ? b : -b) * smooth(0, 0.05, c) * smooth(1, 0.93, c), q, c, side, m];
  }, { flip: side === 1 });
  for (const k of [-1, 1]) { // lobes that funnel water into the mouth
    const pts = [[1.75, 4.0, 0.15], [1.98, 5.0, 0.12], [2.1, 5.9, 0.0], [2.02, 6.75, -0.22], [1.75, 7.35, -0.62], [1.38, 7.55, -1.08]].map((p) => [p[0] * k, p[1], p[2]]), fine = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { const t = j / 6, w = (a) => lerp(pts[i][a], pts[i + 1][a], t * t * (3 - 2 * t) * 0.4 + t * 0.6); fine.push([w(0), w(1), w(2)]); }
    fine.push(pts[5]);
    const s0 = g.n; g.tube(fine, (t) => 0.62 * Math.pow(Math.sin(Math.PI * clamp(t * 0.8 + 0.2)), 0.7) + 0.05, 18, { flat: 0.42 });
    for (let i = s0; i < g.n; i++) { g.dat[i * 4] = 0.13 * k; g.dat[i * 4 + 1] = 0.12 + g.dat[i * 4 + 1] * 0.2; g.dat[i * 4 + 2] = 1; g.dat[i * 4 + 3] = 0; }
    g.mat = 1; g.sphere(2.52 * k, 3.95, ray.wing(0.18, phase) + 0.12, 0.2, 18, 12); g.mat = 0;
  }
  const tl = []; for (let i = 0; i <= 60; i++) { const t = i / 60; tl.push([1.1 * Math.sin(t * 3.4) * t, -4.3 - t * tail, 0.12 + 0.9 * Math.sin(t * 4.2) * t]); }
  const s1 = g.n; g.tube(tl, (t) => 0.4 * Math.pow(1 - t, 1.6) + 0.025, 14);
  for (let i = s1; i < g.n; i++) { g.dat[i * 4] = 0; g.dat[i * 4 + 1] = 1; g.dat[i * 4 + 3] = 0; }
}
export function leviathanMats({ cool = [0.1, 0.75, 1], far = [0.35, 0.3, 1], power = 1.6, skin = [0.018, 0.034, 0.048], pale = [0.2, 0.26, 0.28] } = {}) {
  const hide = material('Leviathan hide', (N) => {
    const d = N.dat(), a = N.abs(d.a), p = N.coord('Object'), n = N.noise(p, 0.9, 8, 0.65).fac, f = N.noise(p, 7, 6, 0.65).fac;
    const mark = N.map(N.plus(N.noise(N.comb(N.times(a, 6), N.times(d.b, 4), 1), 1.6, 5, 0.6).fac, N.times(N.minus(0.35, N.abs(N.minus(a, 0.32))), 0.5)), 0.6, 0.72);
    let c = N.mixc(N.map(n, 0.3, 0.7), N.vmath('SCALE', skin, undefined, 0.45), skin);
    c = N.mixc(N.times(N.times(mark, d.c), 0.55), c, pale); c = N.mixc(N.times(N.minus(1, d.c), N.map(n, 0.4, 0.6, 0.4, 0.9)), c, pale);
    const scars = N.map(N.abs(N.minus(N.noise(N.vmath('MULTIPLY', p, [0.7, 2.2, 1]), 1.1, 3, 0.5).fac, 0.5)), 0.004, 0.02, 1, 0);
    // light runs outward along the veins
    const warp = N.noise(p, 0.5, 3).color, q = N.vmath('ADD', N.comb(N.times(a, 15), N.times(d.b, 5.2), N.times(d.c, 7)), N.vmath('SCALE', warp, undefined, 1.6));
    const vein = N.map(N.voronoi(q, 1, 'DISTANCE_TO_EDGE').dist, 0.0, 0.035, 1, 0), vein2 = N.map(N.voronoi(q, 3.1, 'DISTANCE_TO_EDGE').dist, 0, 0.03, 0.35, 0);
    const area = N.times(N.map(N.noise(p, 0.28, 3).fac, 0.4, 0.62), N.map(a, 0.2, 0.42));
    const v2 = N.voronoi(N.comb(N.times(a, 60), N.times(d.b, 22), d.c), 1), dots = N.times(N.lt(v2.dist, 0.16), N.gt(N.sep(v2.color)[0], 0.5));
    const rim = N.plus(N.map(d.b, 0.965, 1, 0, 1), N.map(d.b, 0.02, 0, 0, 0.6));
    const e = N.plus(N.times(N.plus(vein, vein2), area), N.plus(N.times(dots, N.map(a, 0.15, 0.6, 0.15, 1.5)), N.times(rim, N.map(a, 0.2, 0.5))));
    const throat = N.times(d.d, N.plus(0.25, N.pow(N.abs(N.sin(N.times(d.a, 260))), 6)));
    const s = N.bsdf({ 'Base Color': N.mixc(N.times(scars, 0.5), c, pale), Roughness: N.map(f, 0.3, 0.7, 0.34, 0.6), 'Coat Weight': 0.35, 'Coat Roughness': 0.25, Normal: N.bump(N.plus(N.times(n, 0.7), N.times(f, 0.3)), 0.45, 0.12) });
    N.out(N.fog(N.adds(s, N.emit(N.mixc(N.map(a, 0.35, 1), cool, far), N.times(N.plus(e, N.times(throat, 1.4)), power)))));
  });
  const eye = material('Leviathan eye', (N) => N.out(N.fog(N.adds(N.bsdf({ 'Base Color': [0.01, 0.01, 0.01], Roughness: 0.05 }), N.emit([1, 0.7, 0.3], N.times(N.pow(N.minus(1, N.facing(0.5)), 3), 5))))));
  return [hide, eye];
}

// Give a leviathan mesh (built at any phase) a wingbeat. Returns the object with keys "beat s" and "beat c";
// animate them as sin(ph) and cos(ph).
export function wingbeat(ob, phase0) {
  const me = ob.data, n = me.vertices.length, co = new Float32Array(n * 3); me.vertices.foreach_get('co', co);
  const z = (x, s, c) => { const a = Math.min(1, Math.abs(x) / ray.S); return 14 * 0.3 * Math.pow(a, 1.7) * (s * Math.cos(1.5 * a) - c * Math.sin(1.5 * a)); };
  const rest = new Float32Array(co); for (let i = 0; i < n; i++) rest[i * 3 + 2] -= z(co[i * 3], Math.sin(phase0), Math.cos(phase0));
  me.vertices.foreach_set('co', rest);
  ob.shape_key_add({ name: 'Basis' });
  for (const [name, s, c] of [['beat s', 1, 0], ['beat c', 0, 1]]) {
    const k = ob.shape_key_add({ name }), v = new Float32Array(rest); for (let i = 0; i < n; i++) v[i * 3 + 2] += z(rest[i * 3], s, c);
    k.data.foreach_set('co', v); k.slider_min = -1; k.slider_max = 1; k.value = name === 'beat s' ? Math.sin(phase0) : Math.cos(phase0);
  }
  me.update();
  return ob;
}

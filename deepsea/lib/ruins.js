// The kingdom: its stone, its writing, its arcades and towers.
import bpy from 'bpy';
import { TAU, V, clamp, lerp, smooth, rng, fbm, ridged, noise3, Geo, toObject, dsl, material, library, pad } from './core.js';
const D = bpy.data;

// ---------------------------------------------------------------- writing
// circular script: every cell draws a different mix of rings, dots, bars and arcs. UV in cells.
export function glyphs() {
  const old = D.node_groups.get('Glyphs'); if (old) return old;
  const g = D.node_groups.new('Glyphs', 'ShaderNodeTree');
  g.interface.new_socket({ name: 'U', in_out: 'INPUT', socket_type: 'NodeSocketFloat' });
  g.interface.new_socket({ name: 'V', in_out: 'INPUT', socket_type: 'NodeSocketFloat' });
  g.interface.new_socket({ name: 'Mask', in_out: 'OUTPUT', socket_type: 'NodeSocketFloat' });
  g.interface.new_socket({ name: 'Cell', in_out: 'OUTPUT', socket_type: 'NodeSocketFloat' });
  const N = dsl(g), i = g.nodes.new('NodeGroupInput'), o = g.nodes.new('NodeGroupOutput');
  const U = i.outputs[0], W = i.outputs[1], cu = N.floor(U), cv = N.floor(W), x = N.minus(N.fract(U), 0.5), y = N.minus(N.fract(W), 0.5);
  const w1 = N.white(N.comb(cu, cv, 1.7)), w2 = N.white(N.comb(cu, cv, 8.3)), [r1, r2, r3] = N.sep(w1.color), [r4, r5, r6] = N.sep(w2.color);
  const r = N.math('SQRT', N.plus(N.times(x, x), N.times(y, y))), ang = N.math('ARCTAN2', y, x);
  const line = (d, w = 0.032) => N.map(N.abs(d), w, w * 1.5, 1, 0), on = (q, t) => N.gt(q, t);
  const gap = N.gt(N.abs(N.minus(ang, N.times(N.minus(r4, 0.5), 6))), N.times(r5, 0.9));
  const ring = N.times(N.times(line(N.minus(r, 0.33)), gap), on(r1, 0.18));
  const ring2 = N.times(line(N.minus(r, N.plus(0.12, N.times(r5, 0.1)))), on(r2, 0.42));
  const dot = N.times(N.lt(r, 0.055), on(r3, 0.4));
  const bar = N.times(N.times(line(x), N.lt(N.abs(y), 0.42)), on(r4, 0.62));
  const tick = N.times(N.times(line(N.minus(y, N.times(N.minus(r6, 0.5), 0.6))), N.lt(N.abs(x), 0.4)), on(r5, 0.55));
  const ray = N.times(N.times(N.gt(N.abs(N.sin(N.times(ang, 4))), 0.985), N.times(N.gt(r, 0.36), N.lt(r, 0.45))), on(r6, 0.5));
  const m = [ring, ring2, dot, bar, tick, ray].reduce((a, b) => N.max(a, b));
  g.links.new(m, o.inputs[0]); g.links.new(r1, o.inputs[1]);
  return g;
}

// ---------------------------------------------------------------- stone
// carved: dat holds cavities (from carve). uvGlyph: dat.a/b hold metres (from Geo).
export function stone(name, { pale = [0.27, 0.3, 0.29], dark = [0.035, 0.05, 0.055], silt = [0.36, 0.37, 0.32], crust = [[0.32, 0.1, 0.13], [0.34, 0.2, 0.08], [0.05, 0.22, 0.2]], crustAmt = 0.5, spark = 0.6, sparkColor = [0.15, 0.85, 1], carved = false, scale = 1, world = false, siltAmt = 1, extra = null, relief = null } = {}) {
  return material(name, (N, m) => {
    const p = N.vmath('SCALE', world ? N.geom('Position') : N.coord('Object'), undefined, scale), d = N.dat();
    const rnd = N.times(N.rand(), 43), q = N.vmath('ADD', p, N.comb(rnd, 0, 0));
    const broad = N.noise(q, 0.55, 7, 0.62).fac, fine = N.noise(q, 7, 8, 0.68).fac;
    const streak = N.noise(N.vmath('MULTIPLY', q, [2.6, 2.6, 0.16]), 1, 6, 0.6).fac;
    const cav = carved ? N.times(N.map(d.a, 0.25, 1, 0.12, 1), N.map(d.b, 0.1, 0.9, 0.35, 1)) : 1;
    const nz = N.sep(N.geom('Normal'))[2];
    let c = N.mixc(N.map(N.plus(N.times(broad, 0.6), N.times(fine, 0.4)), 0.36, 0.62), dark, pale);
    c = N.mixc(N.map(streak, 0.44, 0.62, 0, 0.72), c, dark);
    if (carved) c = N.mixc(cav, [0.006, 0.01, 0.013], c);
    // living crust creeping over it
    const cells = N.voronoi(q, 1.7), grow = N.map(N.plus(N.noise(q, 0.8, 6, 0.7).fac, N.times(N.minus(crustAmt, 0.5), 0.4)), 0.56, 0.63);
    const pal = N.ramp(N.sep(cells.color)[0], crust.map((k, i) => [i / crust.length, k]), 'CONSTANT');
    const polyp = N.voronoi(q, 19).dist;
    c = N.mixc(N.times(grow, 0.8), c, N.mixc(N.map(polyp, 0.05, 0.5), pal, [0.02, 0.03, 0.03]));
    // silt settles on whatever faces up
    const sm = N.times(N.map(N.plus(nz, N.times(N.minus(fine, 0.5), 0.7)), 0.5, 0.78), siltAmt);
    c = N.mixc(sm, c, silt);
    let h = N.plus(N.plus(N.times(fine, 0.5), N.times(broad, 0.6)), N.times(N.times(grow, polyp), 0.7));
    if (relief) { // cuts into the stone: joints, script
      const cut = relief(N, { d, nz, o: world ? N.geom('Position') : N.coord('Object') });
      h = N.minus(h, N.times(cut, 1.1)); c = N.mixc(N.times(cut, 0.82), c, [0.006, 0.009, 0.011]);
    }
    let sh = N.bsdf({ 'Base Color': c, Roughness: 0.82, 'Specular IOR Level': 0.35, Normal: N.bump(h, 0.55, 0.12 / scale) });
    // pinpricks of plankton light in the cracks
    if (spark > 0) {
      const s = N.voronoi(q, 5.5), lit = N.times(N.lt(s.dist, 0.075), N.gt(N.sep(s.color)[1], 0.55)), field = N.map(N.noise(q, 0.5, 3).fac, 0.52, 0.66);
      sh = N.adds(sh, N.emit(N.mixc(N.sep(s.color)[2], sparkColor, [0.35, 1, 0.65]), N.times(N.times(lit, field), spark * 3)));
    }
    if (extra) sh = extra(N, sh, { p: q, d, nz, fine, broad, grow });
    N.out(N.fog(sh));
  });
}

// courses of cut blocks around a standing figure, in object space; script on the plinth faces
export const blockwork = ({ course = 0.62, per = 2.3, script = true } = {}) => (N, { o }) => {
  const w = N.vmath('ADD', o, N.vmath('SCALE', N.vmath('SUBTRACT', N.noise(o, 2.2, 4, 0.6).color, [0.5, 0.5, 0.5]), undefined, 0.07)), [x, y, z] = N.sep(w);
  const rz = N.over(z, course), row = N.floor(rz), fz = N.abs(N.minus(N.fract(rz), 0.5));
  const u = N.plus(N.times(N.math('ARCTAN2', x, y), per), N.times(N.sin(N.times(row, 12.9)), 3)), fu = N.abs(N.minus(N.fract(u), 0.5));
  const wear = N.map(N.noise(o, 1.3, 4, 0.6).fac, 0.35, 0.65, 0.2, 1);
  let cut = N.times(N.max(N.map(fz, 0.468, 0.492), N.map(fu, 0.482, 0.495)), wear);
  if (script) {
    const [a, b, c] = N.sep(o), nx = N.abs(N.sep(N.vmath('NORMALIZE', N.geom('True Normal')))[2]);
    const side = N.lt(nx, 0.5), across = N.mixc(N.gt(N.abs(a), N.plus(N.abs(N.plus(b, 0.1)), 0.22)), N.comb(a, 0, 0), N.comb(b, 0, 0));
    const t = N.times(N.gt(c, -0.98), N.lt(c, -0.12)), g = N.group(glyphs(), { U: N.times(N.sep(across)[0], 2.33), V: N.times(N.plus(c, 0.98), 2.33) }).outputs.get('Mask');
    cut = N.max(cut, N.times(N.times(g, t), side));
  }
  return cut;
};

// ---------------------------------------------------------------- architecture (dat: metres across, metres up, id, kind)
// kind: 0 wall, 0.5 reveal, 1 interior
export function arcadeMat(name, o = {}) {
  const { lit = 0.1, warm = [1, 0.55, 0.2], cool = [0.12, 0.8, 0.9], glow = 3.5 } = o;
  return stone(name, { ...o, extra: (N, sh, { d }) => {
    const inside = N.gt(d.d, 0.75), r = N.white(N.comb(d.c, 3.1, 7.7)), on = N.lt(r.val, lit), low = N.pow(N.map(d.b, 0, 1, 1, 0.05), 1.6);
    const hue = N.mixc(N.gt(N.sep(r.color)[1], 0.62), warm, cool);
    const dark = N.bsdf({ 'Base Color': [0.004, 0.007, 0.009], Roughness: 1 });
    return N.mixs(inside, sh, N.adds(dark, N.emit(hue, N.times(N.times(on, low), glow))));
  } });
}
// one bay, w wide and h tall, opening facing +Y, centred on x = 0
export function bay(g, w, h, dep, { id = 0, seg = 9, fat = 0.7, top = 0.66, back = true, col = true } = {}) {
  const a = w * 0.5 * fat, H = h * top, e = w * 0.055, out = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg; out.push([a * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), 0.62), H * t]); }
  const quad = (p, q, r, s, kind, uv) => g.face(...[p, q, r, s].map((k, i) => g.vert(k[0], k[1], k[2], uv ? uv[i][0] : k[0], uv ? uv[i][1] : k[2], id, kind)));
  for (const s of [-1, 1]) {
    const Q = (p, q, r, t, kind, uv) => (s > 0 ? quad(p, q, r, t, kind, uv) : quad(q, p, t, r, kind, uv && [uv[1], uv[0], uv[3], uv[2]]));
    for (let i = 0; i < seg; i++) {
      const [x0, z0] = out[i], [x1, z1] = out[i + 1], o0 = x0 + e, o1 = x1 + e * (i + 1 === seg ? 0.2 : 1), zt = i + 1 === seg ? z1 + e : z1;
      Q([s * o0, 0, z0], [s * w / 2, 0, z0], [s * w / 2, 0, zt], [s * o1, 0, zt], 0);
      Q([s * x0, e * 0.9, z0], [s * o0, e * 0.9, z0], [s * o1, e * 0.9, zt], [s * x1, e * 0.9, z1], 0.2);
      Q([s * o0, e * 0.9, z0], [s * o0, 0, z0], [s * o1, 0, zt], [s * o1, e * 0.9, zt], 0.2);
      Q([s * x0, -dep, z0], [s * x0, e * 0.9, z0], [s * x1, e * 0.9, z1], [s * x1, -dep, z1], 0.5);
      if (back) Q([0, -dep, z0], [s * x0, -dep, z0], [s * x1, -dep, z1], [0, -dep, z1], 1, [[0, z0 / H], [1, z0 / H], [1, z1 / H], [0, z1 / H]]);
    }
  }
  const zt = H + e;
  quad([w / 2, 0, zt], [-w / 2, 0, zt], [-w / 2, 0, h * 0.86], [w / 2, 0, h * 0.86], 0);
  // cornice in three courses
  let y = 0, z = h * 0.86;
  for (const [dy, dz] of [[0.05, 0.03], [0.05, 0.05], [0.04, 0.06]]) { const y1 = y + dy * w, z1 = z + dz * h; quad([w / 2, y, z], [-w / 2, y, z], [-w / 2, y1, z], [w / 2, y1, z], 0.2); quad([w / 2, y1, z], [-w / 2, y1, z], [-w / 2, y1, z1], [w / 2, y1, z1], 0.2); y = y1; z = z1; }
  quad([w / 2, y, z], [-w / 2, y, z], [-w / 2, -dep, z], [w / 2, -dep, z], 0.2);
  if (col) {
    const r = w * 0.075, n = 6, P = [[1.5, 0], [1.5, 0.04], [1.05, 0.06], [1, 0.1], [0.86, 0.7], [1, 0.74], [1.6, 0.83], [1.6, 0.86]];
    for (let k = 0; k < P.length - 1; k++) for (let i = 0; i < n; i++) {
      const f = (j, q) => { const t = Math.PI * j / n; return [w / 2 + Math.cos(t) * r * P[q][0], Math.sin(t) * r * P[q][0] * 1.25, h * P[q][1]]; };
      quad(f(i + 1, k), f(i, k), f(i, k + 1), f(i + 1, k + 1), 0.2);
    }
  }
}
// round tower of stacked arcades, bitten by time. Base on z = 0.
export function tower(g, R, { r = 10, tiers = 9, tierH = 5, taper = 0.93, bays = 28, ruin = 0.35, crown = 'dome', id = 0 } = {}) {
  let z = 0, rad = r; const sd = R() * 90;
  for (let t = 0; t < tiers; t++) {
    const n = Math.max(8, Math.round(bays * rad / r)), h = tierH * lerp(1, 0.72, t / tiers) * (t % 4 === 3 ? 0.6 : 1), w = TAU * rad / n;
    for (let i = 0; i < n; i++) {
      const th = i / n * TAU, gone = fbm(Math.cos(th) * 1.5 + sd, Math.sin(th) * 1.5, z * 0.05, 3) + ruin * (t / tiers) - 0.12;
      if (gone > 0.2 && t > 1) continue;
      g.warp = (x, y, zz) => { const a = th + x / rad; return [Math.cos(a) * (rad + y), Math.sin(a) * (rad + y), z + zz]; };
      bay(g, w, h, rad * 0.16, { id: id + t * 100 + i, seg: 6 });
    }
    g.warp = null;
    g.lathe([[rad * 0.82, z - 0.1], [rad * 0.82, z + h]], n, { id: 0.3 });
    z += h; rad *= t % 4 === 3 ? taper * 0.88 : taper;
  }
  if (crown === 'dome') {
    const k = 14, pr = []; for (let i = 0; i <= 18; i++) { const p = i / 18 * Math.PI / 2; pr.push([rad * 0.95 * Math.cos(p), z + rad * 1.15 * Math.sin(p)]); }
    g.lathe(pr, 84, { id: 0.3, mod: (th, t) => 1 + 0.05 * Math.pow(Math.abs(Math.cos(th * k / 2)), 0.6) * (1 - t * 0.6) });
    g.lathe([[rad * 0.12, z + rad * 1.1], [rad * 0.15, z + rad * 1.35], [rad * 0.05, z + rad * 1.5], [0.01, z + rad * 2.1]], 12, { id: 0.3 });
  }
  return z;
}
export function column(g, R, H, r, broken = 0) {
  const top = broken ? H * R.range(0.25, 0.8) : H, fl = 14, sd = R() * 50;
  g.box(0, 0, -r * 0.2, r * 3.1, r * 3.1, r * 1.2); g.box(0, 0, r * 0.65, r * 2.7, r * 2.7, r * 0.5);
  const seg = 70, rows = 26;
  g.surf(seg, rows, (u, v) => {
    const th = u * TAU, z = r * 0.9 + v * (top - r * 0.9), t = z / H, w = r * (1 - 0.18 * t) * (1 - 0.06 * Math.pow(Math.abs(Math.sin(th * fl / 2)), 0.6)) + r * 0.2 * smooth(r * 1.6, r * 0.9, z);
    const j = broken ? smooth(0.86, 1, v) * r * 1.1 * fbm(Math.cos(th) * 1.7 + sd, Math.sin(th) * 1.7, 0, 3) : 0;
    return [Math.cos(th) * w, Math.sin(th) * w, z + j, th * r, z, sd, 0];
  });
  g.surf(seg, 3, (u, v) => { const th = u * TAU, w = r * 0.8 * (1 - v), j = broken ? r * 1.1 * fbm(Math.cos(th) * 1.7 * (1 - v) + sd, Math.sin(th) * 1.7 * (1 - v), 0, 3) : 0; return [Math.cos(th) * w, Math.sin(th) * w, top + j, 0, 0, sd, 0]; });
  if (!broken) { // capital opens like a shell
    g.surf(96, 10, (u, v) => { const th = u * TAU, w = r * (0.86 + 1.1 * Math.pow(v, 2.2)) * (1 + 0.08 * v * Math.pow(Math.abs(Math.cos(th * 8)), 0.6)); return [Math.cos(th) * w, Math.sin(th) * w, H + v * r * 1.7, th * r, v * r, sd, 0]; });
    g.box(0, 0, H + r * 1.95, r * 4.1, r * 4.1, r * 0.55);
  }
}
export function rock(g, R, s, detail = 26) {
  const sd = R() * 90, sq = [R.range(0.8, 1.3), R.range(0.7, 1.2), R.range(0.5, 0.95)];
  g.surf(detail * 2, detail, (u, v) => { const th = u * TAU, ph = v * Math.PI, x = Math.sin(ph) * Math.cos(th), y = Math.sin(ph) * Math.sin(th), z = -Math.cos(ph), k = s * (0.62 + 0.75 * ridged(x * 0.9 + sd, y * 0.9, z * 0.9, 4)); return [x * k * sq[0], y * k * sq[1], z * k * sq[2], u, v, 0, 0]; }, { wrapU: true });
}

// ---------------------------------------------------------------- the Shell Gate
// A scallop fan standing on edge around a round portal. Portal centre at the origin, faces -Y.
export const GATE = { portal: 34, fan: 170, ribs: 26 };
const fanR = (ph) => { const rib = Math.pow(Math.abs(Math.cos(ph * GATE.ribs / 2)), 0.7), a = Math.abs(ph); return GATE.fan * (0.93 + 0.07 * rib) * (1 - 0.1 * smooth(1.0, 1.75, a)) * lerp(1, 0.42, smooth(1.72, 2.1, a)); };
const rings = [0.1, 0.21, 0.32, 0.43, 0.545, 0.66, 0.775, 0.885];
const fanY = (ph, t) => {
  const rib = Math.pow(Math.abs(Math.cos(ph * GATE.ribs / 2)), 0.55);
  let y = -46 * t * t + 10 * t - 6.5 * rib * smooth(0.04, 0.3, t);
  for (const k of rings) y -= 2.4 * smooth(k - 0.012, k, t) * smooth(k + 0.022, k + 0.012, t);
  return y + 1.6 * fbm(ph * 5, t * 7, 3, 4);
};
export function gate(g, R, { ruin = 0.3 } = {}) {
  const { portal: rp } = GATE;
  g.surf(GATE.ribs * 36, 230, (u, v) => {
    const ph = (u - 0.5) * TAU, rr = fanR(ph) * (1 - 0.05 * ruin * Math.max(0, fbm(ph * 6, 1, 2, 4)) * 4), r = lerp(rp, rr, v);
    return [Math.sin(ph) * r, fanY(ph, v), Math.cos(ph) * r, ph * r, r, 0, 0];
  });
  // galleries of arches under every ring
  rings.forEach((k, j) => {
    const r = lerp(rp, GATE.fan, k), h = Math.min(9.5, 6 + j * 0.5), n = Math.round(3.5 * r / 5.2);
    for (let i = 0; i < n; i++) {
      const ph = ((i + 0.5) / n - 0.5) * 3.5; if (fbm(ph * 3 + j * 5, j, 1, 3) > 0.3 - ruin * 0.35) continue;
      const kk = fanR(ph) / GATE.fan; if (Math.abs(ph) > 1.72) continue;
      const w = 3.5 * r / n;
      g.warp = (x, y, z) => { const a = ph + x / r, q = r * kk - h + z, t = (q - rp) / (fanR(a) - rp); return [Math.sin(a) * q, fanY(ph, clamp(t)) - 2.0 - y, Math.cos(a) * q]; };
      bay(g, w, h * 0.98, 1.7, { id: j * 300 + i, seg: 6, fat: 0.66 });
    }
  });
  g.warp = null;
  // portal mouldings
  for (const [r, w, y] of [[rp + 1, 2.2, -3], [rp + 13, 1.7, -3.5], [rp + 16.5, 1.2, -3]]) {
    const pts = []; for (let i = 0; i <= 160; i++) { const a = TAU * i / 160; pts.push([Math.sin(a) * r, y, Math.cos(a) * r]); }
    g.tube(pts, w, 12, { cap: false, id: 0.2 });
  }
  g.surf(200, 6, (u, v) => { const a = u * TAU, r = lerp(rp - 0.5, rp + 1, v); return [Math.sin(a) * rp, lerp(26, -3, v), Math.cos(a) * rp, a * rp, r, 0, 0.5]; });
}
// the inscription band around the portal, as its own mesh so it can wake up
export function gateScript(g) {
  const { portal: rp } = GATE, n = 44;
  g.surf(n * 8, 2, (u, v) => { const a = u * TAU, r = lerp(rp + 3.6, rp + 11.4, v); return [Math.sin(a) * r, -4.4, Math.cos(a) * r, u * n, v * 2, 0, 0]; });
}
export function stair(g, w, h, run, n) {
  for (let i = 0; i < n; i++) { const t = i / n, ww = w * (1 + 0.35 * (1 - t)); g.box(0, -run * (1 - t) / 1 / 2 - run * 0.02, h * (i + 0.5) / n, ww, run * (1 - t) + run * 0.05, h / n, { id: 0.2 }); }
}

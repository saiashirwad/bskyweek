// THE LONG WELCOME. A procession of colossal Wardens leads to the Shell Gate. One unit is about 4 m.
import { TAU, V, clamp, lerp, smooth, gauss, rng, fbm, ridged, noise3, Geo, toObject, material, scatter, library, pad } from './core.js';
import { water, setup, camera, light, haze, snow, beam, shafts, grade } from './sea.js';
import { stone, arcadeMat, blockwork, glyphs, tower, column, rock, gate, gateScript, stair, GATE } from './ruins.js';
import { reefLibrary, growthMat, kelpLibrary, fishLibrary, jellyGeo, jellyMats, leviathan, leviathanMats } from './life.js';
import { vessel } from './vessel.js';
import { keys, travel, flyCamera, driftSnow, pulseJellies, swimFish, swayPlants } from './motion.js';
import { wingbeat } from './life.js';
import { Vector } from 'mathutils';

const { root, still, width = 1600, height = 900, samples = 48 } = params;
const EYE = [-9, -76, 5.4], AIM = [3, 200, 58], GY = 410, GZ = 78, GS = 1.34, S = 4.1, STEP = 45, HALF = 33;
const gold = [1, 0.62, 0.26], pale = [1, 0.8, 0.52];

const FPS = 24, SEC = params.seconds ?? 12, LAST = Math.round(FPS * SEC);
await ba.session.reset({ width, height, fps: FPS });
C.scene.frame_start = 1; C.scene.frame_end = LAST;
// story controls, all 1 in the finished still
for (const k of ['portal', 'sweep', 'depth']) { C.scene[k] = 0.5; C.scene[k] = 1; }
setup({ width, height, samples, volEnd: 420 });

// which Wardens still carry a light
const rows = []; const R = rng(77);
for (let i = 0; i < 9; i++) for (const s of [-1, 1]) rows.push({ i, s, x: HALF * s, y: -2 + i * STEP });
const kindOf = { '0,-1': 'a', '0,1': 'b', '1,-1': 'd', '1,1': 'a', '2,-1': 'a', '2,1': 'a', '3,-1': 'a', '3,1': 'a', '4,-1': 'b', '4,1': 'd', '5,-1': 'a', '5,1': 'a', '6,-1': 'd', '6,1': 'a' };
const wakes = { '0,-1': 2.6, '1,1': 3.5, '1,-1': 0, '3,-1': 4.6, '2,1': 0, '4,1': 5.2, '6,-1': 5.9, '5,1': 5.6, '7,1': 6.2, '7,-1': 6.3 };
const litSet = new Set(Object.keys(wakes).filter((k) => wakes[k] > 0));
for (const r of rows) {
  r.kind = kindOf[`${r.i},${r.s}`] ?? R.pick(['a', 'a', 'd']);
  const d = V.norm([-r.s, -0.5 - 0.02 * r.i, 0]); r.rot = Math.atan2(d[1], d[0]) - Math.PI / 2; r.sc = S * R.range(0.97, 1.04);
  r.z = 1.72 * S - 1.6 + R.range(-0.7, 0.3); r.lit = litSet.has(`${r.i},${r.s}`) && r.kind !== 'c';
  const c = Math.cos(r.rot), n = Math.sin(r.rot), ly = 1.86 * r.sc;
  r.lamp = [r.x - n * ly, r.y + c * ly, r.z + 5.62 * r.sc];
}
const lit = rows.filter((r) => r.lit);

water({
  low: [0.0003, 0.0016, 0.0036], low2: [0.0007, 0.0052, 0.0092], mid: [0.0018, 0.0165, 0.0255], high: [0.0014, 0.0135, 0.0225], top: [0.0016, 0.0175, 0.029],
  density: 0.004, start: 10, ambient: 1.3, murk: [0.68, 1.28], eye: EYE,
  lamps: [
    { pos: [0, GY + 40, GZ], color: [1, 0.7, 0.38], k: 1.15, soft: 14, prop: 'portal' },
    { pos: [0, GY + 90, GZ + 60], color: [0.09, 0.56, 0.68], k: 7.6, soft: 150, prop: 'depth' },
    ...lit.slice(0, 4).map((r, i) => { C.scene['lamp' + i] = 0.5; C.scene['lamp' + i] = 1; r.prop = 'lamp' + i; return { pos: r.lamp, color: gold, k: 0.045, soft: 1.4, prop: r.prop }; }),
  ],
});

// ---- materials
const wardenStone = stone('Warden stone', { carved: true, scale: 1.25, crustAmt: 0.4, spark: 0.5, pale: [0.36, 0.39, 0.37], relief: blockwork({ script: false }) });
const wall = arcadeMat('Arcade stone', { world: true, scale: 0.32, crustAmt: 0.42, lit: 0.03, cool: [1, 0.55, 0.2], glow: 3, spark: 0.35, sparkColor: [0.15, 0.7, 0.8] });
const gateMat = arcadeMat('Gate stone', { world: true, scale: 0.2, crustAmt: 0.36, lit: 0, warm: [1, 0.62, 0.28], cool: [1, 0.62, 0.28], glow: 2.4, spark: 0.12, pale: [0.42, 0.45, 0.42] });
const scriptGlow = (N, d) => { const o = N.abs(N.minus(N.over(d.a, 22), 1)), sw = N.times(N.attr('sweep', 'VIEW_LAYER').fac, 1.12), on = N.map(N.minus(sw, o), 0, 0.05), edge = N.map(N.abs(N.minus(N.minus(sw, 0.03), o)), 0, 0.05, 1, 0); return N.plus(0.12, N.times(on, N.plus(9, N.times(edge, 16)))); };
const script = material('Gate script', (N) => {
  const d = N.dat(), m = N.group(glyphs(), { U: d.a, V: d.b }).outputs.get('Mask');
  N.out(N.fog(N.adds(N.bsdf({ 'Base Color': [0.05, 0.06, 0.06], Roughness: 0.7, Normal: N.bump(m, 1, 0.6) }), N.emit([1, 0.74, 0.42], N.times(m, scriptGlow(N, d))))));
});
const ground = stone('Seabed', {
  world: true, scale: 0.42, crustAmt: 0.3, spark: 0.7, siltAmt: 1, silt: [0.15, 0.175, 0.165], pale: [0.12, 0.145, 0.14],
  extra: (N, sh, { grow }) => {
    // the processional way: worn slabs and medallions of script showing through the silt
    const [x, y] = N.sep(N.geom('Position')), ax = N.abs(x), way = N.map(ax, 10.5, 9.8), bare = N.map(N.noise(N.geom('Position'), 0.09, 5, 0.65).fac, 0.47, 0.56);
    const ringY = N.minus(N.fract(N.over(y, 33)), 0.5), rr = N.math('SQRT', N.plus(N.times(x, x), N.pow(N.times(ringY, 33), 2))), ang = N.math('ARCTAN2', x, N.times(ringY, 33));
    const med = N.times(N.gt(rr, 5.4), N.lt(rr, 8.2)), g1 = N.group(glyphs(), { U: N.times(ang, 22 / TAU), V: N.over(N.minus(rr, 5.4), 1.4) }).outputs.get('Mask');
    const lines = N.max(N.map(N.abs(N.minus(rr, 5.2)), 0.1, 0.05), N.map(N.abs(N.minus(rr, 8.5)), 0.1, 0.05));
    const m = N.times(N.times(N.max(N.times(g1, med), lines), way), bare);
    const slab = N.max(N.gt(N.fract(N.over(x, 3.4)), 0.965), N.gt(N.fract(N.over(y, 4.6)), 0.975));
    const paved = N.bsdf({ 'Base Color': N.mixc(N.noise(N.geom('Position'), 1.2, 7, 0.65).fac, [0.05, 0.065, 0.065], [0.2, 0.22, 0.21]), Roughness: 0.6, Normal: N.bump(N.minus(N.times(N.noise(N.geom('Position'), 2, 6, 0.6).fac, 0.5), N.plus(slab, m)), 0.7, 0.2) });
    return sh;
  },
});
const lampMat = material('Warden lamp', (N) => {
  const f = N.facing(0.4), n = N.noise(N.coord('Object'), 2.2, 4).fac, on = N.attr('["glow"]', 'OBJECT').fac;
  const glass = N.bsdf({ 'Base Color': [0.02, 0.035, 0.04], Roughness: 0.12, 'Coat Weight': 0.5 });
  N.out(N.fog(N.adds(glass, N.emit(N.mixc(f, [1, 0.84, 0.58], gold), N.times(N.times(N.map(n, 0.3, 0.7, 0.45, 1.35), 2.9), on)))));
});

// ---- seabed
const bed = (x, y) => {
  const a = Math.abs(x), way = smooth(17, 10, a), dune = 1.5 * fbm(x * 0.03, y * 0.03, 1, 4) + 0.4 * fbm(x * 0.13, y * 0.16, 5, 4) + 0.1 * Math.sin(y * 0.9 + 3 * fbm(x * 0.1, y * 0.06, 9, 3)) * smooth(0.0, 0.3, fbm(x * 0.05, y * 0.05, 14, 2) + 0.1);
  const hill = smooth(58, 230, a) * (34 * ridged(x * 0.012, y * 0.012, 2, 6) + 8) * (0.6 + 0.4 * smooth(0, 200, y));
  return lerp(dune, lerp(-0.35, 0.5, smooth(-0.16, 0.3, fbm(x * 0.075, y * 0.05, 60, 4) + 0.25 * smooth(6, 13, a))), way) + hill + 1.2 * smooth(16, 26, a) * smooth(46, 34, a);
};
{
  const g = new Geo();
  g.surf(460, 620, (u, v) => { const q = u * 2 - 1, x = Math.sign(q) * Math.pow(Math.abs(q), 1.75) * 330, y = -62 + 560 * Math.pow(v, 1.8); return [x, y, bed(x, y), 0, 0, 0, 0]; });
  await toObject(g, 'Seabed', { mats: [ground] });
}

// ---- the processional road: one slab at a time, tilted, sunk, missing
{
  const road = stone('Road stone', { scale: 0.7, crustAmt: 0.24, spark: 0.35, siltAmt: 0.75, silt: [0.13, 0.155, 0.15], pale: [0.24, 0.27, 0.26],
    relief: (N, { d, nz }) => N.times(N.times(N.group(glyphs(), { U: d.a, V: d.b }).outputs.get('Mask'), N.gt(d.d, 0.5)), N.gt(nz, 0.8)) });
  const g = new Geo(), Q = rng(19), W = [3.1, 4.4, 3.6, 4.4, 3.1];
  for (let r = 0; r < 108; r++) {
    const y = -74 + r * 4.15; let x = -W.reduce((a, b) => a + b, 0) / 2 + (r % 2 ? 0.9 : -0.9);
    for (const w of W) {
      const cx = x + w / 2; x += w; if (Q() < 0.035) continue;
      const sink = Q() < 0.12 ? -0.3 : 0, mark = Q() < 0.2 ? 1 : 0, id = Q.int(0, 400), hw = w / 2 - 0.09, hl = 1.98;
      g.push(Geo.trs([cx + (Q() - 0.5) * 0.12, y + (Q() - 0.5) * 0.12, 0.08 + sink + (Q() - 0.5) * 0.16], [(Q() - 0.5) * 0.07, (Q() - 0.5) * 0.06, (Q() - 0.5) * 0.03]));
      const b = 0.1, ring = (e, z) => { const n = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; return n.map(([a, c]) => g.vert(a * (hw - e), c * (hl - e), z, id + 0.5 + a * 0.5 * (hw - e) / hw * 0.98, id * 3 + 0.5 + c * 0.5 * (hl - e) / hl * 0.98, 0, mark)); };
      const lo = ring(0, -0.6), m = ring(0, 0.2 - b), t = ring(b, 0.2);
      for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; g.face(lo[k], lo[j], m[j], m[k]); g.face(m[k], m[j], t[j], t[k]); }
      g.face(...t); g.pop();
    }
    for (const s of [-1, 1]) if (Q() > 0.12) { g.push(Geo.trs([s * 10.7, y, 0.35 + (Q() - 0.5) * 0.2], [(Q() - 0.5) * 0.06, (Q() - 0.5) * 0.1, (Q() - 0.5) * 0.05])); g.box(0, 0, 0, 1.5, 4.0, 1.5, { id: 0.2 }); g.pop(); } // kerb
  }
  await toObject(g, 'Road', { mats: [road], smooth: false });
}

// ---- Wardens
const src = {};
for (const k of ['a', 'b', 'c', 'd']) {
  const got = D.libraries.load(`${root}/assets/warden2_${k}.blend`, { objects: ['warden_' + k] }).objects[0];
  got.data.materials.clear(); got.data.materials.append(wardenStone); src[k] = got.data;
}
const orb = new Geo(); orb.sphere(0, 0, 0, 0.5, 32, 20); const orbOb = await toObject(orb, 'Orb', { mats: [lampMat] }), orbMesh = orbOb.data; D.objects.remove(orbOb);
rows.forEach((r, i) => {
  const o = D.objects.new(`Warden ${pad(i)}`, src[r.kind]); C.scene.collection.objects.link(o);
  o.location = [r.x, r.y, r.z]; o.rotation_euler = [R.range(-0.012, 0.012), R.range(-0.012, 0.012), r.rot]; o.scale = [r.sc, r.sc, r.sc]; r.ob = o;
  if (r.kind === 'c' || (r.kind === 'b' && r.i > 3)) return;
  const l = D.objects.new(`Orb ${pad(i)}`, orbMesh); C.scene.collection.objects.link(l); l.location = r.lamp; l.scale = [r.sc, r.sc, r.sc]; l.visible_shadow = false; l['glow'] = 0.5; l['glow'] = r.lit ? 1 : 0; r.orb = l;
  if (r.lit) r.light = light('POINT', `Lamp ${pad(i)}`, r.lamp, { color: gold, energy: 26000, size: 2.2, vol: 0.25, range: 90 });
});

// ---- the Shell Gate
{
  const g = new Geo(); gate(g, R, { ruin: 0.3 }); const o = await toObject(g, 'Shell Gate', { mats: [gateMat] }); o.location = [0, GY, GZ]; o.scale = [GS, GS, GS];
  const s = new Geo(); gateScript(s); const b = await toObject(s, 'Gate script', { mats: [script] }); b.location = [0, GY, GZ]; b.scale = [GS, GS, GS];
  const t = new Geo(); stair(t, 118, GZ - GATE.portal * GS + 3, 86, 30); const st = await toObject(t, 'Gate stair', { mats: [wall], smooth: false }); st.location = [0, GY, 0];
  const sunMat = material('Beyond', (N) => { const d = N.dat(), n = N.noise(N.comb(N.times(d.a, 5), N.times(d.b, 3), 0), 1.5, 5, 0.6).fac; N.out(N.emit(N.mixc(N.map(d.b, 0, 0.62), [1, 0.86, 0.6], [1, 0.58, 0.24]), N.times(N.times(N.map(d.b, 0, 0.62, 2.3, 0.62), N.map(n, 0.3, 0.7, 0.8, 1.12)), N.plus(0.015, N.attr('portal', 'VIEW_LAYER').fac)))); });
  const q = new Geo(); q.surf(64, 12, (u, v) => [Math.cos(u * TAU) * v * 62, 0, Math.sin(u * TAU) * v * 62, u, v], { wrapU: true }); const sun = await toObject(q, 'Beyond', { mats: [sunMat] }); sun.location = [0, GY + 44, GZ]; sun.scale = [GS, GS, GS]; sun.visible_shadow = false;
}
const gateLights = []; gateLights.push(light('SPOT', 'Gate key', [0, GY + 60, GZ + 6], { to: [0, 0, 8], color: [1, 0.8, 0.52], energy: 4.2e6, angle: 74, blend: 0.4, size: 7, vol: 0.7 }));
gateLights.push(light('POINT', 'Gate face', [0, GY - 46, GZ + 8], { color: [1, 0.7, 0.38], energy: 5.5e5, size: 14, vol: 0.02 }));
light('POINT', 'Gate foot', [0, GY - 120, 60], { color: [0.4, 0.85, 0.95], energy: 2.6e5, size: 18, vol: 0.02 });
for (const s of [-1, 1]) gateLights.push(light('SPOT', 'Gate uplight ' + s, [70 * s, GY - 84, 14], { to: [96 * s, GY - 30, 190], color: [1, 0.72, 0.42], energy: 8.5e5, angle: 80, blend: 0.8, size: 6, vol: 0.02 }));

// ---- the city that grew up around the road
{
  const lib = library('Towers'), TR = rng(5), specs = [{ r: 13, tiers: 12, tierH: 7, bays: 30, ruin: 0.3 }, { r: 19, tiers: 9, tierH: 8, bays: 38, ruin: 0.42 }, { r: 9, tiers: 15, tierH: 6, bays: 22, ruin: 0.22 }, { r: 26, tiers: 7, tierH: 9, bays: 46, ruin: 0.55, crown: 'none' }];
  for (let i = 0; i < specs.length; i++) { const g = new Geo(); tower(g, TR, specs[i]); await toObject(g, 'Tower ' + pad(i), { mats: [wall], coll: lib, sharp: 40 }); }
  const it = [], place = [[-72, 60, 2, 1], [-98, 118, 0, 1.15], [-66, 172, 1, 0.9], [-128, 210, 3, 1.35], [-88, 262, 2, 1.7], [-160, 150, 1, 1.5], [74, 44, 1, 0.8], [104, 96, 2, 1.35], [70, 140, 0, 0.95], [126, 178, 3, 1.3], [90, 236, 0, 1.5], [168, 128, 0, 1.6], [150, 262, 2, 2.0], [-190, 280, 0, 2.0], [205, 230, 1, 1.9], [-120, 40, 1, 1.0], [140, 40, 2, 1.1]];
  for (const [x, y, i, s] of place) it.push({ p: [x * 1.22, y * 1.22, bed(x * 1.22, y * 1.22) - 5], r: [TR.range(-0.05, 0.05), TR.range(-0.06, 0.06), TR() * TAU], s, i, t: TR() });
  scatter('City', it, lib);
  const cl = library('Columns'); for (let i = 0; i < 6; i++) { const g = new Geo(); column(g, TR, 24, 1.5, i > 1); await toObject(g, 'Column ' + pad(i), { mats: [wall], coll: cl, sharp: 40 }); }
  const ct = []; for (let i = 0; i < 40; i++) for (const s of [-1, 1]) { if (TR() < 0.14) continue; const x = 56 * s, y = -22 + i * 9.6; ct.push({ p: [x, y, bed(x, y) - 1], r: [TR.range(-0.02, 0.02), TR.range(-0.03, 0.03), TR() * 6], i: TR() < 0.5 ? TR.int(0, 1) : TR.int(2, 5), t: TR() }); }
  for (const [x, y, a] of [[-15, 12, 2.2], [16, 66, 1.2], [-17, 108, 0.4]]) ct.push({ p: [x, y, bed(x, y) + 1.0], r: [Math.PI / 2, 0, a], i: 3, t: 0 });
  scatter('Colonnade', ct, cl);
  const rl = library('Rocks'); for (let i = 0; i < 6; i++) { const g = new Geo(); rock(g, TR, 1); await toObject(g, 'Rock ' + pad(i), { mats: [ground], coll: rl }); }
  const rt = []; for (let i = 0; i < 900; i++) { const s = TR() < 0.5 ? -1 : 1, x = s * (11 + Math.pow(TR(), 1.6) * 110), y = -44 + Math.pow(TR(), 1.4) * 330; rt.push({ p: [x, y, bed(x, y) - 0.1], r: [TR() * 6, TR() * 6, TR() * 6], s: 0.15 + Math.pow(TR(), 6) * 4.5, i: TR.int(0, 5), t: TR() }); }
  scatter('Rubble', rt, rl);
}
// a head in the silt, close to us
if (params.head !== false) {
  const got = D.libraries.load(`${root}/assets/head.blend`, { objects: ['head'] }).objects[0]; C.scene.collection.objects.link(got);
  got.data.materials.clear(); got.data.materials.append(stone('Head stone', { carved: true, scale: 2.2, crustAmt: 0.5, spark: 0.6, pale: [0.33, 0.36, 0.34] }));
got.location = [15.5, -38, 2.7]; got.rotation_mode = 'YXZ'; got.rotation_euler = [0.34, -0.92, 2.62]; got.scale = [4.5, 4.5, 4.5];
  light('SPOT', 'Head light', [-16, -66, 34], { to: [15, -38, 3], color: [0.55, 0.88, 1], energy: 90000, angle: 26, blend: 1, size: 3, vol: 0 });
}

// ---- what lives here now
const palette = [[0.34, 0.09, 0.09], [0.4, 0.2, 0.09], [0.07, 0.2, 0.19], [0.2, 0.11, 0.21], [0.36, 0.3, 0.19], [0.09, 0.17, 0.24], [0.3, 0.27, 0.23]];
const reefLib = await reefLibrary('Reef', [growthMat('Growth', palette, { tip: 0.22, rim: 0.08, base: 0.24 })]);
const kelp = await kelpLibrary('Kelp', { lo: [0.006, 0.022, 0.018], hi: [0.035, 0.13, 0.085], glow: 0.12, lean: 0.35 });
{
  const G = rng(12), it = [], kt = [];
  for (let i = 0; i < 4200; i++) {
    const near = G() < 0.45, s = G() < 0.5 ? -1 : 1, x = s * (near ? G.range(9.6, 40) : 11 + Math.pow(G(), 1.3) * 90), y = near ? -54 + Math.pow(G(), 1.3) * 80 : -50 + Math.pow(G(), 1.3) * 330;
    if (fbm(x * 0.07, y * 0.07, 20, 3) < -0.02 || Math.hypot(x - EYE[0], y - EYE[1]) < 9) continue;
    it.push({ p: [x, y, bed(x, y) - 0.05], r: [G.range(-0.2, 0.2), G.range(-0.2, 0.2), G() * TAU], s: G.range(0.5, 2.3) * (near ? 0.75 : 1.4), i: G.int(0, reefLib.n - 1), t: clamp(fbm(x * 0.05, y * 0.05, 30, 2) + 0.5 + G.range(-0.2, 0.2), 0, 0.99) });
  }
  // growth on every ledge the Wardens offer
  for (const r of rows) {
    if (r.i > 6) continue;
    const me = r.ob.data, n = me.vertices.length, co = new Float32Array(n * 3), no = new Float32Array(n * 3); me.vertices.foreach_get('co', co); me.vertices.foreach_get('normal', no);
    const c = Math.cos(r.rot), sn = Math.sin(r.rot), want = r.i < 3 ? 260 : 120; let k = 0, guard = 0;
    while (k < want && guard++ < 60000) {
      const v = G.int(0, n - 1), up = no[v * 3 + 2], z = co[v * 3 + 2]; if (up < 0.45 || z < -1.5 || (z > 7.6 && G() < 0.6)) continue; if (z < 1.4 && G() < 0.45) continue;
      const lx = co[v * 3] * r.sc, ly = co[v * 3 + 1] * r.sc, p = [r.x + c * lx - sn * ly, r.y + sn * lx + c * ly, r.z + z * r.sc];
      if (V.len(V.sub(p, r.lamp)) < 3.4) continue;
      it.push({ p, r: [G.range(-0.35, 0.35), G.range(-0.35, 0.35), G() * TAU], s: G.range(0.35, 1.25), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); k++;
    }
    // weed trailing from sleeves and shell
    k = 0; guard = 0; while (k < (r.i < 3 ? 70 : 26) && guard++ < 40000) {
      const v = G.int(0, n - 1), up = no[v * 3 + 2], z = co[v * 3 + 2]; if (up > -0.35 || z < 4) continue;
      const lx = co[v * 3] * r.sc, ly = co[v * 3 + 1] * r.sc; kt.push({ p: [r.x + c * lx - sn * ly, r.y + sn * lx + c * ly, r.z + z * r.sc], r: [Math.PI + G.range(-0.12, 0.12), G.range(-0.12, 0.12), G() * TAU], s: [1.6, 1.6, G.range(2, 7)], i: G.int(0, 4), t: G() * 0.6 }); k++;
    }
  }
  for (let i = 0; i < 0; i++) { const s = G() < 0.5 ? -1 : 1, x = s * G.range(15, 95), y = -36 + Math.pow(G(), 1.2) * 270; if (fbm(x * 0.045, y * 0.045, 40, 3) < 0.05 || Math.hypot(x - EYE[0], y - EYE[1]) < 34) continue; kt.push({ p: [x, y, bed(x, y) - 0.1], r: [0, 0, G() * TAU], s: [2.4, 2.4, G.range(4, 13)], i: G.int(0, 4), t: G() }); }
  swayPlants(scatter('Reef growth', it, reefLib.coll), { amount: 0.045 }); swayPlants(scatter('Kelp growth', kt, kelp), { amount: 0.09 });
}
{
  // a river of fish between the statues
  const F = rng(3), fish = await fishLibrary('Fish', { glow: [0.3, 0.9, 1], power: 1.2 }), it = [];
  for (let i = 0; i < 1500; i++) {
    const t = F(), th = t * TAU * 0.92 + 0.6, r = 17 + 5 * F.gauss() * 0.5, z = 40 + 14 * Math.sin(th * 1.3) + 2.6 * F.gauss(), x = -6 + Math.cos(th) * r * 1.9, y = 92 + Math.sin(th) * r * 1.9;
    it.push({ p: [x + F.gauss() * 0.9, y + F.gauss() * 1.4, z], r: [F.range(-0.2, 0.2), 0, th + F.range(-0.2, 0.2)], s: F.range(0.55, 1.15), i: F.int(0, 2), t: F() });
  }
  const o = scatter('Fish river', it, fish), hub = D.objects.new('Fish hub', null); C.scene.collection.objects.link(hub); hub.location = [-6, 92, 40]; o.parent = hub; o.location = [6, -92, -40];
  swimFish(o); keys(hub, 'rotation_euler', [[1, 0], [LAST, 0.055 * SEC]], { index: 2, ease: 'LINEAR' });
}
{
  const J = rng(8), sets = [jellyMats('gold', { rim: [1, 0.72, 0.42], body: [0.5, 0.2, 0.12], heart: [1, 0.42, 0.2], power: 0.8 }), jellyMats('ice', { rim: [0.5, 0.95, 1], body: [0.06, 0.25, 0.4], heart: [0.4, 0.8, 1], power: 0.8 })], lib = library('Jellies');
  for (let i = 0; i < 4; i++) { const g = new Geo(); jellyGeo(g, { R: 1, seed: i + 1, open: [0.2, 0.8, 0.5, 1][i], threads: 22, arms: 4, seg: 64, rings: 22, thick: 0.016 }); const o = await toObject(g, 'Jelly ' + pad(i), { mats: sets[i % 2], coll: lib }); o.visible_shadow = false; }
  const it = [[12, 30, 20, 1.3], [-11, 112, 16, 1.9], [19, 118, 46, 1.6], [-22, 168, 52, 2.2], [14, 190, 24, 2.0], [-4, 240, 40, 2.4], [48, 92, 34, 2.0], [-52, 74, 44, 2.2], [-66, 130, 28, 2.4], [62, 150, 50, 2.4]];
  pulseJellies(scatter('Drifters', it.map(([x, y, z, s], i) => ({ p: [x, y, z], r: [J.range(-0.3, 0.3), J.range(-0.3, 0.3), J() * 6], s, i: i % 4, t: J() })), lib));
}
{
  // something enormous crosses the light
  const g = new Geo(); leviathan(g, { phase: 1.0, nu: 240, nv: 70 }); const o = await toObject(g, 'Leviathan', { mats: leviathanMats({ power: 0.9 }) });
  wingbeat(o, 1.0); o.rotation_euler = [0.12, 0.2, -1.0]; o.scale = [4.6, 4.6, 4.6];
  travel(o, 1, LAST, (t) => { const d = (t - 0.8) * SEC * 7; return [-70 + d * Math.sin(1.0), 290 + d * Math.cos(1.0), 176 - d * 0.05]; });
  const kb = o.data.shape_keys.key_blocks, S0 = [], C0 = []; for (let f = 1; f <= LAST + 3; f += 3) { const ph = 1.0 + (f / FPS - 0.8 * SEC) * 1.15; S0.push([f, Math.sin(ph)]); C0.push([f, Math.cos(ph)]); }
  keys(kb.get('beat s'), 'key_blocks["beat s"].value', S0); keys(kb.get('beat c'), 'key_blocks["beat c"].value', C0);
}
const sub = await vessel({ at: [-5.4, 40, 16.6], heading: -0.62, scale: 1.0, power: 60000, beamLen: 66, beamK: 0.9, aim: [0, 1, 0.36], angle: 22 });

// ---- water you can see
await shafts('sky', { center: [0, 150, 175], spread: [260, 280], len: 150, count: 22, r: [3, 13], tilt: [0.16, -0.1], color: [0.35, 0.8, 0.85], strength: 0.03 });
await haze([0, 190, 80], [460, 520, 190], 0.00055, [0.75, 0.92, 1], 0.45);
const flakes = await snow('Snow', { center: [-6, -50, 11], size: [48, 54, 34], count: 5200, r: [0.006, 0.034], strength: 0.75, color: [0.75, 0.92, 0.95], keepOut: EYE, keep: 2.2 });
driftSnow(flakes, { center: [-6, -50, 11], size: [48, 54, 34] });
light('SUN', 'Moon', [0, 0, 0], { color: [0.42, 0.8, 0.95], energy: 0.5, size: 0.15 }).rotation_euler = [0.62, 0.42, 0.3];

const cam = camera({ from: EYE, to: AIM, lens: 23, focus: 105, fstop: 0.6, clip: 1500 });
grade({ bloom: 0.3, bloomSize: 0.7, threshold: 0.8, vignette: 0.75, disperse: 0.006, sat: 1.1 });
C.scene.view_settings.exposure = 0.5;

// ---- the shot
{
  const F = (sec) => 1 + sec * FPS, k = SEC / 12, ease = (t) => t * t * (3 - 2 * t);
  flyCamera(cam, 1, LAST, (t) => { const e = t * 0.75 + 0.25 * ease(t) - 0.62; return [EYE[0] + 3.4 * e, EYE[1] + 26 * e, EYE[2] + 1.4 * e]; }, (t) => [AIM[0], AIM[1], AIM[2] + 3 * (t - 0.62)]);
  travel(sub, 1, LAST, (t) => { const e = (t - 0.62) * SEC; return [-5.4 + 0.42 * e, 40 + 1.7 * e, 16.6 + 0.35 * e + 0.25 * Math.sin(e * 0.9)]; });
  keys(sub, 'rotation_euler', [[1, -0.30], [F(4.5 * k), -0.42], [LAST, -0.66]], { index: 2 }); keys(sub, 'rotation_euler', [[1, 0.02], [F(6 * k), -0.03], [LAST, 0.01]], { index: 1 });
  for (const r of lit) {
    const t = wakes[`${r.i},${r.s}`] * k, g = [[1, 0], [F(t), 0], [F(t + 0.12), 0.5], [F(t + 0.22), 0.12], [F(t + 0.5), 0.7], [F(t + 0.62), 0.45], [F(t + 1.5), 1]];
    keys(r.orb, '["glow"]', g, { ease: 'LINEAR' }); keys(r.light.data, 'energy', g.map(([f, v]) => [f, v * 26000]), { ease: 'LINEAR' });
    if (r.prop) keys(C.scene, `["${r.prop}"]`, g, { ease: 'LINEAR' });
  }
  keys(C.scene, '["sweep"]', [[1, 0], [F(6.2 * k), 0], [F(8.6 * k), 1]]);
  keys(C.scene, '["portal"]', [[1, 0], [F(7.8 * k), 0.0], [F(10.6 * k), 1]]);
  keys(C.scene, '["depth"]', [[1, 0.42], [F(5 * k), 0.5], [F(10.8 * k), 1]]);
  for (const l of gateLights) { const e = l.data.energy; keys(l.data, 'energy', [[1, e * 0.004], [F(7.6 * k), e * 0.01], [F(10.7 * k), e]]); }
}
C.scene.frame_set(params.frame ?? LAST);
await ba.session.save({ path: `${root}/concepts/avenue_v2.blend` });
const f = await ba.render.frame({ path: still });
return { ms: f.render_ms, stats: f.stats, warnings: f.warnings };

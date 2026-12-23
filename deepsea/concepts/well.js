// THE WELL. A city built downward, one street coiling into the abyss. One unit is about 4 m.
import { TAU, V, clamp, lerp, smooth, gauss, rng, fbm, ridged, noise3, Geo, toObject, material, scatter, library, pad } from './core.js';
import { setup, camera, light, snow, shafts, grade } from './sea.js';
import { wellWater } from './well_sea.js';
import { paveMat, slab, slabs, rubble, bridge, lanternMats } from './well_parts.js';
import { stone, arcadeMat, glyphs, bay, column, tower } from './ruins.js';
import { reefLibrary, growthMat, kelpLibrary, fishLibrary, jellyGeo } from './life.js';
import { vessel } from './vessel.js';

const { root, still, width = 1600, height = 900, samples = 48 } = params;
const DEPTH = 400, PITCH = 15.5, PIERS = 9, BW = 8.6;
const rad = (z) => lerp(152, 62, Math.pow(clamp(-z / DEPTH), 0.82));
const EYE = [-96, -78, 6], LENS = 19;
// screen helper: at(x, y, d) is the world point d away through (x, y), both 0..1 from the top left
const HEAD = 0.742, PITCHDOWN = -0.905, fwd = [Math.cos(HEAD) * Math.cos(PITCHDOWN), Math.sin(HEAD) * Math.cos(PITCHDOWN), Math.sin(PITCHDOWN)], right = [Math.sin(HEAD), -Math.cos(HEAD), 0], upv = V.cross(right, fwd);
const at = (x, y, d) => { const k = 18 / LENS, v = V.norm(V.add(fwd, V.add(V.mul(right, (x * 2 - 1) * k), V.mul(upv, (1 - y * 2) * k * height / width)))); return V.add(EYE, V.mul(v, d)); };
const project = (p) => { const v = V.sub(p, EYE), d = V.dot(v, fwd), k = LENS / 18; return [0.5 + 0.5 * k * V.dot(v, right) / d, 0.5 - 0.5 * k * V.dot(v, upv) / d * width / height, d]; };
const AIM = V.add(EYE, V.mul(fwd, 100));
const gold = [1, 0.62, 0.26], pale = [1, 0.8, 0.5];

await ba.session.reset({ width, height, fps: 30 });
setup({ width, height, samples, volEnd: 460 });
C.scene.eevee.shadow_resolution_scale = 0.5;
const R = rng(41);

// ---- piers: great ribs of masonry that carry the Wardens
const pierA = (k) => (k + 0.35) / PIERS * TAU;
const wardens = [];
for (let k = 0; k < PIERS; k++) for (let j = 0; j < 4; j++) {
  const z = -34 - j * 104 - (k * 23) % 52; if (z < -DEPTH + 40 || (k === 4 && j === 0)) continue;
  const a = pierA(k), r = rad(z) - 17, sc = lerp(4.3, 2.9, clamp(-z / DEPTH));
  const w = { a, z, sc, x: Math.cos(a) * r, y: Math.sin(a) * r, rot: a + Math.PI / 2, kind: R.pick(['a', 'a', 'd', 'a', 'b', 'c']), lit: R() < 0.55 };
  const c = Math.cos(w.rot), s = Math.sin(w.rot), ly = 1.86 * sc; w.lamp = [w.x - s * ly, w.y + c * ly, w.z + 1.72 * sc + 5.62 * sc]; const [sx, sy, sd] = project(w.lamp); if (V.len(V.sub([w.x, w.y, w.z], EYE)) > 100 && !(sy > 0.62 && sd < 190) && !(sy > 0.72 && sx > 0.4 && sx < 0.64 && sd < 340) && !(sx > 0.93 && sy > 0.5)) wardens.push(w);
}
// the great Warden beside us, turned a little toward the eye, on a pier of its own
const HP = at(0.205, 0.235, 96), HS = 5.8;
const hero = { x: HP[0], y: HP[1], z: HP[2] - 10.2 * HS, sc: HS, rot: -2.5, kind: 'a', lit: true, hero: true };
{ const c = Math.cos(hero.rot), s = Math.sin(hero.rot), ly = 1.86 * hero.sc; hero.lamp = [hero.x - s * ly, hero.y + c * ly, hero.z + 7.34 * hero.sc]; wardens.push(hero); }
// and a last circle of them, keeping watch over the light
for (let k = 0; k < 14; k++) { const a = (k + 0.5) / 14 * TAU, sc = 3.2, r = 45; wardens.push({ a, x: Math.cos(a) * r, y: Math.sin(a) * r, z: -DEPTH - 6, sc, rot: a + Math.PI / 2, kind: R.pick(['a', 'd']), lit: false, last: true, lamp: [0, 0, 999] }); }
const dist = (p) => V.len(V.sub(p, EYE));
const lit = wardens.filter((w) => w.lit && w.kind !== 'c' && w.kind !== 'b').sort((a, b) => dist(a.lamp) - dist(b.lamp));

wellWater({
  depth: DEPTH, density: 0.0036, start: 65, amp: [0.64, 0.38, 0.145], fall: [60, 48, 33], ambientDown: [0.003, 0.012, 0.016], ambientUp: [0.012, 0.075, 0.1],
  cold: [[0, [0.009, 0.09, 0.12]], [0.3, [0.006, 0.058, 0.08]], [0.6, [0.002, 0.011, 0.016]], [1, [0.001, 0.004, 0.005]]],
  lamps: [
    { pos: [0, 0, -DEPTH - 4], color: [1, 0.74, 0.4], k: 1.7, soft: 20 },
    ...lit.slice(0, 5).map((w) => ({ pos: w.lamp, color: gold, k: w.hero ? 0.2 : 0.16, soft: 2.2 })),
  ],
});

const wall = arcadeMat('Well stone', { world: true, scale: 0.3, crustAmt: 0.42, lit: 0.07, glow: 5, spark: 0.35, sparkColor: [0.15, 0.7, 0.8], pale: [0.3, 0.33, 0.31], silt: [0.13, 0.155, 0.14] });
const wardenStone = stone('Warden stone', { carved: true, scale: 1.25, crustAmt: 0.42, spark: 0.5, pale: [0.34, 0.38, 0.36], silt: [0.17, 0.2, 0.18] });
const cliff = stone('Cliff', { world: true, scale: 0.16, crustAmt: 0.4, spark: 0.5, pale: [0.12, 0.15, 0.15], silt: [0.09, 0.11, 0.1] });
const pierMat = stone('Pier stone', {
  world: false, scale: 0.3, crustAmt: 0.38, spark: 0.3, pale: [0.28, 0.32, 0.3], silt: [0.055, 0.07, 0.064],
  extra: (N, sh, { d }) => { const m = N.times(N.group(glyphs(), { U: N.over(d.a, 3.1), V: N.over(d.b, 3.1) }).outputs.get('Mask'), N.gt(d.d, 0.4)); return N.adds(sh, N.emit([0.95, 0.72, 0.4], N.times(m, N.map(N.noise(N.geom('Position'), 0.02, 3).fac, 0.42, 0.6, 0.02, 0.5)))); },
});
const pave = paveMat();
const heroStone = stone('Hero stone', { carved: true, scale: 3.6, crustAmt: 0.45, spark: 0.25, pale: [0.3, 0.35, 0.34], silt: [0.13, 0.17, 0.15] });
const lampMat = material('Warden lamp', (N) => { const f = N.facing(0.4); N.out(N.fog(N.emit(N.mixc(f, [1, 0.84, 0.58], gold), 16))); });

// ---- the street: bays along a helix, each a module picked from a small family
{
  const lib = library('Bays'), n = 9;
  for (let i = 0; i < n; i++) {
    const g = new Geo(), h = PITCH * 0.93;
    if (i < 5) bay(g, BW, h, 4.2, { id: i * 17.3, seg: 12, fat: [0.7, 0.62, 0.74, 0.66, 0.7][i], top: [0.66, 0.7, 0.62, 0.68, 0.6][i] });
    else if (i < 7) { // two storeys of small arches
      for (let k = 0; k < 2; k++) for (let q = 0; q < 2; q++) { g.push(Geo.trs([(k - 0.5) * BW / 2, 0, q * h / 2])); bay(g, BW / 2, h / 2, 2.6, { id: i * 31 + k * 7 + q * 3, seg: 8, fat: 0.62 }); g.pop(); }
    } else { // collapsed: stub walls and a dark hollow
      g.mat = 0; const s = R() * 50; g.surf(24, 10, (u, v) => { const x = (u - 0.5) * BW, t = h * (0.35 + 0.5 * Math.abs(fbm(x * 0.5 + s, 1, 2, 4)) * 1.6) * v; return [x, 0.5 * fbm(x * 0.7, t * 0.5, s, 3), t, x, t, 0.3, 0]; }, { flip: true });
      for (let q = 0; q < 7; q++) g.box((R() - 0.5) * BW * 0.8, R.range(0, 3), R.range(0.2, 1), R.range(0.6, 2), R.range(0.6, 1.6), R.range(0.5, 1.4), { id: 0.3 });
    }
    // balustrade
    for (let q = 0; q < 7; q++) g.box((q - 3) * BW / 7, 3.5, 0.75, 0.32, 0.32, 1.5, { id: 0.3 }); g.box(0, 3.5, 1.62, BW, 0.55, 0.3, { id: 0.3 });
    await toObject(g, 'Bay ' + pad(i), { mats: [wall], coll: lib, sharp: 40 });
  }
  const it = []; let th = 0; const path = [];
  while (true) {
    const z = -PITCH * th / TAU; if (z < -DEPTH) break; const r = rad(z), da = BW / r;
    path.push([th, z, r]);
    const near = Math.min(...Array.from({ length: PIERS }, (_, k) => Math.abs(((th - pierA(k)) % TAU + TAU + Math.PI) % TAU - Math.PI)));
    if (near * r > 12.5) {
      const ruin = fbm(Math.cos(th) * 2.2, Math.sin(th) * 2.2, z * 0.018, 4), i = ruin > 0.2 ? (ruin > 0.3 ? -1 : R.int(7, 8)) : R() < 0.24 ? R.int(5, 6) : R.int(0, 4);
      if (i >= 0) it.push({ p: [Math.cos(th) * r, Math.sin(th) * r, z - PITCH * 0.95], r: [0, 0, th + Math.PI / 2], s: [1.03, 1, 1], i, t: R() });
    }
    th += da;
  }
  scatter('Street', it, lib);
  // paving under the street, and the rock it was cut from
  const g = new Geo(), K = path.length;
  g.surf(K - 1, 4, (u, v, i, j) => { const [t, z, r] = path[Math.min(i, K - 1)], q = [r + 5, r, r - 3.7, r - 3.9, r - 3.2][j], dz = [-0.4, -0.4, -0.4, -1.3, -2.4][j]; return [Math.cos(t) * q, Math.sin(t) * q, z - PITCH * 0.95 + dz, t * r, j, 0.3, 0]; });
  await toObject(g, 'Street bed', { mats: [cliff], sharp: 40 });
  const gs = new Geo(), S = rng(77);
  for (let t = 0; t < path[K - 1][0];) {
    const z = -PITCH * t / TAU, r = rad(z), w = S.range(1.5, 2.6), worn = fbm(Math.cos(t) * 5, Math.sin(t) * 5, z * 0.05, 3);
    gs.push(Geo.trs([Math.cos(t) * r, Math.sin(t) * r, z - PITCH * 0.95], [0, 0, t + Math.PI / 2]));
    if (S() > 0.05) slab(gs, S, 0, 0.75, 0.02, w, 1.7); if (S() > 0.05 + Math.max(0, worn)) slab(gs, S, w * 0.2, 2.35, 0.02, w, 1.45);
    if (S() > 0.12 + Math.max(0, worn) * 2.4) slab(gs, S, 0, 3.6 + S() * 0.25, 0.1, w, 1.05, { th: 0.8 });
    if (worn > 0.16 && S() < 0.5) rubble(gs, S, 0, 2, 0, 2.4, 4, 1.4);
    gs.pop(); t += w / r;
  }
  await toObject(gs, 'Paving', { mats: [pave], smooth: false });
  const c = new Geo(); c.surf(400, 300, (u, v) => { const t = u * TAU, z = 60 - v * (DEPTH + 90), r = rad(z) + 4.6 + (z > -2 ? smooth(-2, 50, z) * 60 : 0), n = 5 * ridged(Math.cos(t) * 5, Math.sin(t) * 5, z * 0.03, 5) + (z > 0 ? 12 * fbm(Math.cos(t) * 4, Math.sin(t) * 4, z * 0.03, 5) : 0); return [Math.cos(t) * (r + n), Math.sin(t) * (r + n), z, 0, 0, 0, 0]; });
  await toObject(c, 'Cliff', { mats: [cliff] });
}
// ---- piers and their Wardens
{
  const g = new Geo(), gt = new Geo(), S = rng(5);
  for (let k = 0; k < PIERS; k++) {
    const a = pierA(k); let z = 10;
    while (z > -DEPTH - 10) {
      const h = 19, r = rad(z - h / 2), gone = fbm(k * 3.1, z * 0.02, 8, 3) > 0.3;
      if (!gone) {
        g.push(Geo.trs([Math.cos(a) * (r - 3), Math.sin(a) * (r - 3), z - h / 2], [0, 0, a + Math.PI / 2]));
        g.box(0, 0, 0, 20, 14, h * 0.99, { id: k }); g.box(0, 5.5, 0, 9, 8, h * 0.98, { id: k }); for (const s of [-1, 1]) g.box(7.4 * s, 6.6, 0, 2.6, 4, h * 0.99, { id: k });
        g.box(0, 1.2, h * 0.47, 23, 17.5, 1.3, { id: k }); g.box(0, 5.8, h * 0.43, 11, 9.4, 1.0, { id: k });
        const b = g.n; g.surf(1, 1, (u, v) => [lerp(3.6, -3.6, u), 9.62, lerp(-h * 0.4, h * 0.36, v), u * 7.2, v * h * 0.76 + k * 40, k, 1]);
        g.pop();
        gt.push(Geo.trs([Math.cos(a) * (r - 3), Math.sin(a) * (r - 3), z - h / 2], [0, 0, a + Math.PI / 2]));
        slabs(gt, S, -11.3, 11.3, -2, 9.8, h * 0.47 + 1.02, 2.3, { edge: 0.22 }); rubble(gt, S, S.range(-8, 8), 7, h * 0.47 + 1, 4, 9, 1.7);
        for (let q = 0; q < 12; q++) if (S() > 0.3) gt.box((q - 5.5) * 1.95, 9.3, h * 0.47 + 1.9, 0.5, 0.5, 1.9, { id: q }); // what is left of a rail
        gt.pop();
      }
      z -= h;
    }
  }
  await toObject(gt, 'Pier tops', { mats: [pave], smooth: false });
  const gw = new Geo();
  for (const w of wardens) { if (w.last) continue; const s = w.sc; gw.push(Geo.trs([w.x, w.y, w.z + 1.72 * s], [0, 0, w.rot])); // paved plinth steps, left open where the robe stands
    for (const [bx, by, z, ix, iy] of [[2.46, 2.2, 0.64, 1.75, 1.35], [2.92, 2.66, 0.12, 2.5, 2.25], [3.36, 3.1, -0.35, 2.95, 2.7]]) { const q = 1.9, nx = Math.round(2 * bx * s / q), ny = Math.round(2 * by * s / q); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = ((i + 0.5) / nx * 2 - 1) * bx, y = ((j + 0.5) / ny * 2 - 1) * by; if (z > 0.5 ? Math.hypot(x / ix, (y + 0.1) / iy) < 1 : Math.abs(x) < ix - 0.1 && Math.abs(y) < iy - 0.1) continue; if (S() < 0.03) continue; slab(gw, S, x * s, (y - 0.1) * s, z * s + 0.18, 2 * bx * s / nx, 2 * by * s / ny); } }
    rubble(gw, S, S.range(-1, 1) * s, 1.9 * s, 0.68 * s, s * 0.8, 14, 1.5); gw.pop(); }
  await toObject(gw, 'Plinths', { mats: [pave], smooth: false });
  for (const w of wardens) { if (w.last) continue; g.push(Geo.trs([w.x, w.y, w.z], [0, 0, w.rot])); const s = w.sc; for (let i = 0; i < 5; i++) g.box(0, -1.2 * i * s * 0.32, -s * (0.35 + i * 0.7), s * (7.2 - i * 1.1), s * (6.8 - i * 0.7), s * 0.72, { id: 1 }); g.pop(); }
  { // the hero's pier: a stepped shaft falling into the dark, tied back to the wall
    g.push(Geo.trs([hero.x, hero.y, 0], [0, 0, hero.rot]));
    for (let f = 0; f < 4; f++) { g.push(Geo.trs([0, 0, hero.z], [0, 0, f * Math.PI / 2])); const y = f % 2 ? 21.3 : 20.1; // inscription around its neck
      g.box(0, y - 1.2, -14.5, 40, 2.2, 17, { id: 3 }); for (const e of [-6.1, -22.9]) g.box(0, y - 0.9, e, 43, 3.4, 1.2, { id: 3 }); for (let q = -3; q <= 3; q++) g.box(q * 6.6, y - 0.6, -14.5, 1.1, 2.2, 16, { id: q });
      for (let q = -3; q < 3; q++) g.surf(1, 1, (u, v) => [(q + 0.5) * 6.6 + lerp(2.6, -2.6, u), y - 0.05, lerp(-22, -7, v), u * 5.2 + q * 6.2, v * 15 + f * 31, 2, 1]);
      g.pop(); }
    for (let z = hero.z - 24, i = 0; z > -DEPTH; z -= 22, i++) { g.box(0, -2, z - 11, 40 - i * 1.2, 36 - i * 1.2, 21.8, { id: i }); g.box(0, -2, z - 1.4, 45 - i * 1.2, 41 - i * 1.2, 2.2, { id: i }); for (const s of [-1, 1]) for (const e of [-1, 1]) g.box(s * (18 - i * 0.6), -2 + e * (16 - i * 0.6), z - 11, 7, 7, 21.8, { id: i }); }
    g.pop();
  }
  { // galleries cut into the hero's pier
    const ga = new Geo(), S2 = rng(9); ga.push(Geo.trs([hero.x, hero.y, 0], [0, 0, hero.rot]));
    for (let z = hero.z - 24, i = 0; z > -DEPTH; z -= 22, i++) for (let f = 0; f < 4; f++) { const half = [18, 20][f % 2] - i * 0.6; ga.push(Geo.trs([0, -2, z - 21.6], [0, 0, f * Math.PI / 2])); for (let q = 0; q < 4; q++) for (let e = 0; e < 2; e++) if (S2() > 0.08) { ga.push(Geo.trs([(q - 1.5) * 6.6, half + 1.6, e * 9.6])); bay(ga, 6.6, 9.5, 1.5, { id: S2() * 900, seg: 8 }); ga.pop(); } ga.pop(); }
    ga.pop(); await toObject(ga, 'Hero galleries', { mats: [wall], sharp: 40 });
  }
  await toObject(g, 'Piers', { mats: [pierMat], smooth: false });
  const src = {}; for (const k of ['a', 'b', 'c', 'd']) { const got = D.libraries.load(`${root}/assets/warden_${k}.blend`, { objects: ['warden_' + k] }).objects[0]; got.data.materials.clear(); got.data.materials.append(wardenStone); src[k] = got.data; }
  const og = new Geo(); og.sphere(0, 0, 0, 0.5, 28, 18); const oo = await toObject(og, 'Orb', { mats: [lampMat] }), om = oo.data; D.objects.remove(oo);
  { const got = D.libraries.load(`${root}/assets/well_hero.blend`, { objects: ['well_hero'] }).objects[0]; got.data.materials.clear(); got.data.materials.append(heroStone); src.hero = got.data; }
  wardens.forEach((w, i) => {
    const o = D.objects.new('Warden ' + pad(i), src[w.hero ? 'hero' : w.kind]); C.scene.collection.objects.link(o); o.location = [w.x, w.y, w.z + 1.72 * w.sc]; o.rotation_euler = [0, 0, w.rot]; o.scale = [w.sc, w.sc, w.sc]; w.ob = o;
    if (!lit.includes(w)) return;
    const l = D.objects.new('Orb ' + pad(i), om); C.scene.collection.objects.link(l); l.location = w.lamp; { const q = w.sc * (w.hero ? 0.72 : 0.85); l.scale = [q, q, q]; } l.visible_shadow = false;
    light('POINT', 'Lamp ' + pad(i), w.lamp, { color: gold, energy: w.hero ? 60000 : 36000, size: w.hero ? 3 : 2, shadow: lit.indexOf(w) < 3, range: w.hero ? 95 : 48 });
  });
}
// ---- bridges: one whole, one broken over the light, one far below
{
  const g = new Geo(), gp = new Geo(), B = rng(19), end = (k, z, inset) => { const r = rad(z) - inset; return [Math.cos(pierA(k)) * r, Math.sin(pierA(k)) * r, z]; };
  bridge(g, gp, B, end(1, -92, 9), end(3, -92, 9), { rise: 13, w: 9, deep: 26 });
  bridge(g, gp, B, end(3, -226, 6), end(8, -226, 6), { rise: 20, w: 10, deep: 34, mod: 7, gone: (t) => t > 0.55 && t < 0.72 });
  bridge(g, gp, B, end(0, -318, 5), end(3, -318, 5), { rise: 12, w: 7, deep: 22, mod: 5.5, gone: (t) => t > 0.3 && t < 0.42 });
  await toObject(g, 'Bridges', { mats: [wall], sharp: 40 });
  await toObject(gp, 'Bridge decks', { mats: [pave], smooth: false });
}
// ---- the light at the bottom
{
  const m = material('Below', (N) => { // a rose window laid flat: dark tracery and script over the light
    const d = N.dat(), r = N.times(d.b, 7), row = N.floor(r), s = N.group(glyphs(), { U: N.times(d.a, N.times(8, N.plus(row, 1))), V: r }).outputs.get('Mask');
    const ring = N.map(N.abs(N.minus(N.fract(N.plus(r, 0.5)), 0.5)), 0.035, 0.06, 1, 0), petal = N.abs(N.sin(N.times(d.a, Math.PI * 12))), rose = N.map(N.abs(N.minus(d.b, N.plus(0.44, N.times(petal, 0.24)))), 0.01, 0.018, 1, 0);
    const spoke = N.times(N.map(N.times(N.abs(N.sin(N.times(d.a, Math.PI * 24))), d.b), 0.03, 0.05, 1, 0), N.gt(d.b, 0.285));
    const mask = N.times(N.max(N.max(s, ring), N.max(rose, spoke)), N.map(N.noise(N.geom('Position'), 0.06, 4).fac, 0.36, 0.5, 0.35, 1)), burn = N.map(N.noise(N.geom('Position'), 0.035, 5, 0.6).fac, 0.3, 0.7, 0.65, 1.3);
    N.out(N.fog(N.emit(N.mixc(d.b, [1, 0.7, 0.3], [1, 0.42, 0.1]), N.times(N.times(N.map(d.b, 0, 1, 15, 2.4), burn), N.minus(1, N.times(mask, 0.88))))));
  });
  const g = new Geo(); g.surf(160, 20, (u, v) => { const t = u * TAU, r = v * 66; return [Math.cos(t) * r, Math.sin(t) * r, -DEPTH - 8, u, v, 0, 0]; });
  await toObject(g, 'Below', { mats: [m] });
}
light('POINT', 'Heart', [0, 0, -DEPTH + 16], { color: [1, 0.7, 0.36], energy: 3.2e6, size: 16, range: 270 });
light('POINT', 'Heart high', [0, 0, -DEPTH + 120], { color: [1, 0.56, 0.22], energy: 0.22e6, size: 24, shadow: false, range: 190 });
light('SPOT', 'Sky', [-40, -30, 330], { to: [20, 20, -150], color: [0.2, 0.68, 0.85], energy: 8e6, size: 30, angle: 80, blend: 0.8 });
light('SPOT', 'Sliver', [20, 0, 320], { to: [104, 60, -165], color: [0.42, 0.85, 1], energy: 9e7, size: 4, angle: 9, blend: 0.35 });

// ---- hanging gardens
const palette = [[0.42, 0.08, 0.07], [0.5, 0.2, 0.06], [0.05, 0.3, 0.27], [0.06, 0.24, 0.2], [0.42, 0.3, 0.13], [0.05, 0.22, 0.32]];
const reefLib = await reefLibrary('Reef', [growthMat('Growth', palette, { tip: 0.22, rim: 0.12, base: 0.3 })]), kelp = await kelpLibrary('Kelp', { lo: [0.008, 0.04, 0.032], hi: [0.07, 0.36, 0.24], glow: 0.3, lean: 0.2 });
{
  const G = rng(12), it = [], kt = [];
  for (let i = 0; i < 11000; i++) { const th = G() * TAU * DEPTH / PITCH, z = -PITCH * th / TAU, r = rad(z), q = r - G.range(0.6, 3.9), p = [Math.cos(th) * q, Math.sin(th) * q, z - PITCH * 0.95 + 0.05]; if (fbm(Math.cos(th) * 3, Math.sin(th) * 3, z * 0.03 + 9, 3) < 0) continue; it.push({ p, r: [0, 0, G() * TAU], s: lerp(0.8, 5.2, Math.pow(G(), 2)), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); }
  for (let i = 0; i < 11000; i++) { const th = G() * TAU * DEPTH / PITCH, z = -PITCH * th / TAU, r = rad(z); if (fbm(Math.cos(th) * 3, Math.sin(th) * 3, z * 0.03 + 30, 3) < 0.03) continue; kt.push({ p: [Math.cos(th) * (r - 4.05), Math.sin(th) * (r - 4.05), z - PITCH * 0.95 - 0.4], r: [Math.PI + G.range(-0.1, 0.1), G.range(-0.1, 0.1), G() * TAU], s: [5, 5, G.range(5, 17)], i: G.int(0, 4), t: G() * 0.9 }); }
  for (const w of wardens) {
    if (w.last) continue;
    const me = w.ob.data, n = me.vertices.length, co = new Float32Array(n * 3), no = new Float32Array(n * 3); me.vertices.foreach_get('co', co); me.vertices.foreach_get('normal', no);
    const c = Math.cos(w.rot), s = Math.sin(w.rot), close = dist([w.x, w.y, w.z]) < 190; let k = 0, guard = 0;
    while (k < (close ? 200 : 60) && guard++ < 40000) { const v = G.int(0, n - 1), z = co[v * 3 + 2]; if (no[v * 3 + 2] < 0.45 || z < -1.5 || (z > 7.6 && (w.hero ? co[v * 3 + 1] > -0.35 || G() < 0.8 : G() < 0.6))) continue; const lx = co[v * 3] * w.sc, ly = co[v * 3 + 1] * w.sc, p = [w.x + c * lx - s * ly, w.y + s * lx + c * ly, w.z + (1.72 + z) * w.sc]; if (V.len(V.sub(p, w.lamp)) < 3.4) continue; it.push({ p, r: [G.range(-0.3, 0.3), G.range(-0.3, 0.3), G() * TAU], s: G.range(0.4, 1.4), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); k++; }
    k = 0; guard = 0; while (k < (close ? 60 : 16) && guard++ < 30000) { const v = G.int(0, n - 1), z = co[v * 3 + 2]; if (no[v * 3 + 2] > -0.35 || z < 4) continue; const lx = co[v * 3] * w.sc, ly = co[v * 3 + 1] * w.sc; kt.push({ p: [w.x + c * lx - s * ly, w.y + s * lx + c * ly, w.z + (1.72 + z) * w.sc], r: [Math.PI, 0, G() * TAU], s: [1.6, 1.6, G.range(2, 7)], i: G.int(0, 4), t: G() * 0.8 }); k++; }
  }
  for (let k = 0; k < PIERS; k++) for (let z = 10, q = 0; z > -DEPTH; z -= 19, q++) { const a = pierA(k), r = rad(z - 9.5) - 3, c = Math.cos(a + Math.PI / 2), s = Math.sin(a + Math.PI / 2); // clumps on every pier ledge
    if (fbm(k * 3.1, z * 0.02, 8, 3) > 0.3) continue;
    for (let i = 0; i < 26; i++) { const side = G() < 0.5 ? -1 : 1, x = side * (11 - Math.abs(G.gauss()) * 3.2), y = 9.4 - Math.abs(G.gauss()) * 2.4, p = [Math.cos(a) * r + c * x - s * y, Math.sin(a) * r + s * x + c * y, z - 0.1]; if (i < 15) it.push({ p, r: [0, 0, G() * TAU], s: G.range(1.2, 4.4), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); else kt.push({ p: [Math.cos(a) * r + c * x - s * 9.9, Math.sin(a) * r + s * x + c * 9.9, z - 0.5], r: [Math.PI, G.range(-0.1, 0.1), G() * TAU], s: [5, 5, G.range(5, 15)], i: G.int(0, 4), t: G() * 0.8 }); } }
  for (let i = 0; i < 90; i++) { const e = G() < 0.5 ? 1 : -1, f = G() < 0.5; const c = Math.cos(hero.rot), s = Math.sin(hero.rot), x = f ? 23 * e : G.range(-22, 22), y = f ? G.range(-20, 18) : 21.5 * e; kt.push({ p: [hero.x + c * x - s * y, hero.y + s * x + c * y, hero.z - G.pick([5.5, 22.5])], r: [Math.PI, G.range(-0.08, 0.08), G() * TAU], s: [5, 5, G.range(5, 16)], i: G.int(0, 4), t: G() * 0.8 }); }
  scatter('Terrace reef', it, reefLib.coll); scatter('Hanging weed', kt, kelp);
}
// ---- the lanterns: medusae rising out of the dark in one slow twisting column
{
  const J = rng(8), warm = lanternMats('gold', { hot: [1, 0.68, 0.3], paper: [1, 0.4, 0.09], power: 3 }), ice = lanternMats('ice', { hot: [0.85, 0.97, 1], paper: [0.25, 0.7, 0.95], power: 2 }), lib = library('Jellies');
  for (let i = 0; i < 9; i++) { const g = new Geo(); jellyGeo(g, { R: 1, seed: i + 1, open: [0.1, 0.9, 0.5, 1, 0.3, 0.7, 0.2, 0.6, 0.8][i], threads: 9, threadLen: J.range(2.6, 5.5), arms: 4, armLen: J.range(1.8, 3.4), sway: J.range(0.4, 1), drift: [J.range(-0.4, 0.4), J.range(-0.4, 0.4)], seg: 32, rings: 12, thick: 0.014 }); const o = await toObject(g, 'Jelly ' + pad(i), { mats: i === 8 ? ice : warm, coll: lib }); o.visible_shadow = false; }
  const it = [], put = (p, s, i) => it.push({ p, r: [J.gauss() * 0.28, J.gauss() * 0.28, J() * TAU], s, i: i ?? (J() < 0.06 ? 8 : J.int(0, 7)), t: J() });
  let guard = 0;
  while (it.length < 900 && guard++ < 20000) {
    const h = Math.pow(J(), 1.25), z = lerp(-DEPTH + 14, -30, h), a = h * 8.2 + (J() < 0.3 ? Math.PI : 0), R0 = lerp(12, 32, h), sp = lerp(3.5, 6.5, h);
    if (fbm(h * 11, a * 0.6, 3, 3) < J.range(-0.12, 0.12)) continue; // gaps between the clusters
    const p = [Math.cos(a) * R0 + J.gauss() * sp, Math.sin(a) * R0 + J.gauss() * sp, z + J.gauss() * 5];
    if (dist(p) < 95) continue; put(p, 0.5 + 1.1 * Math.pow(J(), 2.4));
  }
  for (const [x, y, d, s, i] of [[0.565, 0.2, 92, 1.2, 1], [0.6, 0.29, 120, 1.5, 4], [0.53, 0.33, 135, 1.8, 6], [0.71, 0.62, 100, 1.0, 2], [0.47, 0.5, 125, 1.8, 0]]) put(at(x, y, d), s, i);
  scatter('Lanterns', it, lib);
  for (const h of [0.2, 0.5, 0.8]) { const a = h * 8.2, r = lerp(12, 34, h); light('POINT', 'Lantern glow ' + h, [Math.cos(a) * r, Math.sin(a) * r, lerp(-DEPTH, -30, h)], { color: [1, 0.55, 0.22], energy: 6e4, size: 12, shadow: false, range: 80, spec: 0.2 }); }
}
{
  const F = rng(3), fish = await fishLibrary('Fish', { glow: [0.3, 0.9, 1], power: 0.25 }), it = [], c = at(0.8, 0.45, 150);
  for (let i = 0; i < 420; i++) { const t = F(), a = t * TAU * 0.8, r = 20 + 2.4 * F.gauss(); it.push({ p: [c[0] + Math.cos(a) * r + F.gauss(), c[1] + Math.sin(a) * r + F.gauss(), c[2] - 14 * t + 2 * F.gauss()], r: [-0.2, 0, a], s: F.range(0.9, 1.7), i: F.int(0, 2), t: F() }); }
  scatter('Fish coil', it, fish);
}
{ // the visitor, lamp cutting down into the well
  const p = at(0.66, 0.36, 84), q = [4, 4, -250], d = V.norm(V.sub(q, p)), hd = Math.hypot(d[0], d[1]), pt = -0.22, c = Math.cos(-pt), s = Math.sin(-pt);
  await vessel({ at: p, heading: Math.atan2(-d[0], d[1]), pitch: pt, scale: 1.65, lamp: [0.62, 0.87, 1], power: 1.6e6, beamLen: 120, beamK: 1.1, aim: [0, hd * c - d[2] * s, hd * s + d[2] * c], angle: 11 });
}
await shafts('sky', { center: [65, 33, 60], spread: [34, 34], len: 330, count: 9, r: [2, 9], tilt: [0.17, 0.12], color: [0.25, 0.72, 0.88], strength: 0.4 });
await snow('Snow', { center: [-80, -62, -14], size: [60, 60, 50], count: 3600, r: [0.007, 0.035], strength: 0.45, color: [0.7, 0.88, 0.9], keepOut: EYE, keep: 4 });
camera({ from: EYE, to: AIM, lens: LENS, focus: 110, fstop: 1.2, clip: 1500 });
grade({ bloom: 0.4, bloomSize: 0.7, threshold: 0.75, vignette: 0.6, disperse: 0.006, sat: 1.06 });
C.scene.view_settings.exposure = 0.25; C.scene.view_settings.look = 'AgX - High Contrast';
await ba.session.save({ path: `${root}/concepts/well.blend` });
const f = await ba.render.frame({ path: still });
return { ms: f.render_ms, stats: f.stats, warnings: (f.warnings ?? []).slice(0, 2), wardens: wardens.length, wardenPolys: hero.ob.data.polygons.length };

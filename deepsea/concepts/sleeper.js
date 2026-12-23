// THE SLEEPER. The drowned sovereign's face, large as a hill, the second before the eye opens. One unit is about 4 m.
import { TAU, V, clamp, lerp, smooth, gauss, rng, fbm, ridged, Geo, toObject, material, scatter, library, pad } from './core.js';
import { water, setup, camera, light, haze, snow, shafts, grade } from './sea.js';
import { stone, column, rock, stair } from './ruins.js';
import { reefLibrary, growthMat, kelpLibrary, fishLibrary, jellyGeo, jellyMats } from './life.js';
import { vessel } from './vessel.js';
import { Vector, Matrix } from 'mathutils';

const { root, still, width = 1600, height = 900, samples = 48, save = true } = params;
const gold = [1, 0.56, 0.17], warm = [1, 0.83, 0.62], cold = [0.36, 0.78, 0.9];
await ba.session.reset({ width, height, fps: 30 });
setup({ width, height, samples, volEnd: 380 });

// ---- where the head lies
const S = 50, HEAD = [27, 162, 37], YAW = 153, TILT = 24, ROLL = -13;
const deg = Math.PI / 180, rot = (a, ax) => Matrix.Rotation(a * deg, 4, ax);
const M = Matrix.Translation(Vector(HEAD)).matmul(rot(YAW, 'Z')).matmul(rot(TILT, 'X')).matmul(rot(ROLL, 'Y')).matmul(Matrix.Diagonal(Vector([S, S, S, 1])));
const at = (p) => M.matmul(Vector(p)).toArray();
const dirOf = (n) => V.norm(V.sub(at(n), at([0, 0, 0])));

// ---- seabed height
const hx = HEAD[0], hy = HEAD[1];
const bed = (x, y) => {
  const r = Math.hypot(x, y), dx = x - hx, dy = y - hy;
  const w = x * 0.80 + y * 0.6 + 16 * fbm(x * 0.012, y * 0.012, 3, 3), k = w / 46, f = k - Math.floor(k); // long asymmetric dunes
  let h = 4.2 * (f < 0.72 ? smooth(0, 0.72, f) : smooth(1, 0.72, f)) * smooth(18, 60, r) * lerp(0.35, 1, smooth(20, 70, Math.abs(x - 6))) + 1.8 * fbm(x * 0.022, y * 0.022, 1, 4);
  h += 15 * Math.exp(-((dx - 58) ** 2 / 2000 + (dy + 22) ** 2 / 1500)) + 4 * Math.exp(-((dx + 52) ** 2 / 900 + (dy + 40) ** 2 / 900)); // silt banked against the cheek and chin
  h += smooth(120, 330, Math.abs(x)) * 26 * ridged(x * 0.011, y * 0.011, 2, 5);
  h += 0.10 * Math.sin((x * 0.5 + y) * 2.1 + 5 * fbm(x * 0.07, y * 0.07, 9, 3)) * smooth(90, 12, r);
  h += 2.3 * smooth(5, 24, Math.abs(x + 2)) * smooth(60, 14, y);                       // we look out of a shallow trough
  return h;
};
const EYE = [0, 0, bed(0, 0) + 3.4], AIM = [5, 150, 50], LENS = 24;

// ---- the head itself
let asset, got; // the finished face when it is there, the stand-in until then
for (const k of params.asset ? [params.asset] : ['sleeper', 'sleeper_standin']) { asset = `${root}/assets/${k}.blend`; try { got = D.libraries.load(asset, { objects: ['sleeper', 'sleeper_halo'] }).objects; break; } catch (e) { if (k === 'sleeper_standin') throw e; } }
const head = got[0], halo = got[1];
for (const o of [head, halo]) { C.scene.collection.objects.link(o); o.matrix_world = M; }
C.view_layer.update();
const pick = (x, z) => { const [hit, loc, n] = head.ray_cast(Vector([x, 3, z]), Vector([0, -1, 0])); return hit ? { p: at(loc.toArray()), n: dirOf(n.toArray()) } : { p: at([x, 0.6, z]), n: dirOf([0, 1, 0]) }; };
const lid = pick(-0.29, -0.01), lidFar = pick(0.29, -0.01), cheek = pick(-0.36, -0.24), brow = pick(-0.05, 0.4);
const toEye = V.norm(V.sub(EYE, lid.p)), front = V.norm(V.add(dirOf([0, 1, 0]), V.mul(toEye, 1.1)));
const SUB = V.add(lid.p, V.add(V.mul(front, 12.5), [-2.5, 0, 2.2]));

water({
  low: [0.0003, 0.0012, 0.0021], low2: [0.0007, 0.0034, 0.0056], mid: [0.0016, 0.0092, 0.0140], high: [0.0012, 0.0085, 0.0140], top: [0.0025, 0.0190, 0.0290],
  density: 0.0036, start: 8, ambient: 1.6, murk: [0.6, 1.3], eye: EYE,
  glows: [{ dir: [-0.42, 0.72, 0.62], color: [0.006, 0.036, 0.046], power: 9 }],
  lamps: [
    { pos: SUB, color: warm, k: 0.32, soft: 1.5 },
    { pos: [hx + 10, hy + 110, 70], color: [0.14, 0.60, 0.72], k: 1.7, soft: 60 },     // cold bloom behind the shell cuts its silhouette
  ],
});
C.scene['wake'] = 0.5; C.scene['wake'] = 1;

// ---- materials
const sleeperStone = (name, sc) => stone(name, {
  carved: true, scale: sc, crustAmt: 0.34, spark: 0.12, siltAmt: 0.55, pale: [0.35, 0.38, 0.36], silt: [0.30, 0.32, 0.29],
  extra: (N, sh, { d, fine }) => {
    const pulse = N.map(N.noise(N.coord('Object'), 5, 3).fac, 0.35, 0.65, 0.35, 1.3), core = N.pow(N.max(d.d, 0), 3);
    return N.adds(sh, N.emit(N.mixc(core, [1, 0.34, 0.06], [1, 0.68, 0.28]), N.times(N.times(core, pulse), N.times(N.attr('wake', 'VIEW_LAYER').fac, 7))));
  },
});
const mHead = sleeperStone('Sleeper stone', 13), mHalo = sleeperStone('Shell stone', 9);
head.data.materials.clear(); head.data.materials.append(mHead); halo.data.materials.clear(); halo.data.materials.append(mHalo);
const wardenStone = stone('Warden stone', { carved: true, scale: 1.25, crustAmt: 0.42, spark: 0.3, pale: [0.33, 0.36, 0.34] });
const block = stone('Old stone', { world: true, scale: 0.7, crustAmt: 0.42, spark: 0.3, pale: [0.3, 0.33, 0.31] });
const ground = stone('Seabed', { world: true, scale: 0.42, crustAmt: 0.16, spark: 0.4, siltAmt: 1, silt: [0.10, 0.115, 0.108], pale: [0.085, 0.1, 0.095] });

{ // seabed as a fan opening from the lens, so detail follows perspective
  const g = new Geo();
  g.surf(760, 760, (u, v) => { const a = (u - 0.5) * 2.7, r = 1.5 * Math.pow(430, v), x = EYE[0] + Math.sin(a) * r, y = EYE[1] - 2 + Math.cos(a) * r; return [x, y, bed(x, y) + 0.05 * fbm(x * 0.6, y * 0.6, 4, 4), 0, 0, 0, 0]; }, { flip: true });
  await toObject(g, 'Seabed', { mats: [ground] });
}

// ---- those who kept watch
const R = rng(77), wardens = [];
{
  const src = {};
  for (const k of ['a', 'b', 'c', 'd']) { const w = D.libraries.load(`${root}/assets/warden_${k}.blend`, { objects: ['warden_' + k] }).objects[0]; w.data.materials.clear(); w.data.materials.append(wardenStone); src[k] = w.data; }
  const put = (k, x, y, s, yaw, lean = 0, tip = 0, sink = 0) => { const o = D.objects.new('Warden ' + pad(wardens.length), src[k]); C.scene.collection.objects.link(o); o.location = [x, y, bed(x, y) + (1.5 - sink) * s]; o.rotation_euler = [tip, lean, yaw * deg]; o.scale = [s, s, s]; wardens.push({ x, y, ob: o, s, rot: [tip, lean, yaw * deg] }); };
  put('a', -34, 92, 1.0, 200, 0.03); put('d', -45, 104, 1.0, 210, -0.05, 0.04, 0.5); put('b', -25, 80, 1.0, 195, -0.10, 0.05, 0.4);
  put('a', -58, 118, 1.0, 220, 0.02); put('a', -73, 134, 1.0, 225); put('c', 35, 78, 1.0, 160, 0.16, -0.06, 1.2); put('a', 47, 88, 1.0, 150, -0.04, 0, 0.6);
}
{
  const cl = library('Columns'), CR = rng(5), it = [];
  for (let i = 0; i < 6; i++) { const g = new Geo(); column(g, CR, 15, 0.95, i > 0); await toObject(g, 'Column ' + pad(i), { mats: [block], coll: cl, sharp: 40 }); }
  for (let i = 0; i < 13; i++) for (const s of [-1, 1]) { if (CR() < 0.2) continue; const t = i / 12, x = lerp(-15, -11, t) + s * 4.2 + CR.range(-0.2, 0.2), y = 50 + i * 4.6; it.push({ s: 0.5, p: [x, y, bed(x, y) - 0.4], r: [CR.range(-0.05, 0.05), CR.range(-0.07, 0.07), CR() * 6], i: CR() < 0.22 ? 0 : CR.int(1, 5), t: CR() }); }
  for (const [x, y, a, i] of [[-9, 58, 1.1, 2], [14, 66, 2.0, 0], [-24, 64, 0.4, 3], [24, 60, 2.6, 4]]) it.push({ s: 0.5, p: [x, y, bed(x, y) + 0.5], r: [Math.PI / 2 + CR.range(-0.08, 0.08), 0, a], i, t: 0 });
  scatter('Colonnade', it, cl);
  const g = new Geo(); stair(g, 9, 6, 15, 18); const st = await toObject(g, 'Stair', { mats: [block], smooth: false }); st.location = [-7, 122, bed(-7, 112) - 0.6]; st.rotation_euler = [0.02, 0.03, -0.1];
  const rl = library('Rocks'); for (let i = 0; i < 6; i++) { const q = new Geo(); rock(q, CR, 1); await toObject(q, 'Rock ' + pad(i), { mats: [ground], coll: rl }); }
  const rt = []; for (let i = 0; i < 900; i++) { const a = CR.range(-0.8, 0.8), r = 9 + 230 * Math.pow(CR(), 1.3), x = Math.sin(a) * r, y = Math.cos(a) * r; rt.push({ p: [x, y, bed(x, y) - 0.1], r: [CR() * 6, CR() * 6, CR() * 6], s: 0.1 + Math.pow(CR(), 7) * (r > 70 ? 2.6 : 1.0), i: CR.int(0, 5), t: CR() }); }
  for (const [x, y, s, i] of [[-13.5, 15, 3.0, 0], [-18, 21, 4.2, 2], [15, 17, 2.6, 1], [21, 24, 4.4, 3]]) rt.push({ p: [x, y, bed(x, y) - 0.3], r: [0.2, 0.1, i * 2], s, i, t: 0 });
  scatter('Rubble', rt, rl);
}

// ---- gardens
const palette = [[0.62, 0.15, 0.17], [0.8, 0.40, 0.16], [0.10, 0.48, 0.46], [0.42, 0.18, 0.46], [0.72, 0.56, 0.32], [0.12, 0.36, 0.55]];
const reefLib = await reefLibrary('Reef', [growthMat('Growth', palette, { tip: 0.22, rim: 0.08, base: 0.3 })]);
const kelp = await kelpLibrary('Kelp', { lo: [0.006, 0.025, 0.022], hi: [0.04, 0.17, 0.13], glow: 0.12, lean: 0.4 });
{
  const G = rng(12), it = [], kt = [];
  for (let i = 0; i < 2600; i++) { const near = G() < 0.5, a = G.range(-0.85, 0.85), r = near ? 6 + 30 * Math.pow(G(), 1.2) : 30 + 170 * G(), x = Math.sin(a) * r, y = Math.cos(a) * r; if (near && Math.abs(x) < 4.5 + 2 * fbm(y * 0.2, 1, 1, 2)) continue; if (fbm(x * 0.07, y * 0.07, 20, 3) < 0.04) continue; it.push({ p: [x, y, bed(x, y) - 0.04], r: [G.range(-0.2, 0.2), G.range(-0.2, 0.2), G() * TAU], s: near ? G.range(0.25, 0.95) : G.range(0.6, 1.7), i: G.int(0, reefLib.n - 1), t: clamp(fbm(x * 0.05, y * 0.05, 30, 2) + 0.5 + G.range(-0.2, 0.2), 0, 0.99) }); }
  for (let i = 0; i < 420; i++) { const a = G.range(-0.85, 0.85), r = 12 + 150 * G(), x = Math.sin(a) * r, y = Math.cos(a) * r; if (Math.abs(a) < 0.3 && r < 80) continue; if (fbm(x * 0.05, y * 0.05, 40, 3) < 0.08) continue; kt.push({ p: [x, y, bed(x, y) - 0.1], r: [0, 0, G() * TAU], s: G.range(1.2, 3.2), i: G.int(0, 4), t: G() * 0.7 }); }
  const sample = (ob, fn, want, tries = 400000) => { const me = ob.data, n = me.vertices.length, co = new Float32Array(n * 3), no = new Float32Array(n * 3), dt = new Float32Array(n * 4); me.vertices.foreach_get('co', co); me.vertices.foreach_get('normal', no); me.attributes.get('dat').data.foreach_get('color', dt); const mw = ob.matrix_world, s3 = mw.to_scale().x; let k = 0; const m = [0, 1, 2].map((r) => [mw[r][0], mw[r][1], mw[r][2], mw[r][3]]); for (let q = 0; q < tries && k < want; q++) { const v = G.int(0, n - 1), l = [co[v * 3], co[v * 3 + 1], co[v * 3 + 2]], c = [no[v * 3], no[v * 3 + 1], no[v * 3 + 2]], p = m.map((w) => w[0] * l[0] + w[1] * l[1] + w[2] * l[2] + w[3]), nn = m.map((w) => (w[0] * c[0] + w[1] * c[1] + w[2] * c[2]) / s3); if (p[2] < bed(p[0], p[1]) - 0.2) continue; if (fn(p, nn, l, dt[v * 4], dt[v * 4 + 1])) k++; } return k; };
  // coral in the lee of nose and lips, thick at the silt line, along the folds of the hood
  sample(head, (p, n, l, a, b) => {
    const h = p[2] - bed(p[0], p[1]), face = l[1] > 0.25 && Math.abs(l[0]) < 0.56 && l[2] < 0.5;
    if (V.dot(n, V.sub(EYE, p)) < 0 || n[2] < -0.1) return false;
    const lee = face && ((Math.abs(l[0]) < 0.24 && l[2] < -0.36 && l[2] > -0.86 && b < 0.72) || h < 7), cloth = !face && b < 0.75 && fbm(l[0] * 3, l[1] * 3, l[2] * 3, 3) > 0.02;
    if (!lee && !cloth) return false;
    it.push({ p, r: [G.range(-0.3, 0.3) - n[1] * 0.5, G.range(-0.3, 0.3) + n[0] * 0.5, G() * TAU], s: G.range(0.7, 2.3), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); return true;
  }, 1500);
  sample(halo, (p, n, l, a, b) => { if (n[2] < 0.35 || fbm(l[0] * 2, 1, l[2] * 2, 3) < 0) return false; it.push({ p, r: [G.range(-0.3, 0.3), G.range(-0.3, 0.3), G() * TAU], s: G.range(1.2, 3.4), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); return true; }, 1100);
  // weed hanging from circlet, brow and shell
  sample(head, (p, n, l) => { if (n[2] > -0.15 || l[2] < 0.42 || l[1] < 0.2 || fbm(l[0] * 4, 2, 2, 2) < 0.02) return false; kt.push({ p, r: [Math.PI + G.range(-0.08, 0.08), G.range(-0.08, 0.08), G() * TAU], s: [3, 3, G.range(4, 12)], i: G.int(0, 4), t: G() * 0.7 }); return true; }, 120);
  sample(halo, (p, n, l) => { if (n[2] > -0.4 || fbm(l[0] * 2.4, 5, l[2] * 2.4, 2) < 0.05) return false; kt.push({ p, r: [Math.PI, G.range(-0.1, 0.1), G() * TAU], s: [3.5, 3.5, G.range(5, 14)], i: G.int(0, 4), t: G() * 0.7 }); return true; }, 260);
  C.view_layer.update();
  for (const w of wardens) sample(w.ob, (p, n) => { if (n[2] < 0.45) return false; it.push({ p, r: [0, 0, G() * TAU], s: G.range(0.3, 0.8), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); return true; }, 50, 4000);
  scatter('Reef growth', it, reefLib.coll); scatter('Kelp growth', kt, kelp);
}
{ // a school circling the crown
  const F = rng(3), fish = await fishLibrary('Fish', { glow: [0.3, 0.8, 0.9], power: 0.5 }), it = [], c = at([0, 0.1, 1.15]);
  for (let i = 0; i < 1100; i++) { const t = F(), a = t * TAU * 0.8 + 2.3, r = 50 + 6 * F.gauss(), tail = 1 + 1.4 * Math.pow(Math.abs(t - 0.5) * 2, 3); it.push({ p: [c[0] - 6 + Math.cos(a) * r * 1.15 + tail * F.gauss(), c[1] - 20 + Math.sin(a) * r * 0.8 + tail * 2 * F.gauss(), c[2] + 10 + 9 * Math.sin(a * 1.0 + 0.6) + 2.4 * tail * F.gauss()], r: [F.range(-0.15, 0.15), 0, a], s: F.range(0.9, 1.7), i: F.int(0, 2), t: F() }); }
  scatter('Crown of fish', it, fish);
}
{
  const J = rng(8), m = jellyMats('ice', { rim: [0.45, 0.85, 0.9], body: [0.04, 0.17, 0.24], heart: [0.5, 0.75, 0.8], power: 0.42 }), lib = library('Jellies');
  for (let i = 0; i < 3; i++) { const g = new Geo(); jellyGeo(g, { R: 1, seed: i + 1, open: [0.2, 0.8, 0.5][i], threads: 22, arms: 4, seg: 64, rings: 22, thick: 0.014 }); const o = await toObject(g, 'Jelly ' + pad(i), { mats: m, coll: lib }); o.visible_shadow = false; }
  scatter('Drifters', [[-26, 62, 27, 1.0], [-44, 96, 52, 1.5], [-20, 100, 40, 1.3], [-62, 120, 40, 1.7]].map(([x, y, z, s], i) => ({ p: [x, y, z], r: [J.range(-0.3, 0.3), J.range(-0.3, 0.3), J() * 6], s, i: i % 3, t: J() })), lib);
}

// ---- light: one lamp, one cold shaft, and what stirs under the stone
{
  const d = V.sub(lid.p, SUB), flat = Math.hypot(d[0], d[1]);
  await vessel({ at: SUB, heading: Math.atan2(-d[0], d[1]), aim: V.norm([0, flat, d[2]]), power: 30000, beamLen: 15, beamK: 0.35, angle: 58, lamp: warm });
  light('POINT', 'Lamp spill', V.add(SUB, V.mul(V.norm(d), 2.2)), { color: warm, energy: 30000, size: 1.2, vol: 0.4 });
}
light('SPOT', 'Shaft', V.add(brow.p, [-96, -30, 210]), { to: V.add(brow.p, [0, 0, 10]), color: cold, energy: 3.6e6, angle: 20, blend: 1, size: 9, vol: 1.8 });
light('SPOT', 'Crown rim', V.add(at([0, 0, 1]), [70, 95, 150]), { to: at([0, -0.6, 1.2]), color: cold, energy: 4.2e6, angle: 80, blend: 0.8, size: 14, vol: 0.4 });
light('SPOT', 'Form', V.add(at([0, 0, 0]), [-150, -70, 150]), { to: at([0, 0, 0.5]), color: [0.3, 0.7, 0.85], energy: 0.75e6, angle: 60, blend: 1, size: 16, vol: 0.1 });
light('SUN', 'Surface', [0, 0, 0], { color: cold, energy: 0.07, size: 0.3 }).rotation_euler = [-0.35, -0.42, 0];
for (const [q, e] of [[lid, 2600], [lidFar, 1500], [cheek, 1200]]) light('POINT', 'Ember', V.add(q.p, V.add(V.mul(q.n, 2.5), [0, 0, -4])), { color: gold, energy: e, size: 1.5, shadow: false, vol: 0.2 });
await shafts('sky', { center: [brow.p[0] - 84, brow.p[1] - 26, brow.p[2] + 186], spread: [34, 26], len: 200, count: 7, r: [4, 13], tilt: [0.44, 0.13], color: cold, strength: 0.05 });
await haze([20, 190, 70], [420, 420, 160], 0.0009, [0.7, 0.92, 1], 0.5);
await snow('Snow', { center: [0, 20, EYE[2] + 6], size: [44, 46, 26], count: 3600, r: [0.005, 0.028], strength: 0.4, color: [0.7, 0.9, 0.92], keepOut: EYE, keep: 2.5 });
await snow('Lit snow', { center: SUB, size: [40, 40, 34], count: 1500, r: [0.02, 0.09], strength: 1.0, color: warm, seed: 9 });

camera({ from: EYE, to: AIM, lens: LENS, clip: 1500 });
grade({ bloom: 0.35, bloomSize: 0.7, threshold: 0.8, vignette: 0.6, disperse: 0.005, sat: 1.0 });
C.scene.view_settings.exposure = 0.1;
if (save) await ba.session.save({ path: `${root}/concepts/sleeper.blend` });
const f = await ba.render.frame({ path: still });
return { asset, ms: f.render_ms, stats: f.stats, warnings: f.warnings, lid: lid.p, sub: SUB, brow: brow.p, eye: EYE };

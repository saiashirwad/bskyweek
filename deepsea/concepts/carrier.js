// THE CARRIER. A living mountain still carrying a city whose people are gone. One unit is about 4 m.
import { TAU, V, clamp, lerp, smooth, gauss, rng, fbm, ridged, noise3, Geo, toObject, material, scatter, library, pad } from './core.js';
import { water, setup, camera, light, haze, snow, shafts, grade } from './sea.js';
import { stone, arcadeMat, bay, tower, column, rock, gate, GATE } from './ruins.js';
import { reefLibrary, growthMat, kelpLibrary, fishLibrary } from './life.js';
import { vessel } from './vessel.js';
import { hideMats } from './carrier_look.js';
import { K, S, le, te, restZ, beatAt, pose, beatKeys, EYE_AT } from './carrier_ray.js';

const { root, still, width = 1600, height = 900, samples = 48, phase = 1.35, bank = 0.55 } = params;
const EYE = [-102, 124, -3], AIM = [-17, 0, 9], LENS = 24, ROLL = -0.13, PITCH = -0.03;
const gold = [1, 0.62, 0.26];
const fwd = V.norm(V.sub(AIM, EYE)), right = V.norm(V.cross(fwd, [0, 0, 1]));
const seen = (depth, r, up) => [0, 1, 2].map((i) => EYE[i] + fwd[i] * depth + right[i] * r + (i === 2 ? up : 0)); // a place given from the camera's seat

await ba.session.reset({ width, height, fps: 30 });
setup({ width, height, samples, volEnd: 420 });
const R = rng(19), T0 = Date.now();

// ---- the animal and everything it carries hang from one empty
const empty = (name, loc, rot) => { const o = D.objects.new(name, null); C.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; return o; };
const beast = empty('Carrier', [0, 0, 0], [PITCH, ROLL, 0]);
const cy = Math.cos(ROLL), sy = Math.sin(ROLL), cx = Math.cos(PITCH), sx = Math.sin(PITCH);
const toWorld = ([x, y, z]) => { const y1 = y * cx - z * sx, z1 = y * sx + z * cx; return [x * cy + z1 * sy, y1, -x * sy + z1 * cy]; };
const got = D.libraries.load(`${root}/assets/carrier_ray.blend`, { objects: ['carrier_ray', 'carrier_extras'] }).objects;
const body = got.find((o) => o.name.startsWith('carrier_ray')), extras = got.find((o) => o.name.startsWith('carrier_extras'));
for (const o of [body, extras]) { C.scene.collection.objects.link(o); o.data.materials.clear(); }
C.view_layer.update();

// height of the back, sampled once
const G0 = [-60, -62], GN = [121, 125], grid = new Float32Array(GN[0] * GN[1]);
for (let j = 0; j < GN[1]; j++) for (let i = 0; i < GN[0]; i++) { const [hit, loc] = body.ray_cast([G0[0] + i, G0[1] + j, 80], [0, 0, -1]); grid[j * GN[0] + i] = hit ? loc[2] : -8; }
const back = (x, y) => { const u = clamp(x - G0[0], 0, GN[0] - 1.001), v = clamp(y - G0[1], 0, GN[1] - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * GN[0] + i; return lerp(lerp(grid[q], grid[q + 1], a), lerp(grid[q + GN[0]], grid[q + GN[0] + 1], a), b); };

// ---- the plan of the city: terraces that follow the back
const CY = -9, RX = 32, RY = 41, E = [1, 0.81, 0.63, 0.46, 0.3], H = [3.6, 3.4, 3.8, 4, 4.4];
const wob = (t) => 1 + 0.16 * fbm(Math.cos(t) * 1.3 + 4, Math.sin(t) * 1.3, 2, 3);
const at = (t, q) => [Math.cos(t) * RX * q * wob(t), CY + Math.sin(t) * RY * q * wob(t)];
const rho = (x, y) => { const t = Math.atan2((y - CY) / RY, x / RX); return Math.hypot(x / RX, (y - CY) / RY) / wob(t); };
const lift = (q) => { let h = 0; for (let i = 0; i < E.length; i++) if (q < E[i]) h += H[i]; return h; };
const deck = (x, y) => back(x, y) + lift(rho(x, y));

// ---- which Wardens still carry a light
const wardens = [], WS = 1.0;
for (let i = 0; i < 26; i++) {
  const t = 0.1 + i / 26 * TAU + R.range(-0.05, 0.05), [x, y] = at(t, 1.05), n = Math.atan2(Math.sin(t) / RY, Math.cos(t) / RX), sc = WS * R.range(0.92, 1.12), z = back(x, y) + H[0] + 1.5;
  const rot = n - Math.PI / 2, ly = 1.86 * sc; wardens.push({ t, x, y, z, sc, rot, kind: ['a', 'd', 'a', 'c', 'a', 'b'][i % 6], lamp: [x - Math.sin(rot) * ly, y + Math.cos(rot) * ly, z + (1.72 + 5.62) * sc] });
}
const lit = [6, 9, 12, 17].map((i) => wardens[i]); lit.forEach((w) => { w.kind = 'a'; w.lit = true; });
const throat = toWorld([0, 34, -4]);

water({
  low: [0.0003, 0.0012, 0.0024], low2: [0.0006, 0.0032, 0.0056], mid: [0.0013, 0.0078, 0.0125], high: [0.003, 0.019, 0.028], top: [0.007, 0.042, 0.06],
  density: 0.0046, start: 45, ambient: 1.5, murk: [0.72, 1.22], eye: EYE,
  lamps: [
    { pos: seen(330, 20, 175), color: [0.42, 0.86, 1], k: 4.6, soft: 70 },
    ...lit.map((w) => ({ pos: toWorld(w.lamp), color: gold, k: 0.07, soft: 0.9 })),
    { pos: throat, color: [0.25, 0.85, 0.9], k: 0.06, soft: 7 },
  ],
});
light('SUN', 'Cold light', seen(300, 60, 330), { to: [0, 0, 0], color: [0.55, 0.88, 1], energy: 3.6, size: 0.06 });
light('SUN', 'Sky fill', seen(-60, -60, 200), { to: [0, 0, 0], color: [0.3, 0.7, 0.85], energy: 0.16, size: 0.6, shadow: false });

// ---- materials
const [hide, eyeMat] = hideMats({ city: [0, CY, RX, RY], power: 0.9 });
const wall = arcadeMat('City stone', { scale: 0.5, crustAmt: 0.5, lit: 0, spark: 0.25, sparkColor: [0.15, 0.7, 0.8], pale: [0.33, 0.36, 0.34] });
const wardenStone = stone('Warden stone', { carved: true, scale: 1.25, crustAmt: 0.42, spark: 0.3, pale: [0.36, 0.39, 0.37] });
const crustMat = stone('Crust', { scale: 1.6, crustAmt: 0.75, spark: 0.5, pale: [0.2, 0.2, 0.17], silt: [0.2, 0.21, 0.18] });
const lampMat = material('Warden lamp', (N) => N.out(N.fog(N.emit(N.mixc(N.facing(0.4), [1, 0.84, 0.58], gold), 22))));
body.data.materials.append(hide); extras.data.materials.append(hide); extras.data.materials.append(eyeMat);
const farBody = [1, 2].map(() => body.data.copy());
beatKeys(body, phase, bank); body.parent = beast; extras.parent = beast;

// ---- terraces
const cityParts = [];
{
  const g = new Geo(), rad = [1.13, 1.06];
  for (const e of E) rad.push(e + 1e-4, e - 1e-4, e - 0.06, e - 0.12); rad.push(0.15, 0.001);
  g.surf(300, rad.length - 1, (u, v, i, j) => { const t = u * TAU, [x, y] = at(t, rad[j]), k = lift(rad[j] - (j < 2 ? 0 : 0)); return [x, y, back(x, y) + k - (j === 0 ? 5 : j === 1 ? 1 : 0) + 0.35 * fbm(x * 0.3, y * 0.3, 2, 3), t * RX * rad[j], k, 0.3, 0]; });
  E.forEach((e, r) => {
    let L = 0; const P = []; for (let i = 0; i <= 720; i++) { const p = at(i / 720 * TAU, e); if (i) L += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); P.push([...p, L]); }
    const n = Math.round(L / (H[r] * 0.62)), w = L / n; let q = 0;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * w; while (P[q + 1][2] < s) q++;
      const [x, y] = P[q], d = V.norm([P[q + 1][0] - x, P[q + 1][1] - y, 0]), a = Math.atan2(-d[0], d[1]);
      const z = back(x, y) + lift(e + 0.01), ruin = fbm(x * 0.09, y * 0.09, r * 3, 3);
      if (ruin > 0.27) { for (let k = 0; k < 3; k++) g.box(x + R.range(-2, 2), y + R.range(-2, 2), z + R.range(0, 1.4), R.range(0.6, 2), R.range(0.6, 2), R.range(0.6, 1.8), { id: 0.3 }); continue; }
      g.push(Geo.trs([x + d[1] * 0.25, y - d[0] * 0.25, z], [0, 0, a - Math.PI / 2]));
      bay(g, w * 1.02, H[r] * (1.02 + 0.06 * noise3(i * 0.3, r, 1)), 1.0, { id: r * 200 + i, seg: 7, fat: 0.68 }); g.box(0, -0.6, -1.4, w * 1.02, 2.4, 2.9, { id: 0.3 });
      for (let k = 0; k < 3; k++) if (R() < 0.8) g.box((k - 1) * w / 3, 0.2, H[r] + 0.75, 0.22, 0.22, 1.1, { id: 0.3 }); if (R() < 0.8) g.box(0, 0.2, H[r] + 1.35, w, 0.4, 0.22, { id: 0.3 });
      g.pop();
    }
  });
  for (const w of wardens) { // bastions
    const s = w.sc, h = 9; g.push(Geo.trs([w.x, w.y, w.z - h], [0, 0, w.rot]));
    g.lathe([[s * 3.9, 0], [s * 3.6, h * 0.4], [s * 3.4, h * 0.72], [s * 3.8, h * 0.8], [s * 3.8, h * 0.86], [s * 3.5, h * 0.88], [s * 3.5, h], [0.01, h]], 28, { id: 0.3 }); g.pop();
  }
  cityParts.push(await toObject(g, 'Terraces', { mats: [wall], sharp: 40 }));
}
// ---- the crown: what is left of a Shell Gate
const GS = 0.15, gx = 2, gy = CY - 7, gz = deck(gx, gy) + 7, GROT = Math.PI + 0.5;
{
  const g = new Geo(); gate(g, R, { ruin: 0.25 });
  const fv = [], fs = [], fm = []; let q = 0;
  for (let i = 0; i < g.fs.length; i++) {
    const n = g.fs[i]; let x = 0, z = 0; for (let k = 0; k < n; k++) { x += g.p[g.fv[q + k] * 3] / n; z += g.p[g.fv[q + k] * 3 + 2] / n; }
    const ph = Math.atan2(x, z), r = Math.hypot(x, z) / GATE.fan, bite = fbm(ph * 2.2 + 3, r * 2.2, 5, 5), lim = lerp(1.1, 0.42, smooth(0.35, 1.0, ph) * smooth(2.4, 1.3, ph)) - 0.16 * smooth(-0.9, -1.5, ph);
    if (r + bite * 0.42 < lim) { for (let k = 0; k < n; k++) fv.push(g.fv[q + k]); fs.push(n); fm.push(0); }
    q += n;
  }
  g.fv = fv; g.fs = fs; g.fm = fm; g.p = g.p.map((v) => v * GS);
  const o = await toObject(g, 'Shell Gate', { mats: [wall] }); o.location = [gx, gy, gz]; o.rotation_euler = [0.03, 0.05, GROT]; cityParts.push(o);
}
// ---- towers and columns
const tl = library('Towers'), towers = [];
{
  const TR = rng(5), specs = [{ r: 4.4, tiers: 10, tierH: 3.5, bays: 18, ruin: 0.25 }, { r: 6.2, tiers: 8, tierH: 3.8, bays: 24, ruin: 0.34 }, { r: 3.0, tiers: 13, tierH: 3.1, bays: 14, ruin: 0.2 }, { r: 7.6, tiers: 6, tierH: 4.2, bays: 28, ruin: 0.6, crown: 'none' }, { r: 3.8, tiers: 5, tierH: 3.2, bays: 16, ruin: 0.2 }, { r: 3.4, tiers: 11, tierH: 3.3, bays: 14, ruin: 0.6, crown: 'none' }];
  for (let i = 0; i < specs.length; i++) { const g = new Geo(); tower(g, TR, specs[i]); await toObject(g, 'Tower ' + pad(i), { mats: [wall], coll: tl, sharp: 40 }); }
  const base = [4.4, 6.2, 3.0, 7.6, 3.8, 3.4], face = GROT - Math.PI / 2; let guard = 0;
  while (towers.length < 150 && guard++ < 9000) {
    const t = TR() * TAU, q = Math.sqrt(TR.range(0.02, 0.93)), [x, y] = at(t, q), near = E.some((e) => Math.abs(e - q) < 0.035); if (near) continue;
    const c = 1 - q, i = c > 0.35 ? TR.int(0, 5) : TR.pick([0, 2, 4, 4, 5, 2]), s = lerp(0.34, 0.8, smooth(0.05, 0.75, c)) * TR.range(0.72, 1.25), r = base[i] * s;
    if (towers.some((o) => Math.hypot(o.p[0] - x, o.p[1] - y) < (o.r0 + r) * 0.95)) continue;
    const dx = x - gx, dy = y - gy, inFront = -(dx * Math.sin(-0.32) * -1) + dy * Math.cos(0.32); if (Math.hypot(dx, dy) < 34 && Math.abs(dx) < 9 && dy > -3) { if (s * [38, 32, 42, 26, 17, 36][i] > 13) continue; }
    if (Math.abs(dy) < 5 && Math.abs(dx) < 13) continue;
    const lean = TR() < 0.16 ? 0.2 : 0.04; towers.push({ p: [x, y, deck(x, y) - 1], r: [TR.range(-lean, lean), TR.range(-lean, lean), TR() * TAU], s, i, t: TR(), r0: r });
  }
  const o = scatter('City', towers, tl, { parent: beast });
  const cl = library('Columns'); for (let i = 0; i < 5; i++) { const g = new Geo(); column(g, TR, 24, 1.5, i > 1); await toObject(g, 'Column ' + pad(i), { mats: [wall], coll: cl, sharp: 40 }); }
  const ct = []; for (let k = 0; k < 150; k++) { const t = k / 150 * TAU, q = k % 3 ? 0.9 : 0.71, [x, y] = at(t, q); if (TR() < 0.3) continue; ct.push({ p: [x, y, deck(x, y) - 0.2], r: [TR.range(-0.05, 0.05), TR.range(-0.05, 0.05), TR() * 6], s: 0.27, i: TR() < 0.45 ? TR.int(0, 1) : TR.int(2, 4), t: TR() }); }
  scatter('Colonnade', ct, cl, { parent: beast });
}
// ---- Wardens
const src = {}; for (const k of ['a', 'b', 'c', 'd']) { const o = D.libraries.load(`${root}/assets/warden_${k}.blend`, { objects: ['warden_' + k] }).objects[0]; o.data.materials.clear(); o.data.materials.append(wardenStone); src[k] = o.data; }
{
  const og = new Geo(); og.sphere(0, 0, 0, 0.5, 28, 18); const oo = await toObject(og, 'Orb', { mats: [lampMat] }), om = oo.data; D.objects.remove(oo);
  wardens.forEach((w, i) => {
    const o = D.objects.new('Warden ' + pad(i), src[w.kind]); C.scene.collection.objects.link(o); o.location = [w.x, w.y, w.z + 1.72 * w.sc]; o.rotation_euler = [R.range(-0.04, 0.04), R.range(-0.04, 0.04), w.rot]; o.scale = [w.sc, w.sc, w.sc]; w.ob = o; cityParts.push(o);
    if (!w.lit) return;
    const l = D.objects.new('Orb ' + pad(i), om); C.scene.collection.objects.link(l); l.location = w.lamp; l.scale = [w.sc, w.sc, w.sc]; l.visible_shadow = false; l.parent = beast;
    light('POINT', 'Lamp ' + pad(i), w.lamp, { color: gold, energy: 5000, size: 0.6, vol: 0.3 }).parent = beast;
  });
}
for (const o of cityParts) o.parent = beast;

// ---- overgrowth
const palette = [[0.5, 0.13, 0.15], [0.6, 0.3, 0.12], [0.08, 0.4, 0.37], [0.36, 0.16, 0.4], [0.55, 0.42, 0.24], [0.1, 0.3, 0.45]];
const reefLib = await reefLibrary('Reef', [growthMat('Growth', palette, { tip: 0.25, rim: 0.12, base: 0.3 })]);
const kelp = await kelpLibrary('Kelp', { lo: [0.006, 0.026, 0.02], hi: [0.035, 0.16, 0.11], glow: 0.12, lean: 0.95 });
{
  const G = rng(12), it = [], kt = [], rt = [], wt = [], bt = [];
  const rl = library('Crusts'); for (let i = 0; i < 5; i++) { const g = new Geo(); rock(g, G, 1, 14); await toObject(g, 'Crust ' + pad(i), { mats: [crustMat], coll: rl }); }
  const cr = library('Barnacles'); for (let i = 0; i < 3; i++) { const g = new Geo(); for (let k = 0; k < 16; k++) { const a = G() * TAU, q = Math.sqrt(G()) * 0.9, r = G.range(0.1, 0.27), h = r * G.range(0.8, 1.5); g.push(Geo.trs([Math.cos(a) * q, Math.sin(a) * q, -0.05], [G.range(-0.2, 0.2), G.range(-0.2, 0.2), 0])); g.lathe([[r, 0], [r * 0.72, h * 0.6], [r * 0.5, h], [r * 0.34, h * 0.95], [r * 0.2, h * 0.4], [0.001, h * 0.35]], 10, { id: 0.3 }); g.pop(); } await toObject(g, 'Barnacle ' + pad(i), { mats: [crustMat], coll: cr }); }
  // terraces
  for (let i = 0; i < 2600; i++) { const t = G() * TAU, q = Math.sqrt(G()), [x, y] = at(t, q); if (fbm(x * 0.1, y * 0.1, 5, 3) < -0.03) continue; it.push({ p: [x, y, deck(x, y) - 0.05], r: [G.range(-0.25, 0.25), G.range(-0.25, 0.25), G() * TAU], s: G.range(0.6, 2.2), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); }
  // the seam where masonry meets skin
  for (let i = 0; i < 900; i++) { const t = G() * TAU, q = 1.0 + Math.abs(G.gauss()) * 0.09, [x, y] = at(t, q); rt.push({ p: [x, y, back(x, y) - 0.6], r: [G() * 6, G() * 6, G() * 6], s: 0.5 + Math.pow(G(), 3) * 3.4 * smooth(1.35, 1.0, q), i: G.int(0, 4), t: G() }); }
  for (let i = 0; i < 2600; i++) { const t = G() * TAU, q = 0.99 + Math.abs(G.gauss()) * 0.16, [x, y] = at(t, q); it.push({ p: [x, y, back(x, y) - 0.05], r: [G.range(-0.4, 0.4), G.range(-0.4, 0.4), G() * TAU], s: G.range(0.6, 2.8) * smooth(1.7, 1.0, q), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); }
  // kelp forest leaning in the slipstream
  for (let i = 0; i < 1500; i++) { const t = G() * TAU, q = Math.sqrt(G()) * 1.18, [x, y] = at(t, q); if (fbm(x * 0.06, y * 0.06, 40, 3) < 0.0) continue; kt.push({ p: [x, y, deck(x, y) - 0.2], r: [G.range(0, 0.35), G.range(-0.12, 0.12), G.range(-0.35, 0.35)], s: [5, 6, G.range(5, 13)], i: G.int(0, 4), t: G() * 0.74 }); }
  // long weed streaming off the rear of the city
  for (let i = 0; i < 520; i++) { const t = -Math.PI / 2 + G.range(-1.7, 1.7), q = G.range(0.8, 1.12), [x, y] = at(t, q); kt.push({ p: [x, y, deck(x, y) + G.range(-3, 3)], r: [Math.PI / 2 - G.range(-0.05, 0.45), 0, G.range(-0.2, 0.2)], s: [8, 8, G.range(12, 38)], i: G.int(0, 4), t: G() * 0.74 }); }
  // tatters along the trailing edge, barnacles along brow and leading edge (rest pose; they get the wingbeat keys)
  for (let i = 0; i < 900; i++) { const s = (G() < 0.5 ? -1 : 1) * Math.pow(G.range(0.12, 1), 0.9), a = Math.abs(s), y = lerp(te(a), le(a), G.range(0.015, 0.07)); if (fbm(s * 9, 3, 3, 3) < -0.08) continue; wt.push({ p: [s * S * K, y * K, restZ(a) * K], r: [Math.PI / 2 - G.range(-0.12, 0.2), 0, G.range(-0.25, 0.25) - s * 0.3], s: [5, 5, G.range(8, 34) * (1.1 - 0.5 * a)], i: G.int(0, 4), t: G() * 0.74 }); }
  const n = body.data.vertices.length, co = new Float32Array(n * 3), no = new Float32Array(n * 3); body.data.vertices.foreach_get('co', co); body.data.vertices.foreach_get('normal', no);
  for (let i = 0; i < 90000 && bt.length < 2600; i++) {
    const v = G.int(0, n - 1), x = co[v * 3], y = co[v * 3 + 1], z = co[v * 3 + 2], a = Math.abs(x) / 140, c = (le(a) * K - y) / 60, head = y > 28 && a < 0.27;
    const f = fbm(x * 0.05, y * 0.05, z * 0.05 + 7, 3) + (head ? 0.12 : 0.1 - c * 0.5) - (Math.abs(y - 54) < 14 && z < 1 && a < 0.16 ? 0.6 : 0); if (f < 0.2) continue;
    const d = [no[v * 3], no[v * 3 + 1], no[v * 3 + 2]], pit = Math.acos(clamp(d[2], -1, 1)), yaw = Math.atan2(d[0], -d[1]);
    bt.push({ p: [x, y, z], r: [pit, 0, yaw], s: G.range(0.25, 0.7) * (0.6 + f * 2), i: G.int(0, 2), t: G() });
  }
  // growth on Wardens and the crown
  for (const w of wardens) {
    const me = w.ob.data, n = me.vertices.length, co = new Float32Array(n * 3), no = new Float32Array(n * 3); me.vertices.foreach_get('co', co); me.vertices.foreach_get('normal', no);
    const c = Math.cos(w.rot), s = Math.sin(w.rot); let k = 0, k2 = 0;
    for (let g = 0; g < 9000 && (k < 60 || k2 < 26); g++) {
      const v = G.int(0, n - 1), z = co[v * 3 + 2], u = no[v * 3 + 2], lx = co[v * 3] * w.sc, ly = co[v * 3 + 1] * w.sc, p = [w.x + c * lx - s * ly, w.y + s * lx + c * ly, w.z + (1.72 + z) * w.sc]; if (V.len(V.sub(p, w.lamp)) < 1.5) continue;
      if (u > 0.45 && k < 60) { it.push({ p, r: [G.range(-0.3, 0.3), G.range(-0.3, 0.3), G() * 6], s: G.range(0.25, 0.8), i: G.int(0, reefLib.n - 1), t: G() * 0.99 }); k++; }
      else if (z > 3 && ly < 0.6 && k2 < 26) { kt.push({ p, r: [Math.PI / 2 + G.range(-0.2, 0.7), 0, G.range(-0.3, 0.3)], s: [2.4, 2.4, G.range(3, 11)], i: G.int(0, 4), t: G() * 0.74 }); k2++; }
    }
  }
  for (let i = 0; i < 260; i++) { const ph = G.range(-1.6, 0.5), r = GATE.fan * GS * G.range(0.35, 0.93), lx = Math.sin(ph) * r, c = Math.cos(GROT), s = Math.sin(GROT); kt.push({ p: [gx + c * lx, gy + s * lx, gz + Math.cos(ph) * r], r: [Math.PI / 2 + G.range(-0.1, 0.8), 0, G.range(-0.3, 0.3)], s: [3.5, 3.5, G.range(5, 20)], i: G.int(0, 4), t: G() * 0.74 }); }
  for (const o of towers) for (let k = 0; k < 5; k++) { const a = G() * TAU, h = G.range(0.2, 0.8) * o.s * [38, 32, 42, 26, 17, 36][o.i], r = o.r0 * 0.8; kt.push({ p: [o.p[0] + Math.cos(a) * r, o.p[1] + Math.sin(a) * r, o.p[2] + h], r: [Math.PI / 2 + G.range(-0.1, 0.8), 0, G.range(-0.3, 0.3)], s: [3, 3, G.range(4, 13)], i: G.int(0, 4), t: G() * 0.74 }); }
  scatter('City reef', it, reefLib.coll, { parent: beast }); scatter('City weed', kt, kelp, { parent: beast }); scatter('Seam', rt, rl, { parent: beast });
  beatKeys(scatter('Wing tatters', wt, kelp, { parent: beast }), phase, bank); beatKeys(scatter('Barnacle fields', bt, cr, { parent: beast }), phase, bank);
}

// ---- the others, still following
const herd = [[330, -165, 62, 0.95, 2.2], [560, 120, 120, 1.0, 4.4]];
for (const [k, [d, r, up, s, ph]] of herd.entries()) {
  const o = empty('Carrier far ' + k, seen(d, r, up), [PITCH, k ? -0.06 : 0.05, k ? -0.1 : 0.16]); o.scale = [s, s, s];
  const b = D.objects.new('Far body ' + k, farBody[k]); C.scene.collection.objects.link(b); beatKeys(b, ph); b.parent = o;
  const x = D.objects.new('Far tail ' + k, extras.data); C.scene.collection.objects.link(x); x.parent = o;
  for (const p of cityParts) { const c = p.copy(); C.scene.collection.objects.link(c); c.parent = o; }
  scatter('Far city ' + k, towers.filter((_, i) => i % 2 === k), tl, { parent: o });
}
// ---- fish keep to its lee
{
  const F = rng(3), fish = await fishLibrary('Fish', { glow: [0.3, 0.9, 1], power: 0.15 }), it = [];
  const school = (n, path, w) => { for (let i = 0; i < n; i++) { const t = F(), p = path(t), q = path(t + 0.01), d = V.sub(q, p), k = w * (0.4 + Math.sin(Math.PI * t)); it.push({ p: [p[0] + F.gauss() * k, p[1] + F.gauss() * k, p[2] + F.gauss() * k * 0.45], r: [0, 0, Math.atan2(-d[0], d[1]) + F.range(-0.2, 0.2)], s: F.range(0.5, 1.0), i: F.int(0, 2), t: F() }); } };
  school(900, (t) => { const x = lerp(-52, -135, t), a = -x / 140, p = pose(x, le(a) * K + 9 + 6 * Math.sin(t * 5), restZ(a) * K); return toWorld([p[0], p[1], p[2] + beatAt(x, phase, bank) + 7 + 4 * Math.sin(t * 6)]); }, 2.4);
  school(260, (t) => toWorld([lerp(40, 8, t), 74 - 6 * t, lerp(22, 14, t)]), 1.8);
  scatter('Fish', it, fish);
}
// ---- us
const SUB = toWorld([-15, 84, -5]), look = V.norm(V.sub(toWorld([-3, 58, -9]), SUB));
await vessel({ at: SUB, heading: Math.atan2(-look[0], look[1]), scale: 0.9, power: 60000, beamLen: 30, beamK: 0.4, aim: [0, 1, look[2]], angle: 34 });
light('POINT', 'Throat', throat, { color: [0.3, 0.85, 0.9], energy: 26000, size: 5, vol: 0.1, shadow: false });

// ---- water you can see
await shafts('sky', { center: seen(230, 25, 210), spread: [230, 170], len: 260, count: 20, r: [4, 16], tilt: [-0.16, 0.22], color: [0.4, 0.82, 0.95], strength: 0.05 });
await snow('Snow', { center: seen(34, 0, 0), size: [70, 60, 44], count: 5200, r: [0.006, 0.03], strength: 0.4, color: [0.75, 0.92, 0.95], keepOut: EYE, keep: 4 });
camera({ from: EYE, to: AIM, lens: LENS, focus: 110, fstop: 0.5, clip: 2500 });
grade({ bloom: 0.4, bloomSize: 0.7, threshold: 0.7, vignette: 0.6, disperse: 0.006, sat: 1.05 });
C.scene.view_settings.exposure = params.exposure ?? 0.3;
const built = Date.now() - T0;
await ba.session.save({ path: `${root}/concepts/carrier.blend` });
const f = await ba.render.frame({ path: still });
return { ms: f.render_ms, built, stats: f.stats, warnings: f.warnings, towers: towers.length };

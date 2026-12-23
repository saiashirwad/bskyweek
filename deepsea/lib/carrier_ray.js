// The Carrier's body: a distance field for the anatomy, bent into its wingbeat by two shape keys.
// Local units have a 14 unit half span, nose toward +Y; meshes come out multiplied by K.
import bpy from 'bpy';
import { TAU, V, clamp, lerp, smooth, gauss, fbm, ridged, noise3, Geo, toObject, material } from './core.js';
import { smin, smax, len2, ell, cap, carve } from './sculpt.js';
const D = bpy.data, C = bpy.context;

export const K = 10, S = 14;
export const le = (a) => 3.7 + 0.75 * gauss(a - 0.3, 0.16) - 8.7 * Math.pow(a, 2.15);
export const te = (a) => -4.5 + 2.5 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(a / 1.02), 0.8)), 1.1) - 0.35 * a;
const naca = (c) => 5 * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4);
export const chord = (x, y) => { const a = Math.min(Math.abs(x) / S, 1), l = le(a), t = te(a); return (l - y) / Math.max(l - t, 0.3); };

// ---------------------------------------------------------------- wingbeat: z = REST + BEAT * sin(phase - LAG * a)
const LAG = 1.5, reach = (a) => Math.max(0, a - 0.17) / 0.83;
export const restZ = (a) => 1.5 * Math.pow(smooth(0.1, 0.5, a), 1) * a - 3.4 * Math.pow(a, 2.6);
const amp = (a) => 4.6 * Math.pow(reach(a), 1.6);
export const beatZ = (x, phase) => { const a = Math.min(Math.abs(x) / S, 1.05); return restZ(a) + amp(a) * Math.sin(phase - LAG * a); };
// a living stroke is never symmetrical: washout twists the outer wing, sweep reaches forward, bank lifts +X and drops -X
const TWIST = 0.42, SWEEP = 3.2;
export const pose = (x, y, z) => { const a = Math.min(Math.abs(x) / (S * K), 1.05), t = smooth(0.25, 1, a); return [x, y + K * SWEEP * Math.pow(reach(a), 1.8), z - TWIST * t * (y + 12)]; };
export const beatAt = (x, phase, bank = 0) => { const a = Math.min(Math.abs(x) / (S * K), 1.05); return K * amp(a) * (Math.sin(phase - LAG * a) + bank * Math.sign(x)); };
// gives any mesh (skin or scatter points, in K units, rest pose included) the same two keys
export function beatKeys(ob, phase, bank = 0) {
  const me = ob.data, n = me.vertices.length, co = new Float32Array(n * 3), q = new Float32Array(n * 3); me.vertices.foreach_get('co', co);
  for (let i = 0; i < n; i++) co.set(pose(co[i * 3], co[i * 3 + 1], co[i * 3 + 2]), i * 3);
  me.vertices.foreach_set('co', co);
  ob.shape_key_add({ name: 'Basis' });
  for (const [nm, f, val] of [['beat_sin', (a) => amp(a) * Math.cos(LAG * a), Math.sin(phase)], ['beat_cos', (a) => -amp(a) * Math.sin(LAG * a), Math.cos(phase)], ['bank', null, bank]]) {
    const k = ob.shape_key_add({ name: nm, from_mix: false }); k.slider_min = -1; k.slider_max = 1;
    q.set(co); for (let i = 0; i < n; i++) { const a = Math.min(Math.abs(co[i * 3]) / (S * K), 1.05); q[i * 3 + 2] += K * (f ? f(a) : amp(a) * Math.sign(co[i * 3])); }
    k.data.foreach_set('co', q); k.value = val;
  }
  return ob;
}

// ---------------------------------------------------------------- anatomy
const LOBE = [[1.95, 4.35, -0.1, 0.62], [2.3, 5.35, -0.2, 0.52], [2.38, 6.25, -0.5, 0.45], [2.18, 7.0, -0.98, 0.37], [1.78, 7.4, -1.52, 0.28], [1.4, 7.32, -1.98, 0.19], [1.22, 6.98, -2.2, 0.12]];
const lobePts = (() => { // smooth the control points once
  const o = [], n = LOBE.length;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) {
    const t = j / 4, p = [LOBE[Math.max(i - 1, 0)], LOBE[i], LOBE[i + 1], LOBE[Math.min(i + 2, n - 1)]];
    o.push([0, 1, 2, 3].map((k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t ** 3)));
  }
  o.push(LOBE[n - 1]); return o;
})();
export const EYE_AT = [2.5, 4.42, 0.16], EYE_R = 0.17;
export const mouth = (x, y, z) => {
  const back = smooth(5.2, 3.6, y), rib = 0.075 * back * Math.pow(Math.abs(Math.sin(y * 5.2 + 0.25 * x * x)), 0.7);
  return ell(x, y - 5.5, z + 0.42 - 0.05 * x * x, 1.92, 3.4, 0.66) + rib;
};
export function anatomy(x, y, z) {
  const a = Math.abs(x), s = a / S, t = Math.min(s, 1);
  const l = le(t), e = te(t) + 0.28 * fbm(x * 0.9, 3, 1, 4) * smooth(0.15, 0.4, s), c = (l - y) / Math.max(l - e, 0.3);
  const thick = 1.05 * gauss(s, 0.27) + 0.62 * Math.pow(1 - t, 1.1);
  const out = Math.max(y - l, e - y, (s - 1) * S, 0), T = out > 0 ? 0.075 - out : 0.075 + thick * naca(clamp(c, 0, 1));
  // muscle and fin rays fan out from the shoulder
  const an = Math.atan2(y - 1.2, a + 2.5), rays = 0.075 * Math.sin(an * 34 + 1.6 * noise3(a * 0.4, y * 0.4, 2)) * smooth(0.2, 0.4, s) * smooth(-0.05, 0.25, c) * smooth(1.05, 0.7, s) * (0.4 + 0.8 * clamp(c));
  let d = (Math.abs(z) - T - rays * (z > 0 ? 1 : 0.5)) * 0.72;
  d = smin(d, ell(x, y + 0.2, z - 0.05, 3.5, 5.7, 1.62), 1.3);                       // the back that carries
  let h = ell(x, y - 3.7, z - 0.06, 2.75, 2.35, 1.06);                               // head
  h = smin(h, ell(x, y - 3.9, z + 0.95, 2.2, 2.1, 0.62), 0.55);                      // jaw
  h = smin(h, cap(a, y, z, 0, 5.95, 0.24, 1.75, 5.35, 0.16, 0.2, 0.26), 0.45);       // upper lip, a long straight brow
  h = smin(h, cap(a, y, z, 0, 5.9, -1.12, 1.8, 5.2, -0.86, 0.17, 0.2), 0.35);        // lower lip
  d = smin(d, h, 0.7);
  if (y > 2.4) {
    let q = 9;
    for (let i = 0; i < lobePts.length - 1; i++) { const p = lobePts[i], r = lobePts[i + 1], w = p[3] * 0.46, v = r[3] * 0.46; q = Math.min(q, smin(cap(a, y, z, p[0], p[1], p[2] + w * 1.5, r[0], r[1], r[2] + v * 1.5, w, v), cap(a, y, z, p[0], p[1], p[2] - w * 1.4, r[0], r[1], r[2] - v * 1.4, w * 0.85, v * 0.85), 0.3), cap(a, y, z, p[0], p[1], p[2], r[0], r[1], r[2], w * 0.9, v * 0.9)); }
    d = smin(d, q, 0.4);
  }
  if (y > 1.4) d = smax(d, -mouth(x, y, z), 0.16);
  // brow and socket
  const [ex, ey, ez] = EYE_AT;
  d = smin(d, ell(a - ex + 0.1, y - ey, z - ez, 0.34, 0.46, 0.34), 0.3);
  d = smax(d, -ell(a - ex - 0.2, y - ey - 0.02, z - ez, 0.2, 0.2, 0.13), 0.1);
  // gill slits and throat pleats below
  if (z < 0) {
    for (let i = 0; i < 5; i++) d = smax(d, -cap(a, y, z * 0.25, 1.0 + i * 0.05, 2.0 - i * 0.62, -0.38, 2.5 - i * 0.12, 2.35 - i * 0.7, -0.27, 0.05), 0.1);
    d += 0.05 * Math.abs(Math.sin(x * 9)) * smooth(2.2, 1.4, a) * smooth(1.8, 3.2, y) * smooth(5.7, 5.2, y) * smooth(-0.5, -1.0, z);
  }
  return d;
}
const skin = (x, y, z) => {
  const d = anatomy(x, y, z); if (Math.abs(d) > 0.3) return d;
  const sc = 1 - smooth(0.965, 1, 1 - Math.abs(noise3(x * 0.5 + 9, y * 1.1, z * 0.5) + 0.4 * noise3(x * 1.7, y * 2.3, z)));
  return d + 0.055 * fbm(x * 0.8, y * 0.8, z * 0.8, 5) + 0.03 * fbm(x * 3.1, y * 2.2, z * 3.1, 3) - 0.025 * sc;
};
skin.base = anatomy;

// dat: signed span, chord, side (1 top), mouth depth. cav: fine cavity, broad cavity
export async function buildRay(name, h, mats) {
  const ob = await carve(name, skin, [-14.4, -6.6, -3.1], [14.4, 8.0, 2.4], h, { mats: mats.slice(0, 1), slack: 2.2, relax: 2 });
  const me = ob.data, n = me.vertices.length, co = new Float32Array(n * 3), no = new Float32Array(n * 3), dat = new Float32Array(n * 4);
  me.vertices.foreach_get('co', co); me.vertices.foreach_get('normal', no);
  const at = me.attributes.get('dat'); at.data.foreach_get('color', dat);
  me.attributes.new({ name: 'cav', type: 'FLOAT_COLOR', domain: 'POINT' }).data.foreach_set('color', dat);
  for (let i = 0; i < n; i++) {
    const x = co[i * 3], y = co[i * 3 + 1], z = co[i * 3 + 2], m = mouth(x, y, z);
    dat[i * 4] = x / S; dat[i * 4 + 1] = clamp(chord(x, y)); dat[i * 4 + 2] = smooth(-0.35, 0.35, no[i * 3 + 2]);
    dat[i * 4 + 3] = m < 0.12 ? smooth(5.9, 2.6, y) * smooth(0.12, 0.03, m) : 0;
    co[i * 3] = x * K; co[i * 3 + 1] = y * K; co[i * 3 + 2] = (z + restZ(Math.min(Math.abs(x) / S, 1.05))) * K;
  }
  at.data.foreach_set('color', dat); me.attributes.get('dat').data.foreach_set('color', dat);
  me.vertices.foreach_set('co', co); me.update();
  return ob;
}
export async function rayExtras(name, mats) { // tail and eyes
  const g = new Geo(), tl = [];
  for (let i = 0; i <= 70; i++) { const t = i / 70; tl.push([K * 1.2 * Math.sin(t * 3.4) * t, K * (-4.6 - t * 21), K * (0.1 + 1.1 * Math.sin(t * 4.2) * t)]); }
  g.tube(tl, (t) => K * (0.55 * Math.pow(1 - t, 1.7) + 0.03), 16); for (let i = 0; i < g.n; i++) { g.dat[i * 4] = 0; g.dat[i * 4 + 1] = 0.9; g.dat[i * 4 + 2] = 1; g.dat[i * 4 + 3] = 0; }
  g.mat = 1; const [x, y, z] = EYE_AT; for (const k of [-1, 1]) g.sphere(K * k * (x + 0.03), K * y, K * z, K * EYE_R, 28, 18);
  return toObject(g, name, { mats });
}

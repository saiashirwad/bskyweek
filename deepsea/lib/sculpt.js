// Stone carving with distance fields: describe a solid, polygonise it, erode it.
import bpy from 'bpy';
import { clamp, lerp, smooth, fbm, ridged, noise3, worley, V } from './core.js';
const D = bpy.data, C = bpy.context;

export const smin = (a, b, k) => { const h = k - Math.abs(a - b); return h <= 0 ? Math.min(a, b) : Math.min(a, b) - h * h * 0.25 / k; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const len2 = (a, b) => Math.sqrt(a * a + b * b);
export const len3 = (a, b, c) => Math.sqrt(a * a + b * b + c * c);
export const ell = (x, y, z, rx, ry, rz) => {
  const a = x / rx, b = y / ry, c = z / rz, k0 = Math.sqrt(a * a + b * b + c * c);
  if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  const d = a / rx, e = b / ry, f = c / rz;
  return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f);
};
export const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2 = r1) => {
  const px = x - ax, py = y - ay, pz = z - az, qx = bx - ax, qy = by - ay, qz = bz - az;
  const h = clamp((px * qx + py * qy + pz * qz) / (qx * qx + qy * qy + qz * qz));
  return len3(px - qx * h, py - qy * h, pz - qz * h) - (r1 + (r2 - r1) * h);
};
export const box = (x, y, z, bx, by, bz, r = 0) => {
  const a = Math.abs(x) - bx + r, b = Math.abs(y) - by + r, c = Math.abs(z) - bz + r;
  return len3(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - r;
};
// piecewise smooth profile through [[t, value], ...]
export const prof = (t, k) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const u = (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return lerp(k[i - 1][1], k[i][1], u * u * (3 - 2 * u)); }
  return k[k.length - 1][1];
};

// naive surface nets with block culling. f(x, y, z) < 0 inside.
export function polygonize(f, lo, hi, h, slack = 1.7) {
  const n = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / h) + 1), [nx, ny, nz] = n, sx = nx, sxy = nx * ny;
  const v = new Float32Array(nx * ny * nz), B = 8, reach = B * h * 0.87 * slack;
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
    const k1 = Math.min(k0 + B, nz), j1 = Math.min(j0 + B, ny), i1 = Math.min(i0 + B, nx);
    const c = f(lo[0] + (i0 + B / 2) * h, lo[1] + (j0 + B / 2) * h, lo[2] + (k0 + B / 2) * h), far = Math.abs(c) > reach;
    for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) { let q = k * sxy + j * sx + i0; for (let i = i0; i < i1; i++, q++) v[q] = far ? c : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), p = [], fv = [];
  const cx = [0, 1, 0, 1, 0, 1, 0, 1], cy = [0, 0, 1, 1, 0, 0, 1, 1], cz = [0, 0, 0, 0, 1, 1, 1, 1];
  const off = cx.map((_, i) => cx[i] + cy[i] * sx + cz[i] * sxy), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = k * sxy + j * sx + i; let m = 0;
    for (let c = 0; c < 8; c++) if (v[q + off[c]] < 0) m |= 1 << c;
    if (m === 0 || m === 255) continue;
    let X = 0, Y = 0, Z = 0, s = 0;
    for (const [a, b] of E) {
      if (((m >> a) & 1) === ((m >> b) & 1)) continue;
      const va = v[q + off[a]], vb = v[q + off[b]], t = va / (va - vb);
      X += cx[a] + (cx[b] - cx[a]) * t; Y += cy[a] + (cy[b] - cy[a]) * t; Z += cz[a] + (cz[b] - cz[a]) * t; s++;
    }
    id[q] = p.length / 3; p.push(lo[0] + (i + X / s) * h, lo[1] + (j + Y / s) * h, lo[2] + (k + Z / s) * h);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const q = k * sxy + j * sx + i, a = v[q] < 0;
    if (a !== v[q + 1] < 0) { const A = id[q - sx - sxy], b = id[q - sxy], c = id[q], d = id[q - sx]; a ? fv.push(A, b, c, d) : fv.push(A, d, c, b); }
    if (a !== v[q + sx] < 0) { const A = id[q - 1 - sxy], b = id[q - 1], c = id[q], d = id[q - sxy]; a ? fv.push(A, b, c, d) : fv.push(A, d, c, b); }
    if (a !== v[q + sxy] < 0) { const A = id[q - 1 - sx], b = id[q - sx], c = id[q], d = id[q - 1]; a ? fv.push(A, b, c, d) : fv.push(A, d, c, b); }
  }
  return { p, fv, h };
}

// carve(f) -> mesh object. dat = fine cavity, broad cavity, height 0..1, tag from opts.tag(x, y, z)
// f.base, when present, is the same solid without surface wear: enough for measuring cavities.
export async function carve(name, f, lo, hi, h, { mats = [], coll = null, tag = null, slack, relax = 2 } = {}) {
  const { p, fv } = polygonize(f, lo, hi, h, slack), n = p.length / 3, pos = new Float32Array(p);
  for (let k = 0; k < relax; k++) {
    const acc = new Float32Array(n * 3), cnt = new Uint8Array(n);
    for (let i = 0; i < fv.length; i += 4) for (let j = 0; j < 4; j++) {
      const u = fv[i + j], w = fv[i + ((j + 1) & 3)];
      acc[u * 3] += pos[w * 3]; acc[u * 3 + 1] += pos[w * 3 + 1]; acc[u * 3 + 2] += pos[w * 3 + 2]; cnt[u]++;
    }
    for (let i = 0; i < n; i++) if (cnt[i]) for (let j = 0; j < 3; j++) pos[i * 3 + j] = lerp(pos[i * 3 + j], acc[i * 3 + j] / cnt[i], 0.42);
  }
  const me = D.meshes.new(name), ob = D.objects.new(name, me);
  (coll ?? C.scene.collection).objects.link(ob);
  await bulk.mesh_upload({ object: ob.name, positions: pos, face_vertices: new Int32Array(fv), face_sizes: new Int32Array(fv.length / 4).fill(4), smooth: true });
  const m = ob.data, dat = new Float32Array(n * 4), nr = new Float32Array(n * 3), d1 = 0.14, d2 = 0.75, g = f.base ?? f;
  m.vertices.foreach_get('normal', nr);
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], a = nr[i * 3], b = nr[i * 3 + 1], c = nr[i * 3 + 2];
    dat[i * 4] = clamp(g(x + a * d1, y + b * d1, z + c * d1) / d1); dat[i * 4 + 1] = clamp(g(x + a * d2, y + b * d2, z + c * d2) / d2);
    dat[i * 4 + 2] = (z - lo[2]) / (hi[2] - lo[2]); dat[i * 4 + 3] = tag ? tag(x, y, z) : 0;
  }
  for (const mt of mats) m.materials.append(mt);
  m.attributes.new({ name: 'dat', type: 'FLOAT_COLOR', domain: 'POINT' }).data.foreach_set('color', dat);
  m.update();
  return ob;
}

// centuries of currents: soft wear, pitting, long cracks. Add to a distance.
export const weather = (x, y, z, s = 1, amt = 1) => {
  const cr = 1 - Math.abs(noise3(x * 0.8 * s + 3, y * 0.8 * s, z * 0.5 * s) + 0.45 * noise3(x * 2.1 * s, y * 2.1 * s, z * 1.6 * s)), pit = noise3(x * 5.2 * s, y * 5.2 * s, z * 5.2 * s);
  return amt * (0.05 * noise3(x * 1.5 * s, y * 1.5 * s, z * 1.5 * s) + 0.022 * noise3(x * 3.7 * s, y * 3.7 * s, z * 3.7 * s) + 0.045 * smooth(0.965, 0.995, cr) + 0.03 * smooth(0.42, 0.75, pit)) / s;
};

// ---------------------------------------------------------------- the Wardens
// A robed figure with a scallop nimbus holding a lamp. Faces +Y, stands about 11 units tall.
const W = [[0.6, 1.9], [2.0, 1.52], [4.2, 1.12], [5.6, 1.22], [6.65, 1.5], [7.15, 1.2], [7.6, 0.56], [8.2, 0.42]];
const DP = [[0.6, 1.5], [2.0, 1.12], [4.2, 0.82], [5.6, 0.86], [6.65, 0.8], [7.15, 0.64], [7.6, 0.46], [8.2, 0.38]];
export function face(x, y, z) { // local to head centre, front +Y, half-height about 0.9
  const a = Math.abs(x);
  let d = ell(x, y - 0.02, z, 0.56, 0.68, 0.9);
  d = smin(d, ell(x, y - 0.24, z + 0.56, 0.31, 0.4, 0.36), 0.28);
  d = smin(d, ell(a - 0.32, y - 0.4, z + 0.13, 0.15, 0.18, 0.17), 0.15);
  d = smax(d, -ell(a - 0.235, y - 0.82, z - 0.035, 0.2, 0.21, 0.13), 0.08);
  d = smin(d, cap(a, y, z, 0.07, 0.675, 0.17, 0.25, 0.63, 0.235, 0.034, 0.034), 0.05);
  d = smin(d, cap(a, y, z, 0.25, 0.63, 0.235, 0.44, 0.44, 0.17, 0.034, 0.02), 0.05);
  d = smin(d, cap(x, y, z, 0, 0.665, 0.2, 0, 0.82, -0.17, 0.034, 0.062), 0.055);
  d = smin(d, ell(a - 0.066, y - 0.73, z + 0.2, 0.05, 0.07, 0.042), 0.035);
  d = smin(d, ell(a - 0.235, y - 0.535, z - 0.01, 0.165, 0.13, 0.1), 0.014);
  d = smax(d, -cap(a, y, z, 0.09, 0.69, -0.055, 0.235, 0.672, -0.075, 0.013), 0.016);
  d = smax(d, -cap(a, y, z, 0.235, 0.672, -0.075, 0.39, 0.57, -0.035, 0.013), 0.016);
  // lips: full, closed, a little sad
  d = smin(d, cap(a, y, z, 0.035, 0.7, -0.385, 0.15, 0.625, -0.425, 0.04, 0.018), 0.026);
  d = smin(d, cap(a, y, z, 0, 0.69, -0.475, 0.1, 0.65, -0.465, 0.052, 0.03), 0.026);
  d = smax(d, -cap(a, y, z, 0, 0.755, -0.422, 0.17, 0.655, -0.44, 0.012), 0.014);
  d = smax(d, -cap(x, y, z, 0, 0.74, -0.27, 0, 0.75, -0.33, 0.02), 0.03);
  d = smin(d, ell(x, y - 0.56, z + 0.7, 0.12, 0.1, 0.09), 0.09);
  // gills along the jaw: they were never quite us
  for (let i = 0; i < 4; i++) d = smax(d, -cap(a, y, z, 0.5 - i * 0.035, 0.24 - i * 0.02, -0.25 - i * 0.095, 0.35 - i * 0.03, 0.42 - i * 0.02, -0.39 - i * 0.085, 0.014), 0.024);
  return d;
}
// head, hood, circlet and nimbus, in figure space
export function bust(x, y, z, { broken = 0, seed = 0, halo = true } = {}) {
  const a = Math.abs(x), hy = y - 0.12, hz = z - 8.5;
  let h = face(x, hy, hz);
  let hood = Math.abs(ell(x, hy + 0.15, hz - 0.04, 0.8, 0.88, 1.13)) - 0.06;
  hood = smax(hood, -ell(x, hy - 0.98, hz + 0.1, 0.57, 0.86, 0.97), 0.06);
  const fr = Math.abs(ell(x, hy - 0.98, hz + 0.1, 0.57, 0.86, 0.97)); // a rolled, stitched hem
  hood -= 0.035 * smooth(0.11, 0.03, fr);
  hood = smin(hood, cap(a, y, z, 0.42, -0.1, 7.75, 1.0, -0.12, 7.0, 0.26, 0.24), 0.3);
  // crest from brow to nape
  hood = smin(hood, Math.max(len2(x, Math.abs(ell(x, hy + 0.15, hz - 0.04, 0.8, 0.88, 1.13)) * 0.9) - 0.055, -hz - 0.1, hy - 0.55), 0.06);
  h = Math.min(h, hood);
  const cr = (len2(x / 0.5, (hy - 0.02) / 0.605) - 1) * 0.53;
  h = smin(h, len2(cr, (hz - 0.43 + 0.05 * smooth(0, 0.4, a))) - 0.036, 0.015);
  h = smin(h, ell(x, hy - 0.65, hz - 0.475, 0.055, 0.05, 0.11), 0.02);
  if (halo) {
    const nz = z - 7.55, r = len2(x, nz), ph = Math.atan2(x, nz), rib = Math.abs(Math.cos(ph * 17 / 2.2));
    const R = 2.62 * (0.965 + 0.05 * rib) * (1 - 0.1 * smooth(1.2, 2.0, Math.abs(ph))), bow = y + 0.62 + 0.09 * r - 0.045 * r * r;
    const band = Math.max(smooth(0.07, 0.03, Math.abs(r - R * 0.72)), smooth(0.06, 0.025, Math.abs(r - R * 0.93)), smooth(0.05, 0.02, Math.abs(r - R * 0.52)));
    let nb = Math.max(Math.abs(bow) - (0.05 + 0.08 * rib * smooth(0.5, 1.6, r) + 0.045 * band), r - R, Math.abs(ph) - 2.02);
    if (broken) nb = Math.max(nb, x * 0.8 + nz * 0.62 - 1.15 + 0.55 * fbm(x * 1.1 + seed, z * 1.1, 4, 3)); // the upper right of the shell is gone
    h = smin(h, nb, 0.05);
  }
  return h;
}
export function warden(o = {}) {
  const { headless = false, broken = 0, armless = false, seed = 0, wear = 1 } = o;
  const base = (x, y, z) => {
    const a = Math.abs(x);
    let d = 9;
    if (z > -0.9 && z < 8.6) {
      const w = prof(z, W), dp = prof(z, DP), yc = y + 0.28 * smooth(3.2, 0.6, z);
      const th = Math.atan2(x / w, yc / dp), q = len2(x / w, yc / dp), mn = Math.min(w, dp);
      const wob = noise3(z * 0.28 + seed, th * 0.7, 2.2) * 1.5, A = 0.1 * smooth(6.6, 3.2, z) + 0.012;
      const fold = A * (Math.pow(Math.abs(Math.sin(th * 7.5 + wob)), 0.7) - 0.55) + A * 0.35 * Math.sin(th * 21 + z * 0.4 + wob * 2);
      d = Math.max((q - 1) * mn * 0.92 - fold, z - 7.75);
      if (z > 5.5) d = smin(d, cap(a, y, z, 0, -0.05, 6.95, 1.12, -0.05, 6.68, 0.5, 0.46), 0.35);
      if (y > 0 && z < 6.3) { const s = smooth(0.42, 0.37, a) * smooth(0.7, 0.9, z), k = z * 1.42, e = Math.abs(k - Math.round(k)); d -= s * (0.085 - 0.05 * smooth(0.05, 0.02, e) - 0.03 * smooth(0.03, 0.015, Math.abs(len2(a, (k - Math.floor(k) - 0.5) * 0.7) - 0.2))); }
      const w2 = w * 1.2 + 0.12, d2 = dp * 1.28 + 0.1, t2 = Math.atan2(x / w2, yc / d2), q2 = len2(x / w2, yc / d2);
      const f2 = 0.13 * smooth(7.0, 2.5, z) * (Math.pow(Math.abs(Math.sin(t2 * 6 + noise3(z * 0.22, t2, seed + 5) * 1.6)), 0.65) - 0.5);
      let ck = Math.abs((q2 - 1) * Math.min(w2, d2) * 0.92 - f2) - 0.085;
      const open = lerp(0.95, 0.72, smooth(1, 6, z)) + 0.07 * Math.sin(z * 1.3 + (x > 0 ? 1 : 0));
      ck = Math.max(smax(ck, open - Math.abs(t2) * 0.9, 0.12), z - 7.2);
      d = smin(d, ck, 0.1);
      if (y > 0) { const rr = len2(x, z - 7.62), e = rr * 5.2; d -= 0.075 * smooth(1.55, 1.47, rr) * smooth(5.9, 6.2, z) * smooth(0.5, 0.3, Math.abs(e - Math.round(e))); }
      if (z > 3.2) {
        const arm = (s0) => {
          let s = cap(a, y, z, 1.3, 0, 6.62, 1.52, 0.42, 5.1, 0.46, 0.42);
          if (armless && s0) return s;
          s = smin(s, cap(a, y, z, 1.52, 0.42, 5.1, 0.66, 1.4, 5.12, 0.4, 0.4), 0.2);
          s = smin(s, cap(a, y, z, 1.34, 0.62, 4.75, 0.86, 1.18, 4.42, 0.34, 0.2), 0.3) - 0.032 * Math.sin(a * 5 + z * 7 + y * 3) * smooth(6.6, 5.6, z);
          return smax(s, -cap(a, y, z, 0.74, 1.32, 5.08, 0.2, 1.95, 5.1, 0.27, 0.3), 0.05);
        };
        const lost = armless && x > 0;
        let s = arm(lost); if (lost) s = Math.max(s, 5.55 - z + 0.4 * noise3(x * 2, y * 2, 3));
        d = smin(d, s, 0.14);
        if (!lost && y > 0.7) {
          let hd = cap(a, y, z, 0.8, 1.25, 5.08, 0.46, 1.62, 5.02, 0.19, 0.2);
          for (let i = 0; i < 4; i++) { const g = 0.1 + i * 0.15; hd = smin(hd, cap(a, y, z, 0.46, 1.62 + g * 0.3, 5.0, 0.34 - i * 0.03, 1.78 + g * 0.95, 5.02 + 0.13 * i, 0.09, 0.065), 0.05); }
          hd = smin(hd, cap(a, y, z, 0.55, 1.5, 5.1, 0.6, 1.62, 5.52, 0.1, 0.07), 0.05);
          d = Math.min(d, hd);
        }
      }
    }
    if (headless) { if (z > 5.8) d = Math.max(d, z - 7.05 - 0.5 * fbm(x * 1.4 + seed, y * 1.4, 7, 3) - x * 0.3); }
    else if (z > 5.2) {
      if (z < 9.2) d = smin(d, cap(x, y, z, 0, 0, 7.3, 0, 0.05, 8.1, 0.36), 0.2);
      d = smin(d, bust(x, y, z, { broken, seed }), 0.06);
    }
    if (z < 1.8) d = Math.min(d, box(x, y + 0.1, z - 0.02, 2.5, 2.25, 0.62, 0.05), box(x, y + 0.1, z + 0.5, 2.95, 2.7, 0.62, 0.05), box(x, y + 0.1, z + 1.1, 3.4, 3.15, 0.75, 0.05));
    return d * 0.86;
  };
  const f = (x, y, z) => { const d = base(x, y, z); return d > -0.13 && d < 0.13 ? d + weather(x + seed * 7, y, z, 1, wear) : d; };
  f.base = base;
  return f;
}
export const WARDEN_BOX = [[-3.6, -3.5, -1.9], [3.6, 3.25, 10.5]];
// a head struck from its shoulders, with what is left of its shell. Centred on the face.
export function fallenHead({ seed = 4, wear = 0.55 } = {}) {
  const base = (x, y, z) => {
    let d = bust(x, y, z + 8.5, { broken: 1, seed });
    d = smin(d, cap(x, y, z, 0, 0, -1.2, 0, 0.05, -0.4, 0.36), 0.2);
    d = Math.max(d, -z - 1.05 + 0.4 * fbm(x * 1.3 + seed, y * 1.3, 2, 3));
    return d * 0.86;
  };
  const f = (x, y, z) => { const d = base(x, y, z); return d > -0.1 && d < 0.1 ? d + weather(x + seed, y, z, 1.7, wear) : d; };
  f.base = base;
  return f;
}
export const HEAD_BOX = [[-2.7, -1.6, -1.7], [2.7, 1.25, 2.1]];

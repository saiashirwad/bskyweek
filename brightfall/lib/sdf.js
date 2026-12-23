// Distance fields: describe a solid, polygonise it, wear it down.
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


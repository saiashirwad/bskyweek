// node sleeper_carve.mjs <head|halo|face> <cell size> <out.ply> [threads]
// Sparse surface nets in slabs, one slab range per worker. Vertex attributes: da fine cavity, db broad cavity, dc height, dd tag.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import { jobs, clamp } from './sleeper_face.js';
if (isMainThread) {
  const [kind, hs, out, th = '7'] = process.argv.slice(2), h = +hs, T = Date.now(), { box: [lo, hi] } = jobs[kind], nz = Math.ceil((hi[2] - lo[2]) / h), W = +th * 4;
  const cuts = Array.from({ length: W + 1 }, (_, i) => Math.round(i * nz / W)), parts = []; let next = 0;
  await Promise.all(Array.from({ length: +th }, () => new Promise((res, rej) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { kind, h, nz } });
    const give = () => { if (next >= W) { w.terminate(); res(); } else { const i = next++; w.postMessage([i, cuts[i], cuts[i + 1]]); } };
    w.on('message', (m) => { parts[m.i] = m; give(); }); w.on('error', rej); give();
  })));
  let nv = 0, nf = 0; for (const p of parts) { p.off = nv - p.first; nv += p.pos.length / 3 - p.first; nf += p.fv.length / 4; }
  const pos = new Float32Array(nv * 3), fv = new Int32Array(nf * 4); let q = 0;
  for (const p of parts) { pos.set(p.pos.subarray(p.first * 3), (p.off + p.first) * 3); for (const v of p.fv) fv[q++] = v + p.off; }
  for (let k = 0; k < 2; k++) {
    const acc = new Float32Array(nv * 3), cnt = new Uint8Array(nv);
    for (let i = 0; i < fv.length; i += 4) for (let j = 0; j < 4; j++) { const u = fv[i + j], w = fv[i + ((j + 1) & 3)]; for (let c = 0; c < 3; c++) acc[u * 3 + c] += pos[w * 3 + c]; cnt[u]++; }
    for (let i = 0; i < nv; i++) if (cnt[i]) for (let c = 0; c < 3; c++) pos[i * 3 + c] += (acc[i * 3 + c] / cnt[i] - pos[i * 3 + c]) * 0.4;
  }
  const nr = new Float32Array(nv * 3);
  for (let i = 0; i < fv.length; i += 4) {
    const [a, b, c, d] = [fv[i] * 3, fv[i + 1] * 3, fv[i + 2] * 3, fv[i + 3] * 3], ux = pos[c] - pos[a], uy = pos[c + 1] - pos[a + 1], uz = pos[c + 2] - pos[a + 2], vx = pos[d] - pos[b], vy = pos[d + 1] - pos[b + 1], vz = pos[d + 2] - pos[b + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const v of [a, b, c, d]) { nr[v] += x; nr[v + 1] += y; nr[v + 2] += z; }
  }
  const { base, tag } = jobs[kind], rec = 28, vb = Buffer.alloc(nv * rec), D1 = 0.018, D2 = 0.10;
  for (let i = 0; i < nv; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], l = Math.hypot(nr[i * 3], nr[i * 3 + 1], nr[i * 3 + 2]) || 1, a = nr[i * 3] / l, b = nr[i * 3 + 1] / l, c = nr[i * 3 + 2] / l, o = i * rec;
    [x, y, z, clamp(base(x + a * D1, y + b * D1, z + c * D1) / D1), clamp(base(x + a * D2, y + b * D2, z + c * D2) / D2), (z - lo[2]) / (hi[2] - lo[2]), tag(x, y, z)].forEach((v, k) => vb.writeFloatLE(v, o + k * 4));
  }
  const fb = Buffer.alloc(nf * 17); for (let i = 0; i < nf; i++) { fb[i * 17] = 4; for (let j = 0; j < 4; j++) fb.writeInt32LE(fv[i * 4 + j], i * 17 + 1 + j * 4); }
  fs.writeFileSync(out, Buffer.concat([Buffer.from(`ply\nformat binary_little_endian 1.0\nelement vertex ${nv}\nproperty float x\nproperty float y\nproperty float z\nproperty float da\nproperty float db\nproperty float dc\nproperty float dd\nelement face ${nf}\nproperty list uchar int vertex_indices\nend_header\n`), vb, fb]));
  console.log(kind, nv, 'verts', (Date.now() - T) / 1000, 's');
} else {
  const { kind, h, nz } = workerData, { f, box: [lo, hi] } = jobs[kind], B = 8;
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, sxy = nx * ny, bx = Math.ceil(nx / B), by = Math.ceil(ny / B);
  const cx = [0, 1, 0, 1, 0, 1, 0, 1], cy = [0, 0, 1, 1, 0, 0, 1, 1], cz = [0, 0, 0, 0, 1, 1, 1, 1], E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  parentPort.on('message', ([part, k0, k1]) => {
    // node layers k0-1 .. k1; cell layers k0-1 .. k1-1; faces for node layers k0 .. k1-1
    const s0 = Math.max(0, k0 - 1), L = k1 - s0 + 1, v = new Float32Array(sxy * L), id = new Int32Array(sxy * L).fill(-1), act = [];
    for (let kb = 0; kb < L; kb += B) for (let jb = 0; jb < by; jb++) for (let ib = 0; ib < bx; ib++) {
      const i0 = ib * B, j0 = jb * B, i1 = Math.min(i0 + B, nx), j1 = Math.min(j0 + B, ny), ke = Math.min(kb + B, L);
      const c = f(lo[0] + (i0 + B / 2) * h, lo[1] + (j0 + B / 2) * h, lo[2] + (s0 + kb + B / 2) * h), far = Math.abs(c) > B * h * 1.35 + 0.03; if (!far) act.push([i0, i1, j0, j1, kb, ke]);
      for (let k = kb; k < ke; k++) for (let j = j0; j < j1; j++) { let q = k * sxy + j * nx + i0; for (let i = i0; i < i1; i++, q++) v[q] = far ? c : f(lo[0] + i * h, lo[1] + j * h, lo[2] + (s0 + k) * h); }
    }
    const p = [], fv = [], off = cx.map((_, i) => cx[i] + cy[i] * nx + cz[i] * sxy); let first = 0;
    for (let k = 0; k < L - 1; k++) {
      if (k === 1 && k0 > 0) first = p.length / 3;
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const q = k * sxy + j * nx + i, a0 = v[q] < 0; let m = a0 ? 1 : 0;
        for (let c = 1; c < 8; c++) if (v[q + off[c]] < 0) m |= 1 << c;
        if (m === 0 || m === 255) continue; let X = 0, Y = 0, Z = 0, s = 0;
        for (let e = 0; e < 24; e += 2) { const a = E[e], b = E[e + 1]; if (((m >> a) & 1) === ((m >> b) & 1)) continue; const va = v[q + off[a]], vb = v[q + off[b]], t = va / (va - vb); X += cx[a] + (cx[b] - cx[a]) * t; Y += cy[a] + (cy[b] - cy[a]) * t; Z += cz[a] + (cz[b] - cz[a]) * t; s++; }
        id[q] = p.length / 3; p.push(lo[0] + (i + X / s) * h, lo[1] + (j + Y / s) * h, lo[2] + (s0 + k + Z / s) * h);
      }
    }
    if (L === 2 && k0 > 0) first = p.length / 3;
    for (let k = k0 - s0; k < L - 1; k++) { if (k + s0 === 0) continue;
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const q = k * sxy + j * nx + i, a = v[q] < 0, F = (A, b, c, d) => (a ? fv.push(A, b, c, d) : fv.push(A, d, c, b));
        if (a !== v[q + 1] < 0) F(id[q - nx - sxy], id[q - sxy], id[q], id[q - nx]);
        if (a !== v[q + nx] < 0) F(id[q - 1 - sxy], id[q - 1], id[q], id[q - sxy]);
        if (a !== v[q + sxy] < 0) F(id[q - 1 - nx], id[q - nx], id[q], id[q - 1]);
      } }
    parentPort.postMessage({ i: part, first, pos: new Float32Array(p), fv: new Int32Array(fv) });
  });
}

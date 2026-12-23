// The Sleeper: distance fields for the drowned sovereign's face, hood, crown and scallop halo.
// Pure math, no bpy, so lib/sleeper_carve.mjs can carve it in Node on every core.
// Head space: front +Y, up +Z, eyes at z = 0, chin near -1, crown near 1.2. The scene scales it by about 46.
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = k - Math.abs(a - b); return h <= 0 ? Math.min(a, b) : Math.min(a, b) - h * h * 0.25 / k; };
const smax = (a, b, k) => -smin(-a, -b, k);
const len2 = (a, b) => Math.sqrt(a * a + b * b);
const ell = (x, y, z, rx, ry, rz) => {
  const a = x / rx, b = y / ry, c = z / rz, k0 = Math.sqrt(a * a + b * b + c * c);
  if (k0 < 1e-6) return -Math.min(rx, ry, rz);
  const d = a / rx, e = b / ry, f = c / rz;
  return k0 * (k0 - 1) / Math.sqrt(d * d + e * e + f * f);
};
const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2 = r1) => {
  const px = x - ax, py = y - ay, pz = z - az, qx = bx - ax, qy = by - ay, qz = bz - az;
  const h = clamp((px * qx + py * qy + pz * qz) / (qx * qx + qy * qy + qz * qz)), u = px - qx * h, v = py - qy * h, w = pz - qz * h;
  return Math.sqrt(u * u + v * v + w * w) - (r1 + (r2 - r1) * h);
};

// ---------------------------------------------------------------- noise
const P = new Uint8Array(512);
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
{ const r = rng(1337), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14) ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
export function noise3(x, y, z) {
  const xf = Math.floor(x), yf = Math.floor(y), zf = Math.floor(z), X = xf & 255, Y = yf & 255, Z = zf & 255;
  x -= xf; y -= yf; z -= zf;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
  const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
  return lerp(lerp(lerp(grad(P[AA], x, y, z), grad(P[BA], x - 1, y, z), u), lerp(grad(P[AB], x, y - 1, z), grad(P[BB], x - 1, y - 1, z), u), v),
    lerp(lerp(grad(P[AA + 1], x, y, z - 1), grad(P[BA + 1], x - 1, y, z - 1), u), lerp(grad(P[AB + 1], x, y - 1, z - 1), grad(P[BB + 1], x - 1, y - 1, z - 1), u), v), w);
}
export const fbm = (x, y, z, o = 4) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise3(x * f, y * f, z * f + i * 7.1); f *= 2.03; a *= 0.5; } return s; };

// ---------------------------------------------------------------- circular script, as relief (1 = cut)
const hash = (a, b, k) => P[(P[(P[a & 255] + (b & 255)) & 255] + k * 57) & 255] / 255;
export function glyph(U, W) {
  const cu = Math.floor(U), cv = Math.floor(W), x = U - cu - 0.5, y = W - cv - 0.5, r = len2(x, y), g = Math.atan2(y, x);
  const h = [1, 2, 3, 4, 5, 6].map((k) => hash(cu, cv, k)), line = (d) => smooth(0.055, 0.028, Math.abs(d)); let m = 0;
  if (h[0] > 0.12 && Math.abs(g - (h[3] - 0.5) * 6) > h[4] * 0.8) m = Math.max(m, line(r - 0.35));
  if (h[1] > 0.4) m = Math.max(m, line(r - 0.14 - h[4] * 0.08));
  if (h[2] > 0.35) m = Math.max(m, smooth(0.085, 0.055, r));
  if (h[3] > 0.6) m = Math.max(m, line(x) * smooth(0.45, 0.42, Math.abs(y)));
  if (h[4] > 0.6) m = Math.max(m, line(y - (h[5] - 0.5) * 0.5) * smooth(0.42, 0.39, Math.abs(x)));
  return m;
}

// ---------------------------------------------------------------- cracks: branching walks drawn on the front of the face
const seams = [];
{
  const R = rng(20);
  const walk = (x, z, a, L, heat, depth) => {
    const n = Math.round(L / 0.009); let turn = 0, a0 = a;
    for (let i = 0; i < n; i++) {
      if (R() < 0.4) turn = turn * 0.4 + (R() - 0.5) * 1.5;
      a = a0 + turn; if (R() < 0.05) a0 += (R() - 0.5) * 0.8;
      const x1 = x + Math.cos(a) * 0.009, z1 = z + Math.sin(a) * 0.009, t = i / n;
      seams.push([x, z, x1, z1, heat * (1 - 0.8 * t), 1 - 0.75 * t]);
      if (depth && R() < 0.04) walk(x1, z1, a + (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.6), L * (0.25 + R() * 0.3), heat * (1 - 0.8 * t) * 0.75, depth - 1);
      x = x1; z = z1;
    }
  };
  walk(0.40, -0.06, -1.2, 0.62, 1, 2); walk(0.24, -0.075, -1.75, 0.36, 0.9, 1); walk(0.31, 0.10, 1.15, 0.52, 0.85, 2);
  walk(-0.33, -0.07, -1.75, 0.5, 0.9, 2); walk(-0.22, 0.11, 1.8, 0.42, 0.7, 1); walk(0.03, 0.15, 1.45, 0.5, 0.75, 2);
}
const SG = 1024, SX = 1.0, seamD = new Float32Array(SG * SG).fill(1), seamH = new Float32Array(SG * SG);
for (const [x0, z0, x1, z1, heat, wd] of seams) {
  const c = (v) => (v + SX) / (2 * SX) * (SG - 1), i0 = Math.floor(c(Math.min(x0, x1) - 0.05)), i1 = Math.ceil(c(Math.max(x0, x1) + 0.05)), j0 = Math.floor(c(Math.min(z0, z1) - 0.05)), j1 = Math.ceil(c(Math.max(z0, z1) + 0.05));
  for (let j = Math.max(0, j0); j <= Math.min(SG - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(SG - 1, i1); i++) {
    const x = i / (SG - 1) * 2 * SX - SX, z = j / (SG - 1) * 2 * SX - SX, ux = x1 - x0, uz = z1 - z0, h = clamp(((x - x0) * ux + (z - z0) * uz) / (ux * ux + uz * uz));
    const d = len2(x - x0 - ux * h, z - z0 - uz * h) + 0.0055 * (1 - wd), q = j * SG + i; if (d < seamD[q]) { seamD[q] = d; seamH[q] = heat; }
  }
}
const grid = (F, x, z) => { const u = clamp((x + SX) / (2 * SX), 0, 0.9999) * (SG - 1), v = clamp((z + SX) / (2 * SX), 0, 0.9999) * (SG - 1), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * SG + i; return lerp(lerp(F[q], F[q + 1], a), lerp(F[q + SG], F[q + SG + 1], a), b); };

// ---------------------------------------------------------------- the face
const EX = 0.292, EY = 0.440, EZ = 0.0, EW = 0.205;
const lidLine = (u) => -0.066 * (1 - u * u) + 0.012 * u;              // where the lids meet, u -1 inner .. 1 outer
export const BROW = [[0.052, 0.735, 0.03], [0.085, 0.735, 0.115], [0.17, 0.71, 0.185], [0.29, 0.645, 0.215], [0.41, 0.54, 0.185], [0.50, 0.42, 0.11]];
const mouthTop = (u) => 0.066 * (1 - u * u) - 0.017 * Math.exp(-u * u * 40) + 0.006 * Math.exp(-((u - 0.27) ** 2) * 40);
const mouthMid = (u) => -0.012 * Math.exp(-u * u * 30) + 0.006 * Math.exp(-((u - 0.4) ** 2) * 14) + 0.014 * smooth(0.6, 1, u);
const mouthLow = (u) => -0.092 * Math.pow(Math.max(0, 1 - u * u), 0.75);

// head without detail: what the hood is draped over
function skull(a, y, z) {
  let d = ell(a, y + 0.10, z - 0.28, 0.70, 0.84, 0.90);
  d = smin(d, ell(a, y - 0.03, z + 0.24, 0.565, 0.625, 0.74), 0.22);
  return d;
}
export function face(x, y, z) {
  const a = Math.abs(x); let d = skull(a, y, z);
  if (d > 0.5) return d - 0.2;
  d = smin(d, cap(a, y, z, 0.44, -0.02, -0.48, 0.10, 0.45, -0.87, 0.10, 0.09), 0.2);
  d = smin(d, ell(a, y - 0.52, z + 0.88, 0.13, 0.12, 0.105), 0.13);                      // chin
  d = smin(d, ell(a - 0.37, y - 0.37, z + 0.19, 0.15, 0.15, 0.12), 0.2);                 // cheekbone
  d = smin(d, ell(a, y - 0.47, z + 0.63, 0.22, 0.20, 0.17), 0.17);                       // the mouth sits on a barrel
  d = smax(d, -ell(a - 0.36, y - 0.76, z + 0.52, 0.10, 0.16, 0.17), 0.22);               // hollow under the cheek
  d = smin(d, cap(a, y, z, 0, -0.15, -0.7, 0, -0.2, -1.6, 0.33, 0.38), 0.12);            // neck
  if (y > 0) {
    // sockets, then the brow and nose as one continuous carved line
    d = smax(d, -ell(a - 0.27, y - 0.82, z - 0.055, 0.235, 0.255, 0.145), 0.07);
    d = smin(d, ell(a - EX, y - 0.405, z - EZ + 0.004, 0.262, 0.250, 0.158), 0.02);
    let b = 9; for (let i = 0; i < 5; i++) { const p = BROW[i], q = BROW[i + 1]; b = Math.min(b, cap(a, y, z, p[0], p[1] - 0.03, p[2], q[0], q[1] - 0.03, q[2], 0.040 - i * 0.004, 0.036 - i * 0.004)); }
    d = smin(d, b, 0.045);
    let n = smin(cap(a, y, z, 0, 0.655, 0.15, 0, 0.755, -0.14, 0.058, 0.044), cap(a, y, z, 0, 0.755, -0.14, 0, 0.838, -0.365, 0.044, 0.056), 0.04);
    n = smin(n, cap(a, y, z, 0.0, 0.62, -0.05, 0.055, 0.70, -0.37, 0.05, 0.075), 0.07);         // flanks widen toward the base
    n = smin(n, ell(a - 0.092, y - 0.705, z + 0.385, 0.046, 0.085, 0.052), 0.03);                // wings
    n = smin(n, ell(a, y - 0.80, z + 0.415, 0.034, 0.09, 0.030), 0.03);                          // septum
    n = smax(n, -ell(a - 0.062, y - 0.745, z + 0.455, 0.026, 0.055, 0.034), 0.018);
    n = smax(n, -z - 0.448 + (y - 0.72) * 0.12, 0.03);
    d = smin(d, n, 0.055);
    // ---- eyelids: relief on the ball of the eye
    const u = (a - EX) / EW, au = Math.abs(u);
    if (au < 1.35 && z > -0.25 && z < 0.25 && y > 0.25) {
      const w = smooth(1.08, 0.80, au), L = lidLine(clamp(u, -1, 1)), v = z - EZ - L, top = 0.094 * Math.pow(Math.max(0, 1 - u * u * 0.86), 0.7) + 0.006;
      d -= 0.017 * w * smooth(-0.003, 0.004, v) * smooth(top + 0.012, top - 0.004, z - EZ);         // upper lid lies over the lower
      const rim = Math.exp(-((v - 0.013) ** 2) / 0.00012), tick = 0.5 + 0.5 * Math.cos(u * 74 + v * 60 * u);
      d -= w * rim * (0.004 + 0.006 * tick);                                                       // carved lashes
      d -= 0.007 * w * Math.exp(-((v + 0.026) ** 2) / 0.00022);                                    // lower lid
      d += 0.02 * w * Math.exp(-((v + 0.004) ** 2) / 0.00003);                                     // the line itself
      d += 0.012 * w * Math.exp(-((z - EZ - top) ** 2) / 0.00012);                                 // crease above
      d += 0.007 * smooth(1.2, 0.9, au) * Math.exp(-((z - EZ + 0.128 * Math.sqrt(Math.max(0, 1 - u * u * 0.6))) ** 2) / 0.0006);
    }
    // ---- mouth
    const m = a / 0.205, zm = z + 0.615;
    if (m < 1.4 && zm > -0.2 && zm < 0.2 && y > 0.35) {
      const mm = Math.min(m, 1), T = mouthTop(mm), M = mouthMid(m), B = mouthLow(mm), e = smooth(1.02, 0.72, m);
      if (zm > M) { const t = (zm - M) / Math.max(0.006, T - M); d -= e * 0.036 * Math.pow(Math.max(0, 1 - Math.pow(clamp(t, 0, 1.2) , 3.0)), 0.7) * (0.72 + 0.28 * smooth(0, 0.5, t)); }
      else { const t = (M - zm) / Math.max(0.006, M - B); d -= e * 0.040 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(clamp(t, 0, 1.2) - 0.36) / 0.68, 2.4)), 0.7); }
      d += 0.026 * smooth(1.12, 0.9, m) * Math.exp(-((zm - M) ** 2) / 0.00005);
      d += 0.016 * Math.exp(-((m - 1.03) ** 2) / 0.012 - ((zm - 0.008) ** 2) / 0.0008);            // corners tuck in
      d += 0.018 * Math.exp(-(a * a) / 0.018 - ((zm + 0.125) ** 2) / 0.0012);                      // shadow under the lip
    }
    if (a < 0.1 && zm > 0.03 && zm < 0.17) d += smooth(0.03, 0.06, zm) * smooth(0.17, 0.13, zm) * (0.009 * Math.exp(-a * a / 0.0007) - 0.005 * Math.exp(-((a - 0.042) ** 2) / 0.0003)); // philtrum
  }
  // ---- gills: five slits sweeping back along the jaw
  if (z < -0.2 && z > -0.95 && a > 0.2 && y > -0.2) {
    const s = y * 0.80 + z * 0.60 + 0.02 - 0.30 * (z + 0.55) * (z + 0.55), k = s / 0.062, i = Math.floor(k), f = k - i;
    if (i >= -4 && i <= 0) { const t = (z + 0.55 - i * 0.012) / (0.20 - Math.abs(i + 2) * 0.022), w = smooth(1, 0.72, Math.abs(t)) * smooth(0.24, 0.34, a); d += w * (0.045 * smooth(0.18, 0.0, Math.abs(f - 0.2)) - 0.017 * smooth(0.22, 0.5, f) * smooth(1, 0.5, f)); }
  }
  return d;
}

// ---------------------------------------------------------------- hood and crown
const opening = (a, z) => { const c = z + 0.14; return (len2(a / 0.575, c / (c > 0 ? 0.80 : 1.10)) - 1) * 0.60; };
export const crownZ = (y) => 0.60 + 0.10 * (0.7 - y) * 0.5; // the band rides up toward the back
export function hood(x, y, z) {
  const a = Math.abs(x); let s = skull(a, y, z); if (s > 0.9) return s - 0.5;
  s = smin(s, cap(a, y, z, 0.30, -0.12, -0.75, 1.0, -0.22, -1.75, 0.42, 0.50), 0.4);     // cloth falls to the shoulders
  const op = opening(a, z), th = 0.05 + 0.085 * smooth(0, 0.4, op), k = op / 0.105 + 0.35 * noise3(x * 1.3, z * 1.3, y * 1.3), f = k - Math.floor(k);
  const fold = 0.030 * (Math.pow(Math.sin(Math.PI * f), 0.6) - 0.55) * smooth(0.06, 0.14, op);
  let d = s - th - fold;
  if (y > -0.1) d = smax(d, -op, 0.03);
  if (y > 0) { // rolled hem with a row of beads
    const hem = len2(op - 0.028, (s - th) * 0.9) - 0.034; d = smin(d, hem, 0.012);
    const g = Math.atan2(a / 0.6, (z + 0.14)) * 34, q = (g - Math.floor(g) - 0.5) * 0.020 / 0.5; d = Math.min(d, Math.sqrt((op - 0.083) ** 2 + (s - th - 0.004) ** 2 + q * q) - 0.0165);
  }
  return d;
}
export function crown(x, y, z) {
  const a = Math.abs(x), cz = z - 0.66 - 0.10 * (0.5 - y), r = len2(a / 0.80, (y + 0.10) / 0.935), ph = Math.atan2(x, y + 0.10), R = (r - 1) * 0.86;
  let d = Math.max(Math.abs(R - 0.02 - cz * 0.12) - 0.028, Math.abs(cz) - 0.115);
  if (d < 0.1) {
    const out = R > 0 ? 1 : 0; d -= out * 0.018 * smooth(0.018, 0.010, Math.abs(Math.abs(cz) - 0.098));
    if (Math.abs(cz) < 0.082) d += out * 0.013 * glyph(ph * 0.86 / 0.155 + 40.5, cz / 0.155 + 0.5);
  }
  // rays: a low coronet of scallop lobes standing on the band, tallest at the brow
  const n = 26, k = ph * n / TAU, i = Math.round(k), f = (k - i) * TAU / n * 0.86, H = 0.10 + 0.17 * Math.exp(-(i * i) / 7) + 0.05 * (i % 2 === 0 ? 1 : 0), cx = cz - 0.10;
  if (Math.abs(i) <= 9 && cx > -0.05 && cx < 0.5) { const e = len2(f / 0.098, cx / H) - 1; const lobe = Math.max(Math.abs(R - 0.035 - cx * 0.10) - 0.020 - 0.012 * Math.abs(Math.cos(Math.atan2(f, cx) * 6)), e * 0.085); d = smin(d, lobe, 0.012); }
  // the shell over the brow
  const sx = x, sz = cz + 0.10, sr = len2(sx, sz), sp = Math.atan2(sx, sz), rib = Math.abs(Math.cos(sp * 6.5));
  if (sr < 0.36 && y > 0.3) { const sh = Math.max(Math.abs(R - 0.055 - 0.05 * (1 - (sr / 0.24) ** 2)) - 0.018 - 0.014 * rib, sr - 0.225 * (0.94 + 0.06 * rib) * (1 - 0.25 * smooth(1.1, 2.4, Math.abs(sp))), Math.abs(sp) - 2.1); d = smin(d, sh, 0.012); d = smin(d, ell(sx, R - 0.105, sz + 0.0, 0.044, 0.044, 0.044), 0.012); }
  return d;
}

const wear = (x, y, z, s) => {
  const c = 1 - Math.abs(noise3(x * 2.3 + 3, y * 2.3, z * 1.7) + 0.4 * noise3(x * 6, y * 6, z * 5));
  return s * (0.010 * noise3(x * 4, y * 4, z * 4) + 0.0045 * noise3(x * 11, y * 11, z * 11) + 0.0025 * noise3(x * 31, y * 31, z * 31) + 0.008 * smooth(0.975, 0.997, c) + 0.010 * smooth(0.45, 0.8, noise3(x * 9 + 7, y * 9, z * 9)) * smooth(-0.1, 0.4, noise3(x * 1.7, y * 1.7, z * 1.7 + 5)));
};
export function headBase(x, y, z) {
  let d = face(x, y, z); d = Math.min(d, hood(x, y, z), crown(x, y, z)); return d * 0.8;
}
export function head(x, y, z) {
  let d = headBase(x, y, z);
  if (d > -0.05 && d < 0.05) {
    const soft = y > 0.2 && opening(Math.abs(x), z) < 0 && z < 0.5 ? 0.45 : 1; // the face has weathered more gently than the cloth
    d += wear(x, y, z, soft);
    if (y > 0) { const q = grid(seamD, x, z); d += 0.020 * smooth(0.0065, 0.001, q); }
  }
  return d;
}
// how hot each point is: cracks by heat, plus the line between the lids
export function headTag(x, y, z) {
  const a = Math.abs(x); if (y < 0.1 || opening(a, z) > -0.015) return 0; let t = smooth(0.0065, 0.0015, grid(seamD, x, z)) * grid(seamH, x, z);
  const u = (a - EX) / EW; if (Math.abs(u) < 1.02 && y > 0.4) t = Math.max(t, smooth(0.0065, 0.002, Math.abs(z - EZ - lidLine(u) + 0.004)) * smooth(1.02, 0.8, Math.abs(u)));
  return t;
}
export const HEAD_BOX = [[-1.62, -1.32, -1.75], [1.62, 1.02, 1.45]];

// ---------------------------------------------------------------- the halo: scallop shell, amphitheatre, rising sun
export const HALO = { R: 3.0, z: -0.25, y: -0.75, ribs: 25 };
export function haloBase(x, y, z) {
  const nz = z - HALO.z, r = len2(x, nz); if (r < 0.55) return 0.6 - r + 0.02;
  const ph = Math.atan2(x, nz), c = Math.abs(Math.cos(ph * HALO.ribs / 2)), rib = Math.pow(c, 0.7), R = HALO.R * (0.955 + 0.045 * rib) * (1 - 0.1 * smooth(1.3, 2.1, Math.abs(ph))), t = r / R;
  const bow = y - HALO.y + 0.10 * r - 0.115 * r * r * 0.55;                              // dished toward the viewer at the rim
  if (Math.abs(bow) > 0.5) return Math.abs(bow) - 0.3;
  let front = 0.055 + 0.11 * rib * smooth(0.25, 0.5, t);
  const bandA = smooth(0.012, 0, Math.abs(t - 0.52) - 0.045), bandB = smooth(0.012, 0, Math.abs(t - 0.80) - 0.058);
  const band = Math.max(bandA, bandB); front = lerp(front, 0.15, band);
  if (bandA > 0.5) front -= 0.022 * glyph(ph * 0.52 * HALO.R / 0.215 + 60, (t - 0.52) * HALO.R / 0.215 + 0.5) * smooth(0.040, 0.034, Math.abs(t - 0.52));
  if (bandB > 0.5) front -= 0.026 * glyph(ph * 0.80 * HALO.R / 0.28 + 90, (t - 0.80) * HALO.R / 0.28 + 0.5) * smooth(0.052, 0.046, Math.abs(t - 0.80));
  for (const k of [0.465, 0.575, 0.732, 0.868, 0.955]) front += 0.045 * smooth(0.010, 0.004, Math.abs(t - k));
  for (let k = 0; k < 5; k++) front += 0.03 * smooth(0.0045, 0.0015, Math.abs(t - 0.61 - k * 0.022)); // the tiers of the amphitheatre
  let d = Math.max(bow - front, -bow - 0.06, r - R, Math.abs(ph) - 2.2);
  return d * 0.72;
}
export function halo(x, y, z) {
  let d = haloBase(x, y, z); if (d > 0.12 || d < -0.12) return d;
  const nz = z - HALO.z;
  const bite = -x * 0.80 + nz * 0.60 - 2.02 + 0.55 * fbm(x * 1.1 + 4, nz * 1.1, 4, 5);            // the upper left of the shell has fallen
  const bite2 = 0.34 - len2(x - 2.35, nz - 1.95) + 0.35 * fbm(x * 1.7, nz * 1.7, 9, 5);
  const crack = Math.abs(x * 0.42 - nz * 0.13 - 0.42 + 0.22 * fbm(x * 1.2 + 2, nz * 1.2, 2, 5)) - 0.007;
  d = Math.max(d, bite, bite2, -crack);
  return d + wear(x, y, z, 1.7);
}
export const HALO_BOX = [[-3.1, -1.1, -1.7], [3.1, 0.75, 2.85]];
export const jobs = {
  head: { f: head, base: headBase, tag: headTag, box: HEAD_BOX }, halo: { f: halo, base: haloBase, tag: () => 0, box: HALO_BOX },
  face: { f: head, base: headBase, tag: headTag, box: [[-0.75, 0, -1.1], [0.75, 1.0, 0.95]] },
};

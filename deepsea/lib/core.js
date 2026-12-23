// Shared toolkit for the deep sea scenes: math, noise, geometry buffers, nodes, instancing.
import bpy from 'bpy';
const D = bpy.data, C = bpy.context;

// ---------------------------------------------------------------- math
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const gauss = (x, w) => Math.exp(-(x * x) / (w * w));
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};

export function rng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(f.range(lo, hi + 1));
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.gauss = () => Math.sqrt(-2 * Math.log(f() + 1e-9)) * Math.cos(TAU * f());
  return f;
}

// ---------------------------------------------------------------- noise
const P = new Uint8Array(512);
{
  const r = rng(1337), p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
}
const grad = (h, x, y, z) => {
  h &= 15;
  const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14) ? x : z;
  return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
};
export function noise3(x, y, z) {
  const xf = Math.floor(x), yf = Math.floor(y), zf = Math.floor(z);
  const X = xf & 255, Y = yf & 255, Z = zf & 255;
  x -= xf; y -= yf; z -= zf;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
  const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
  return lerp(
    lerp(lerp(grad(P[AA], x, y, z), grad(P[BA], x - 1, y, z), u), lerp(grad(P[AB], x, y - 1, z), grad(P[BB], x - 1, y - 1, z), u), v),
    lerp(lerp(grad(P[AA + 1], x, y, z - 1), grad(P[BA + 1], x - 1, y, z - 1), u), lerp(grad(P[AB + 1], x, y - 1, z - 1), grad(P[BB + 1], x - 1, y - 1, z - 1), u), v), w);
}
export function fbm(x, y, z, oct = 5, lac = 2.03, gain = 0.5) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += a * noise3(x * f, y * f, z * f + i * 7.1); f *= lac; a *= gain; }
  return s;
}
export function ridged(x, y, z, oct = 5, lac = 2.05, gain = 0.5) {
  let s = 0, a = 0.5, f = 1, w = 1;
  for (let i = 0; i < oct; i++) {
    let n = 1 - Math.abs(noise3(x * f, y * f, z * f + i * 3.7));
    n *= n * w; w = clamp(n * 1.8);
    s += n * a; f *= lac; a *= gain;
  }
  return s;
}
const cellRand = (x, y, z, k) => P[(P[(P[(x & 255)] + (y & 255)) & 255] + (z & 255) + k * 57) & 255] / 255;
export function worley(x, y, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let f1 = 9, f2 = 9;
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
    const cx = X + i, cy = Y + j, cz = Z + k;
    const dx = cx + cellRand(cx, cy, cz, 1) - x, dy = cy + cellRand(cx, cy, cz, 2) - y, dz = cz + cellRand(cx, cy, cz, 3) - z;
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
  }
  return [f1, f2];
}

// ---------------------------------------------------------------- geometry
// Each vertex carries four floats (a, b, c, d), stored as the colour attribute "dat".
export class Geo {
  constructor() { this.p = []; this.dat = []; this.fv = []; this.fs = []; this.fm = []; this.mat = 0; this.xf = null; this.stack = []; }
  get n() { return this.p.length / 3; }
  // 3x4 row-major transform helpers
  static trs(t = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
    if (typeof s === 'number') s = [s, s, s];
    const [cx, cy, cz] = r.map(Math.cos), [sx, sy, sz] = r.map(Math.sin);
    return [
      cy * cz * s[0], (sx * sy * cz - cx * sz) * s[1], (cx * sy * cz + sx * sz) * s[2], t[0],
      cy * sz * s[0], (sx * sy * sz + cx * cz) * s[1], (cx * sy * sz - sx * cz) * s[2], t[1],
      -sy * s[0], sx * cy * s[1], cx * cy * s[2], t[2]];
  }
  static mulT(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o.push(A[r * 4] * B[c] + A[r * 4 + 1] * B[4 + c] + A[r * 4 + 2] * B[8 + c] + (c === 3 ? A[r * 4 + 3] : 0));
    return o;
  }
  // frame whose z axis points along dir
  static along(t, dir, s = 1, spin = 0) {
    const z = V.norm(dir), up = Math.abs(z[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1];
    let x = V.norm(V.cross(up, z)), y = V.cross(z, x);
    const c = Math.cos(spin), sn = Math.sin(spin);
    const x2 = V.add(V.mul(x, c), V.mul(y, sn)), y2 = V.sub(V.mul(y, c), V.mul(x, sn));
    if (typeof s === 'number') s = [s, s, s];
    return [x2[0] * s[0], y2[0] * s[1], z[0] * s[2], t[0], x2[1] * s[0], y2[1] * s[1], z[1] * s[2], t[1], x2[2] * s[0], y2[2] * s[1], z[2] * s[2], t[2]];
  }
  push(m) { this.stack.push(this.xf); this.xf = this.xf ? Geo.mulT(this.xf, m) : m; return this; }
  pop() { this.xf = this.stack.pop(); return this; }
  vert(x, y, z, a = 0, b = 0, c = 0, d = 0) {
    if (this.warp) [x, y, z] = this.warp(x, y, z);
    const m = this.xf;
    if (m) this.p.push(m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]);
    else this.p.push(x, y, z);
    this.dat.push(a, b, c, d);
    return this.p.length / 3 - 1;
  }
  face(...v) { for (const i of v) this.fv.push(i); this.fs.push(v.length); this.fm.push(this.mat); }
  // parametric surface: fn(u, v) -> [x, y, z, a, b, c, d]
  surf(nu, nv, fn, { wrapU = false, wrapV = false, flip = false } = {}) {
    const base = this.n, cu = wrapU ? nu : nu + 1, cv = wrapV ? nv : nv + 1;
    for (let j = 0; j < cv; j++) for (let i = 0; i < cu; i++) this.vert(...fn(i / nu, j / nv, i, j));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const i1 = (i + 1) % cu, j1 = (j + 1) % cv;
      const a = base + j * cu + i, b = base + j * cu + i1, c = base + j1 * cu + i1, d = base + j1 * cu + i;
      if (flip) this.face(a, d, c, b); else this.face(a, b, c, d);
    }
    return base;
  }
  // tube along points; rad: number | fn(t, i). dat = angle, t, arclength, id
  tube(pts, rad, sides = 8, { cap = true, id = 0, flat = 1 } = {}) {
    const R = typeof rad === 'function' ? rad : () => rad, n = pts.length, base = this.n;
    let T = V.norm(V.sub(pts[1], pts[0])), Nn = V.norm(V.cross(Math.abs(T[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], T)), L = 0;
    for (let i = 0; i < n; i++) {
      const t2 = V.norm(V.sub(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]));
      Nn = V.norm(V.sub(Nn, V.mul(t2, V.dot(Nn, t2))));
      const B = V.cross(t2, Nn), r = R(i / (n - 1), i);
      if (i) L += V.len(V.sub(pts[i], pts[i - 1]));
      for (let k = 0; k < sides; k++) {
        const th = TAU * k / sides, c = Math.cos(th) * r, s = Math.sin(th) * r * flat;
        this.vert(pts[i][0] + Nn[0] * c + B[0] * s, pts[i][1] + Nn[1] * c + B[1] * s, pts[i][2] + Nn[2] * c + B[2] * s, k / sides, i / (n - 1), L, id);
      }
    }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) {
      const k1 = (k + 1) % sides;
      this.face(base + i * sides + k, base + i * sides + k1, base + (i + 1) * sides + k1, base + (i + 1) * sides + k);
    }
    if (cap) {
      const f0 = [], f1 = [];
      for (let k = 0; k < sides; k++) { f0.push(base + sides - 1 - k); f1.push(base + (n - 1) * sides + k); }
      this.face(...f0); this.face(...f1);
    }
    return base;
  }
  // revolve [[r, z], ...] about z. dat = metres around, metres along, id, angle
  lathe(prof, seg = 24, { id = 0, mod = null, uvR = null } = {}) {
    const base = this.n; let L = 0;
    const rr = uvR ?? Math.max(...prof.map((q) => q[0]));
    prof.forEach((q, i) => {
      if (i) L += Math.hypot(q[0] - prof[i - 1][0], q[1] - prof[i - 1][1]);
      for (let k = 0; k <= seg; k++) {
        const th = TAU * k / seg, r = q[0] * (mod ? mod(th, i / (prof.length - 1)) : 1);
        this.vert(Math.cos(th) * r, Math.sin(th) * r, q[1], th * rr, L, id, k / seg);
      }
    });
    const w = seg + 1;
    for (let i = 0; i < prof.length - 1; i++) for (let k = 0; k < seg; k++) this.face(base + i * w + k, base + i * w + k + 1, base + (i + 1) * w + k + 1, base + (i + 1) * w + k);
    return base;
  }
  box(cx, cy, cz, sx, sy, sz, { id = 0, taper = 1 } = {}) {
    const x = sx / 2, y = sy / 2, z = sz / 2, t = taper;
    const q = [
      [[-x, -y, -z], [x, -y, -z], [x * t, -y * t, z], [-x * t, -y * t, z], sx, sz],
      [[x, -y, -z], [x, y, -z], [x * t, y * t, z], [x * t, -y * t, z], sy, sz],
      [[x, y, -z], [-x, y, -z], [-x * t, y * t, z], [x * t, y * t, z], sx, sz],
      [[-x, y, -z], [-x, -y, -z], [-x * t, -y * t, z], [-x * t, y * t, z], sy, sz],
      [[-x * t, -y * t, z], [x * t, -y * t, z], [x * t, y * t, z], [-x * t, y * t, z], 0, 0],
      [[-x, y, -z], [x, y, -z], [x, -y, -z], [-x, -y, -z], 0, 0]];
    q.forEach((f, i) => {
      const uv = [[0, 0], [f[4], 0], [f[4], f[5]], [0, f[5]]];
      this.face(...[0, 1, 2, 3].map((k) => this.vert(cx + f[k][0], cy + f[k][1], cz + f[k][2], uv[k][0] + i * 3.17, uv[k][1], id, i / 6)));
    });
  }
  sphere(cx, cy, cz, r, seg = 16, rings = 10, { sz = 1, id = 0 } = {}) {
    this.surf(seg, rings, (u, v) => {
      const th = u * TAU, ph = v * Math.PI, s = Math.sin(ph);
      return [cx + Math.cos(th) * s * r, cy + Math.sin(th) * s * r, cz - Math.cos(ph) * r * sz, u, v, 0, id];
    }, { wrapU: true });
  }
}

export async function toObject(geo, name, { mats = [], smooth: sm = true, sharp = null, coll = null } = {}) {
  const me = D.meshes.new(name), ob = D.objects.new(name, me);
  (coll ?? C.scene.collection).objects.link(ob);
  await bulk.mesh_upload({ object: ob.name, positions: new Float32Array(geo.p), face_vertices: new Int32Array(geo.fv), face_sizes: new Int32Array(geo.fs), smooth: sm });
  const m = ob.data;
  for (const mt of mats) m.materials.append(mt);
  if (mats.length > 1) m.polygons.foreach_set('material_index', new Int32Array(geo.fm));
  const at = m.attributes.new({ name: 'dat', type: 'FLOAT_COLOR', domain: 'POINT' });
  at.data.foreach_set('color', new Float32Array(geo.dat));
  if (sharp !== null) m.set_sharp_from_angle({ angle: sharp * Math.PI / 180 });
  m.update();
  return ob;
}

// ---------------------------------------------------------------- nodes
export function dsl(nt) {
  const isSock = (v) => v && typeof v === 'object' && !Array.isArray(v) && v.is_output !== undefined;
  const put = (node, key, v) => {
    if (v === undefined || v === null) return;
    const s = typeof key === 'number' ? node.inputs[key] : node.inputs.get(key);
    if (!s) throw new Error(`no input ${key} on ${node.bl_idname}`);
    if (isSock(v)) nt.links.new(v, s); else s.default_value = v;
  };
  const col = (c) => (Array.isArray(c) && c.length === 3 ? [...c, 1] : c);
  const N = {
    nt, put,
    add(type, props = {}, inputs = {}) {
      const n = nt.nodes.new(type);
      for (const k in props) n[k] = props[k];
      for (const k in inputs) put(n, k, inputs[k]);
      return n;
    },
    math(op, a, b, c, cl = false) {
      const n = nt.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = cl;
      put(n, 0, a); put(n, 1, b); put(n, 2, c);
      return n.outputs[0];
    },
    vmath(op, a, b, scale) {
      const n = nt.nodes.new('ShaderNodeVectorMath'); n.operation = op;
      put(n, 0, a); put(n, 1, b);
      if (scale !== undefined) put(n, 'Scale', scale);
      return ['DOT_PRODUCT', 'LENGTH', 'DISTANCE'].includes(op) ? n.outputs.get('Value') : n.outputs.get('Vector');
    },
    mixc(f, a, b, blend = 'MIX') {
      const n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = blend;
      put(n, 'Factor', f); put(n, 'A', col(a)); put(n, 'B', col(b));
      return n.outputs.get('Result');
    },
    ramp(f, stops, interp = 'LINEAR') {
      const n = nt.nodes.new('ShaderNodeValToRGB'), r = n.color_ramp; r.interpolation = interp;
      while (r.elements.length < stops.length) r.elements.new(0.5);
      stops.forEach(([p, c], i) => { const e = r.elements[i]; e.position = p; e.color = typeof c === 'number' ? [c, c, c, 1] : col(c); });
      put(n, 0, f);
      return n.outputs.get('Color');
    },
    map(x, a, b, c = 0, d = 1, type = 'LINEAR') {
      const n = nt.nodes.new('ShaderNodeMapRange'); n.interpolation_type = type; n.clamp = true;
      put(n, 'Value', x); put(n, 'From Min', a); put(n, 'From Max', b); put(n, 'To Min', c); put(n, 'To Max', d);
      return n.outputs.get('Result');
    },
    noise(vec, scale, detail = 3, rough = 0.5, dist = 0) {
      const n = nt.nodes.new('ShaderNodeTexNoise');
      put(n, 'Vector', vec); put(n, 'Scale', scale); put(n, 'Detail', detail); put(n, 'Roughness', rough); put(n, 'Distortion', dist);
      return { fac: n.outputs[0], color: n.outputs.get('Color') };
    },
    voronoi(vec, scale, feature = 'F1', rand = 1) {
      const n = nt.nodes.new('ShaderNodeTexVoronoi'); n.feature = feature;
      put(n, 'Vector', vec); put(n, 'Scale', scale); put(n, 'Randomness', rand);
      return { dist: n.outputs.get('Distance'), color: feature === 'DISTANCE_TO_EDGE' ? null : n.outputs.get('Color') };
    },
    white(vec) { const n = nt.nodes.new('ShaderNodeTexWhiteNoise'); put(n, 'Vector', vec); return { val: n.outputs.get('Value'), color: n.outputs.get('Color') }; },
    attr(name, type = 'GEOMETRY') {
      const n = nt.nodes.new('ShaderNodeAttribute'); n.attribute_type = type; n.attribute_name = name;
      return { color: n.outputs.get('Color'), vec: n.outputs.get('Vector'), fac: n.outputs.get('Fac'), alpha: n.outputs.get('Alpha') };
    },
    dat() { const a = N.attr('dat'), s = N.sep(a.color); return { a: s[0], b: s[1], c: s[2], d: a.alpha }; },
    sep(v) { const n = nt.nodes.new('ShaderNodeSeparateXYZ'); put(n, 0, v); return [n.outputs[0], n.outputs[1], n.outputs[2]]; },
    comb(x = 0, y = 0, z = 0) { const n = nt.nodes.new('ShaderNodeCombineXYZ'); put(n, 0, x); put(n, 1, y); put(n, 2, z); return n.outputs[0]; },
    coord(name = 'Object') { return nt.nodes.new('ShaderNodeTexCoord').outputs.get(name); },
    geom(name = 'Position') { return nt.nodes.new('ShaderNodeNewGeometry').outputs.get(name); },
    rand() { return nt.nodes.new('ShaderNodeObjectInfo').outputs.get('Random'); },
    facing(blend = 0.5, normal) { const n = nt.nodes.new('ShaderNodeLayerWeight'); put(n, 'Blend', blend); if (normal) put(n, 'Normal', normal); return n.outputs.get('Facing'); },
    bump(h, strength = 0.5, dist = 0.1) { const n = nt.nodes.new('ShaderNodeBump'); put(n, 'Height', h); put(n, 'Strength', strength); put(n, 'Distance', dist); return n.outputs.get('Normal'); },
    emit(color, strength = 1) { return N.add('ShaderNodeEmission', {}, { Color: col(color), Strength: strength }).outputs[0]; },
    glass0(color = [1, 1, 1, 1]) { return N.add('ShaderNodeBsdfTransparent', {}, { Color: col(color) }).outputs[0]; },
    bsdf(inputs) { const i = {}; for (const k in inputs) i[k] = col(inputs[k]); for (const k of ['Subsurface Radius', 'Normal']) if (inputs[k]) i[k] = inputs[k]; return N.add('ShaderNodeBsdfPrincipled', {}, i).outputs[0]; },
    mixs(f, a, b) { const n = nt.nodes.new('ShaderNodeMixShader'); put(n, 0, f); put(n, 1, a); put(n, 2, b); return n.outputs[0]; },
    adds(a, b) { const n = nt.nodes.new('ShaderNodeAddShader'); put(n, 0, a); put(n, 1, b); return n.outputs[0]; },
    group(tree, inputs = {}) { const n = nt.nodes.new('ShaderNodeGroup'); n.node_tree = tree; for (const k in inputs) put(n, k, inputs[k]); return n; },
    // wraps an opaque shader in the water fog; T is how much of it the water has swallowed
    fog(sh) { return N.group(D.node_groups.get('DeepFog'), { Shader: sh }).outputs.get('Shader'); },
    clear() { return N.group(D.node_groups.get('DeepFog')).outputs.get('Clear'); },
    out(surface, volume) { const n = nt.nodes.new('ShaderNodeOutputMaterial'); if (surface) put(n, 'Surface', surface); if (volume) put(n, 'Volume', volume); return n; },
  };
  for (const [k, op] of Object.entries({ plus: 'ADD', minus: 'SUBTRACT', times: 'MULTIPLY', over: 'DIVIDE', pow: 'POWER', min: 'MINIMUM', max: 'MAXIMUM', gt: 'GREATER_THAN', lt: 'LESS_THAN', mod: 'MODULO' })) N[k] = (a, b) => N.math(op, a, b);
  for (const [k, op] of Object.entries({ abs: 'ABSOLUTE', sin: 'SINE', fract: 'FRACT', floor: 'FLOOR', exp: 'EXPONENT' })) N[k] = (a) => N.math(op, a);
  return N;
}

export function material(name, build, { blend = false, shadow = true, cull = false } = {}) {
  const old = D.materials.get(name); if (old) return old;
  const m = D.materials.new(name);
  m.use_nodes = true;
  m.node_tree.nodes.clear();
  build(dsl(m.node_tree), m);
  m.surface_render_method = blend ? 'BLENDED' : 'DITHERED';
  m.use_transparent_shadow = true;
  m.use_backface_culling = cull;
  return m;
}

// ---------------------------------------------------------------- instancing
// items: [{ p:[x,y,z], r:[rx,ry,rz], s: number|[..], i: index, t: tint 0..1 }]; children of `coll` are the variants (alphabetical)
export function scatter(name, items, coll, { parent = null, target = null } = {}) {
  const me = D.meshes.new(name), n = items.length;
  me.vertices.add(n);
  const co = new Float32Array(n * 3), rot = new Float32Array(n * 3), scl = new Float32Array(n * 3), idx = new Int32Array(n), tint = new Float32Array(n);
  items.forEach((q, k) => {
    const r = q.r ?? [0, 0, 0], s = typeof q.s === 'number' ? [q.s, q.s, q.s] : (q.s ?? [1, 1, 1]);
    for (let a = 0; a < 3; a++) { co[k * 3 + a] = q.p[a]; rot[k * 3 + a] = r[a]; scl[k * 3 + a] = s[a]; }
    idx[k] = q.i ?? 0; tint[k] = q.t ?? 0;
  });
  me.vertices.foreach_set('co', co);
  const mk = (nm, type, key, arr) => me.attributes.new({ name: nm, type, domain: 'POINT' }).data.foreach_set(key, arr);
  mk('rot', 'FLOAT_VECTOR', 'vector', rot); mk('scl', 'FLOAT_VECTOR', 'vector', scl); mk('idx', 'INT', 'value', idx); mk('tint', 'FLOAT', 'value', tint);
  me.update();
  const ob = D.objects.new(name, me);
  (target ?? C.scene.collection).objects.link(ob);
  if (parent) ob.parent = parent;
  const t = D.node_groups.new('Scatter ' + name, 'GeometryNodeTree');
  t.interface.new_socket({ name: 'Geometry', in_out: 'INPUT', socket_type: 'NodeSocketGeometry' });
  t.interface.new_socket({ name: 'Geometry', in_out: 'OUTPUT', socket_type: 'NodeSocketGeometry' });
  const N = t.nodes, L = t.links;
  const gi = N.new('NodeGroupInput'), go = N.new('NodeGroupOutput'), ip = N.new('GeometryNodeInstanceOnPoints'), ci = N.new('GeometryNodeCollectionInfo');
  ci.inputs.get('Collection').default_value = coll; ci.inputs.get('Separate Children').default_value = true; ci.inputs.get('Reset Children').default_value = true;
  const named = (nm, type) => { const a = N.new('GeometryNodeInputNamedAttribute'); a.data_type = type; a.inputs.get('Name').default_value = nm; return a.outputs.get('Attribute'); };
  const e2r = N.new('FunctionNodeEulerToRotation');
  L.new(named('rot', 'FLOAT_VECTOR'), e2r.inputs[0]);
  L.new(gi.outputs[0], ip.inputs.get('Points')); L.new(ci.outputs[0], ip.inputs.get('Instance'));
  ip.inputs.get('Pick Instance').default_value = true;
  L.new(named('idx', 'INT'), ip.inputs.get('Instance Index'));
  L.new(e2r.outputs[0], ip.inputs.get('Rotation')); L.new(named('scl', 'FLOAT_VECTOR'), ip.inputs.get('Scale'));
  L.new(ip.outputs[0], go.inputs[0]);
  const md = ob.modifiers.new('Scatter', 'NODES'); md.node_group = t;
  return ob;
}

// a collection of variants kept out of the render, used as instance sources
export function library(name) {
  const c = D.collections.new(name);
  C.scene.collection.children.link(c);
  const lc = C.view_layer.layer_collection.children.get(name);
  lc.exclude = true;
  return c;
}
export const pad = (i) => String(i).padStart(3, '0');

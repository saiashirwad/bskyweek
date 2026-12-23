// The water itself: scene setup, fog that swallows distance, snow, light shafts, lens and grade.
import bpy from 'bpy';
import { Vector } from 'mathutils';
import { TAU, V, rng, clamp, lerp, fbm, Geo, toObject, dsl, material, scatter, library, pad } from './core.js';
const D = bpy.data, C = bpy.context;

// Light a point source scatters toward the eye along a view ray that stops at distance D (null = open water).
// Closed form of the 1/r^2 integral, so nearer things stay dark against a far glow.
function inscatter(N, lamps, eye, dir, D) {
  let sum = null;
  for (const q of lamps) {
    const L = N.vmath('SUBTRACT', q.pos, eye), b = N.vmath('DOT_PRODUCT', L, dir), soft = q.soft ?? 1;
    const h = N.math('SQRT', N.plus(N.max(N.minus(N.vmath('DOT_PRODUCT', L, L), N.times(b, b)), 0), soft * soft));
    const far = D ? N.math('ARCTANGENT', N.over(N.minus(D, b), h)) : Math.PI / 2;
    let s = N.times(N.over(N.plus(far, N.math('ARCTANGENT', N.over(b, h))), h), q.k);
    if (q.prop) s = N.times(s, N.attr(q.prop, 'VIEW_LAYER').fac);
    const c = N.vmath('SCALE', q.color, undefined, s);
    sum = sum ? N.vmath('ADD', sum, c) : c;
  }
  return sum;
}

// look: { top, mid, low, density, start, glows: [{ dir, color, power }], lamps: [{ pos, color, k, soft, prop }], eye }
export function water(look) {
  const lamps = look.lamps ?? [];
  const g = D.node_groups.new('DeepColor', 'ShaderNodeTree');
  g.interface.new_socket({ name: 'Direction', in_out: 'INPUT', socket_type: 'NodeSocketVector' });
  g.interface.new_socket({ name: 'Color', in_out: 'OUTPUT', socket_type: 'NodeSocketColor' });
  {
    const N = dsl(g), gi = g.nodes.new('NodeGroupInput'), go = g.nodes.new('NodeGroupOutput');
    const dir = N.vmath('NORMALIZE', gi.outputs[0]), z = N.sep(dir)[2];
    let c = N.ramp(N.map(z, -1, 1), [[0, look.low], [0.42, look.low2 ?? look.low], [0.52, look.mid], [0.72, look.high ?? look.top], [1, look.top]], 'EASE');
    // slow murk so the open water never reads as a flat gradient
    const murk = N.map(N.noise(dir, 2.6, 4, 0.55, 0.6).fac, 0.25, 0.75, look.murk?.[0] ?? 0.62, look.murk?.[1] ?? 1.3);
    c = N.vmath('SCALE', c, undefined, murk);
    for (const q of look.glows ?? []) {
      const d = N.pow(N.max(N.vmath('DOT_PRODUCT', dir, V.norm(q.dir)), 0), q.power);
      c = N.vmath('ADD', c, N.vmath('SCALE', q.color, undefined, d));
    }
    nt(g, c, go.inputs[0]);
  }
  const f = D.node_groups.new('DeepFog', 'ShaderNodeTree');
  f.interface.new_socket({ name: 'Shader', in_out: 'INPUT', socket_type: 'NodeSocketShader' });
  f.interface.new_socket({ name: 'Shader', in_out: 'OUTPUT', socket_type: 'NodeSocketShader' });
  f.interface.new_socket({ name: 'Clear', in_out: 'OUTPUT', socket_type: 'NodeSocketFloat' });
  {
    const N = dsl(f), gi = f.nodes.new('NodeGroupInput'), go = f.nodes.new('NodeGroupOutput');
    const dist = f.nodes.new('ShaderNodeCameraData').outputs.get('View Distance');
    const clear = N.exp(N.times(N.max(N.minus(dist, look.start ?? 0), 0), -look.density));
    const dir = N.vmath('SCALE', N.geom('Incoming'), undefined, -1);
    const em = N.emit(N.group(g, { Direction: dir }).outputs[0], 1);
    let sh = N.mixs(clear, em, gi.outputs[0]);
    if (lamps.length) {
      const eye = N.vmath('ADD', N.geom('Position'), N.vmath('SCALE', N.geom('Incoming'), undefined, dist));
      sh = N.adds(sh, N.emit(inscatter(N, lamps, eye, dir, dist), 1));
    }
    nt(f, sh, go.inputs.get('Shader'));
    nt(f, clear, go.inputs.get('Clear'));
  }
  const w = D.worlds.new('Deep'); C.scene.world = w; w.use_nodes = true; w.node_tree.nodes.clear();
  {
    const N = dsl(w.node_tree);
    const dir = N.vmath('NORMALIZE', N.coord('Generated'));
    let c = N.group(g, { Direction: dir }).outputs[0];
    if (lamps.length) {
      // the open water needs the eye too; keyed scene properties keep it true under a moving camera
      ['eye_x', 'eye_y', 'eye_z'].forEach((k, i) => { C.scene[k] = 0.5; C.scene[k] = look.eye[i]; });
      const eye = N.comb(...['eye_x', 'eye_y', 'eye_z'].map((k) => N.attr(k, 'VIEW_LAYER').fac));
      c = N.vmath('ADD', c, inscatter(N, lamps, eye, dir, null));
    }
    const cam = N.add('ShaderNodeLightPath').outputs.get('Is Camera Ray');
    const bg = N.add('ShaderNodeBackground', {}, { Color: c, Strength: 1 }).outputs[0];
    const amb = N.add('ShaderNodeBackground', {}, { Color: c, Strength: look.ambient ?? 1.5 }).outputs[0];
    const o = N.add('ShaderNodeOutputWorld');
    N.put(o, 'Surface', N.mixs(cam, amb, bg));
  }
  function nt(tree, a, b) { tree.links.new(a, b); }
}

export function setup({ width = 1920, height = 1080, fps = 30, samples = 64, exposure = 0, look = 'AgX - Medium High Contrast', gi = true, volEnd = 120 } = {}) {
  const s = C.scene, e = s.eevee, r = s.render;
  r.engine = 'BLENDER_EEVEE'; r.resolution_x = width; r.resolution_y = height; r.resolution_percentage = 100; r.fps = fps;
  e.taa_render_samples = samples;
  e.use_raytracing = gi; e.ray_tracing_method = 'SCREEN';
  e.use_fast_gi = true; e.fast_gi_method = 'GLOBAL_ILLUMINATION'; e.fast_gi_resolution = '2'; e.fast_gi_distance = 0; e.fast_gi_ray_count = 2; e.fast_gi_step_count = 8;
  e.volumetric_tile_size = '4'; e.volumetric_samples = 96; e.use_volume_custom_range = true; e.volumetric_start = 0.3; e.volumetric_end = volEnd; e.volumetric_sample_distribution = 0.6;
  e.use_volumetric_shadows = false; e.shadow_pool_size = '1024'; e.shadow_ray_count = 1; e.light_threshold = 0.005;
  s.view_settings.view_transform = 'AgX'; s.view_settings.look = look; s.view_settings.exposure = exposure;
  r.film_transparent = false;
}

export function camera({ from, to, lens = 35, focus = null, fstop = 2.8, roll = 0, clip = 2000 }) {
  const c = D.cameras.new('Cam'), ob = D.objects.new('Cam', c);
  C.scene.collection.objects.link(ob); C.scene.camera = ob;
  c.lens = lens; c.clip_start = 0.05; c.clip_end = clip;
  ob.location = from;
  const q = Vector(to).sub(Vector(from)).to_track_quat('-Z', 'Y').to_euler();
  ob.rotation_euler = q;
  if (roll) ob.rotation_euler[2] += 0; // roll is applied by the caller through delta_rotation
  if (roll) ob.delta_rotation_euler = [0, 0, 0];
  if (focus !== null) { c.dof.use_dof = true; c.dof.focus_distance = focus; c.dof.aperture_fstop = fstop; c.dof.aperture_blades = 0; }
  return ob;
}

export function light(type, name, loc, { color = [1, 1, 1], energy = 100, size = 0.5, to = null, angle = 40, blend = 0.6, vol = 1, spec = 1, shadow = true, range = null } = {}) {
  const l = D.lights.new(name, type), ob = D.objects.new(name, l);
  C.scene.collection.objects.link(ob);
  ob.location = loc; l.color = color; l.energy = energy; l.use_shadow = shadow; l.volume_factor = vol; l.specular_factor = spec;
  if (type === 'SUN') l.angle = size; else if (type === 'AREA') l.size = size; else l.shadow_soft_size = size;
  if (type === 'SPOT') { l.spot_size = angle * Math.PI / 180; l.spot_blend = blend; }
  if (to) ob.rotation_euler = Vector(to).sub(Vector(loc)).to_track_quat('-Z', 'Y').to_euler();
  if (range) { l.use_custom_distance = true; l.cutoff_distance = range; }
  return ob;
}

// scattering haze in a box, so real lights get halos and beams
export async function haze(center, size, density = 0.004, color = [0.6, 0.85, 1], aniso = 0.35) {
  const g = new Geo(); g.box(...center, ...size);
  const m = material('Haze', (N) => {
    const pos = N.geom('Position');
    const n = N.map(N.noise(pos, 0.12, 3, 0.55).fac, 0.3, 0.75, 0.35, 1.7);
    const v = N.add('ShaderNodeVolumeScatter', {}, { Color: [...color, 1], Density: N.times(n, density), Anisotropy: aniso });
    N.out(null, v.outputs[0]);
  });
  const ob = await toObject(g, 'Haze', { mats: [m], smooth: false });
  ob.display_type = 'WIRE';
  return ob;
}

// drifting particles; box given in world space, denser near the camera reads as depth
export async function snow(name, { center, size, count = 4000, r = [0.004, 0.02], color = [0.7, 0.9, 1], strength = 1.2, seed = 5, keepOut = null, keep = 0.6 }) {
  const lib = library(name + ' lib');
  const m = material(name + ' mat', (N) => {
    const t = N.attr('tint', 'INSTANCER').fac;
    const soft = N.pow(N.minus(1, N.facing(0.5)), 1.5);
    const em = N.emit(color, N.times(N.times(N.map(t, 0, 1, 0.15, strength), soft), N.clear()));
    N.out(N.adds(N.glass0(), em));
  }, { blend: true });
  const R = rng(seed);
  for (let k = 0; k < 3; k++) {
    const g = new Geo();
    g.surf(8, 5, (u, v) => {
      const th = u * TAU, ph = v * Math.PI, s = Math.sin(ph), w = 1 + 0.35 * fbm(Math.cos(th) * s * 1.3 + k * 9, Math.sin(th) * s * 1.3, Math.cos(ph) * 1.3, 2);
      return [Math.cos(th) * s * w * (1 + k * 0.5), Math.sin(th) * s * w, -Math.cos(ph) * w];
    }, { wrapU: true });
    const ob = await toObject(g, name + ' ' + pad(k), { mats: [m], coll: lib });
    ob.visible_shadow = false;
  }
  const items = [];
  while (items.length < count) {
    const p = [0, 1, 2].map((a) => center[a] + (R() - 0.5) * size[a]);
    if (keepOut && V.len(V.sub(p, keepOut)) < keep) continue;
    items.push({ p, r: [R() * TAU, R() * TAU, R() * TAU], s: lerp(r[0], r[1], Math.pow(R(), 5)), i: R.int(0, 2), t: R() });
  }
  const o = scatter(name, items, lib); o.visible_shadow = false;
  return o;
}

// soft additive cone: a beam you can see from the side
export async function beam(name, from, dir, { len = 10, r0 = 0.1, r1 = 2, color = [1, 0.9, 0.7], strength = 1, soft = 2.2, fall = 1.6, parent = null, grain = 0.5, seg = 48 } = {}) {
  const m = material('Beam ' + name, (N) => {
    const d = N.dat();
    const edge = N.pow(N.minus(1, N.facing(0.5)), soft);
    const along = N.times(N.pow(N.minus(1, d.b), fall), N.map(d.b, 0, 0.03));
    const dust = N.map(N.noise(N.geom('Position'), 1.4, 4, 0.6).fac, 0.3, 0.75, 1 - grain, 1 + grain);
    N.out(N.adds(N.glass0(), N.emit(color, N.times(N.times(N.times(edge, along), dust), N.times(N.clear(), strength)))));
  }, { blend: true });
  const g = new Geo();
  g.push(Geo.along(from, dir));
  g.surf(seg, 40, (u, v) => { const r = lerp(r0, r1, v), th = u * TAU; return [Math.cos(th) * r, Math.sin(th) * r, v * len, u, v, 0, 0]; }, { wrapU: true });
  const ob = await toObject(g, 'Beam ' + name, { mats: [m] });
  ob.visible_shadow = false;
  if (parent) ob.parent = parent;
  return ob;
}

// shafts of dim light falling from far above
export async function shafts(name, { center, spread, len, count = 14, r = [1, 4], tilt = [0.2, 0.1], color = [0.3, 0.7, 0.9], strength = 0.2, seed = 3 }) {
  const m = material('Shaft ' + name, (N) => {
    const d = N.dat();
    const edge = N.pow(N.minus(1, N.facing(0.5)), 2.6);
    const along = N.times(N.pow(N.minus(1, d.b), 1.3), N.map(d.b, 0, 0.12));
    const st = N.map(N.noise(N.comb(N.times(d.a, 26), N.times(d.b, 0.7), N.times(d.d, 40)), 1, 2).fac, 0.35, 0.7, 0.25, 1.5);
    N.out(N.adds(N.glass0(), N.emit(color, N.times(N.times(N.times(edge, along), N.times(st, strength)), N.map(N.clear(), 0, 1, 0.25, 1)))));
  }, { blend: true });
  const g = new Geo(), R = rng(seed);
  for (let i = 0; i < count; i++) {
    const p = [center[0] + (R() - 0.5) * spread[0], center[1] + (R() - 0.5) * spread[1], center[2]], q = R();
    const r0 = R.range(...r), L = len * R.range(0.6, 1.1), tx = tilt[0] + (R() - 0.5) * 0.08, ty = tilt[1] + (R() - 0.5) * 0.08;
    g.surf(28, 16, (u, v) => { const th = u * TAU, w = r0 * lerp(0.7, 1.7, v); return [p[0] + Math.cos(th) * w + tx * v * L, p[1] + Math.sin(th) * w + ty * v * L, p[2] - v * L, u, v, 0, q]; }, { wrapU: true });
  }
  const ob = await toObject(g, 'Shaft ' + name, { mats: [m] });
  ob.visible_shadow = false;
  return ob;
}

// lens: bloom, a little dispersion, vignette, grade and grain
export function grade({ bloom = 0.35, bloomSize = 0.6, threshold = 0.8, vignette = 0.55, disperse = 0.012, shadows = [0.96, 1, 1.05], highlights = [1.04, 1, 0.97], sat = 1.08, grain = 0.03 } = {}) {
  const t = D.node_groups.new('Lens', 'CompositorNodeTree');
  t.interface.new_socket({ name: 'Image', in_out: 'OUTPUT', socket_type: 'NodeSocketColor' });
  const N = t.nodes, L = t.links, rl = N.new('CompositorNodeRLayers'), out = N.new('NodeGroupOutput');
  let c = rl.outputs.get('Image');
  const gl = N.new('CompositorNodeGlare');
  gl.inputs.get('Type').default_value = 'Bloom'; gl.inputs.get('Quality').default_value = 'High';
  gl.inputs.get('Threshold').default_value = threshold; gl.inputs.get('Smoothness').default_value = 0.4;
  gl.inputs.get('Strength').default_value = bloom; gl.inputs.get('Size').default_value = bloomSize;
  L.new(c, gl.inputs.get('Image')); c = gl.outputs.get('Image');
  if (disperse) {
    const ld = N.new('CompositorNodeLensdist');
    ld.inputs.get('Dispersion').default_value = disperse; ld.inputs.get('Fit').default_value = true;
    L.new(c, ld.inputs.get('Image')); c = ld.outputs.get('Image');
  }
  const math = (op, a, b) => { const n = N.new('ShaderNodeMath'); n.operation = op; [a, b].forEach((v, i) => { if (v === undefined) return; if (typeof v === 'number') n.inputs[i].default_value = v; else L.new(v, n.inputs[i]); }); return n.outputs[0]; };
  const ic = N.new('CompositorNodeImageCoordinates'); L.new(c, ic.inputs.get('Image'));
  const sx = N.new('ShaderNodeSeparateXYZ'); L.new(ic.outputs.get('Uniform'), sx.inputs[0]);
  const nx = N.new('ShaderNodeSeparateXYZ'); L.new(ic.outputs.get('Normalized'), nx.inputs[0]);
  const dx = math('SUBTRACT', nx.outputs[0], 0.5), dy = math('SUBTRACT', nx.outputs[1], 0.5);
  const d2 = math('ADD', math('MULTIPLY', dx, dx), math('MULTIPLY', math('MULTIPLY', dy, dy), 0.9));
  const vig = math('MAXIMUM', math('SUBTRACT', 1, math('MULTIPLY', d2, vignette * 2.2)), 0.05);
  const mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs.get('Factor').default_value = 1;
  L.new(c, mul.inputs.get('A'));
  const cc = N.new('ShaderNodeCombineXYZ'); for (let i = 0; i < 3; i++) L.new(vig, cc.inputs[i]);
  L.new(cc.outputs[0], mul.inputs.get('B')); c = mul.outputs.get('Result');
  const hs = N.new('CompositorNodeHueSat'); hs.inputs.get('Saturation').default_value = sat; L.new(c, hs.inputs.get('Image')); c = hs.outputs.get('Image');
  L.new(c, out.inputs.get('Image'));
  C.scene.compositing_node_group = t;
  C.scene.render.use_compositing = true;
}

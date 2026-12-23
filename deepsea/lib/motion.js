// Movement for things already placed in a scene. Everything reads scene time, so any frame can render on its own.
import bpy from 'bpy';
import { TAU, clamp, lerp, smooth } from './core.js';
const D = bpy.data, C = bpy.context;

// ---- small geometry-node builder over an existing Scatter tree
function open(ob) {
  const t = ob.modifiers.get('Scatter').node_group, N = t.nodes, L = t.links;
  const ip = Array.from(N).find((n) => n.bl_idname === 'GeometryNodeInstanceOnPoints');
  const put = (n, k, v) => { if (v === undefined || v === null) return; const s = typeof k === 'number' ? n.inputs[k] : n.inputs.get(k); if (typeof v === 'object' && !Array.isArray(v)) L.new(v, s); else s.default_value = v; };
  const add = (type, props = {}, ins = {}) => { const n = N.new(type); for (const k in props) n[k] = props[k]; for (const k in ins) put(n, isNaN(k) ? k : +k, ins[k]); return n; };
  const m = (op, a, b, c) => add('ShaderNodeMath', { operation: op }, { 0: a, 1: b, 2: c }).outputs[0];
  const vm = (op, a, b, s) => { const n = add('ShaderNodeVectorMath', { operation: op }, { 0: a, 1: b }); if (s !== undefined) put(n, 'Scale', s); return n.outputs.get('Vector'); };
  const xyz = (x = 0, y = 0, z = 0) => add('ShaderNodeCombineXYZ', {}, { 0: x, 1: y, 2: z }).outputs[0];
  const attr = (name, type = 'FLOAT') => add('GeometryNodeInputNamedAttribute', { data_type: type }, { Name: name }).outputs.get('Attribute');
  const time = N.new('GeometryNodeInputSceneTime').outputs.get('Seconds'), pos = N.new('GeometryNodeInputPosition').outputs[0];
  const noise = (v, w, scale = 1) => { const n = add('ShaderNodeTexNoise', { noise_dimensions: '4D' }, { Vector: v, W: w, Scale: scale, Detail: 1 }); return vm('SUBTRACT', n.outputs.get('Color'), [0.5, 0.5, 0.5]); };
  const from = (socket) => socket.links[0].from_socket;
  // move points before they are instanced
  const place = (position) => { const sp = add('GeometryNodeSetPosition'), src = from(ip.inputs.get('Points')); L.new(src, sp.inputs.get('Geometry')); L.new(position, sp.inputs.get('Position')); L.new(sp.outputs[0], ip.inputs.get('Points')); };
  const scale = (f) => { const s = ip.inputs.get('Scale'), old = from(s); L.new(f(old), s); };
  const turn = (euler) => { const s = ip.inputs.get('Rotation'), old = from(s), e = add('FunctionNodeEulerToRotation', {}, { 0: euler }), r = add('FunctionNodeRotateRotation', { rotation_space: 'LOCAL' }); L.new(old, r.inputs[0]); L.new(e.outputs[0], r.inputs[1]); L.new(r.outputs[0], s); };
  const index = (f) => { const s = ip.inputs.get('Instance Index'), old = from(s); L.new(f(old), s); };
  return { add, m, vm, xyz, attr, time, pos, noise, place, scale, turn, index, put };
}

// particles sink and wander, wrapping inside their box so density never changes
export function driftSnow(ob, { center, size, vel = [0.12, 0.05, -0.1], wander = 0.5 }) {
  const G = open(ob), lo = center.map((c, i) => c - size[i] / 2);
  const p = G.vm('ADD', G.pos, G.vm('SCALE', vel, undefined, G.time)), rel = G.vm('SUBTRACT', p, lo);
  const wrapped = G.vm('ADD', G.vm('MODULO', G.vm('ADD', G.vm('MODULO', rel, size), size), size), lo);
  G.place(G.vm('ADD', wrapped, G.vm('SCALE', G.noise(G.pos, G.m('MULTIPLY', G.time, 0.12), 0.35), undefined, wander)));
}
// jellyfish: a quick squeeze, a long glide, always rising a little
export function pulseJellies(ob, { rise = 0.35, rate = 0.42, sway = 0.8, wrap = null } = {}) {
  const G = open(ob), ph = G.m('MULTIPLY', G.attr('tint'), 40), cyc = G.m('FRACT', G.m('ADD', G.m('MULTIPLY', G.time, rate), ph));
  const squeeze = G.m('POWER', G.m('SINE', G.m('MULTIPLY', G.m('POWER', cyc, 0.55), Math.PI)), 1.6);
  G.scale((s) => G.vm('MULTIPLY', s, G.xyz(G.m('SUBTRACT', 1.06, G.m('MULTIPLY', squeeze, 0.2)), G.m('SUBTRACT', 1.06, G.m('MULTIPLY', squeeze, 0.2)), G.m('ADD', 0.96, G.m('MULTIPLY', squeeze, 0.14)))));
  let up = G.m('ADD', G.m('MULTIPLY', G.time, rise), G.m('MULTIPLY', G.m('SUBTRACT', squeeze, 0.5), 0.18));
  let p = G.vm('ADD', G.pos, G.vm('ADD', G.xyz(0, 0, up), G.vm('SCALE', G.noise(G.pos, G.m('MULTIPLY', G.time, 0.1), 0.05), undefined, sway)));
  if (wrap) { const s = G.add('ShaderNodeSeparateXYZ', {}, { 0: p }), h = wrap[1] - wrap[0]; p = G.xyz(s.outputs[0], s.outputs[1], G.m('ADD', G.m('FLOORED_MODULO', G.m('SUBTRACT', s.outputs[2], wrap[0]), h), wrap[0])); }
  G.place(p);
}
// fish: flip through the three bent poses to swim, jitter inside the school
export function swimFish(ob, { hz = 5, wander = 0.7, poses = 3 } = {}) {
  const G = open(ob), ph = G.m('MULTIPLY', G.attr('tint'), 17);
  G.index(() => { const s = G.m('SINE', G.m('MULTIPLY', G.m('ADD', G.m('MULTIPLY', G.time, hz), ph), TAU)); return G.m('ROUND', G.m('ADD', G.m('MULTIPLY', s, (poses - 1) / 2), (poses - 1) / 2)); });
  G.place(G.vm('ADD', G.pos, G.vm('SCALE', G.noise(G.pos, G.m('MULTIPLY', G.time, 0.35), 0.4), undefined, wander)));
}
// anything rooted leans back and forth in the same slow current
export function swayPlants(ob, { amount = 0.08, rate = 0.55, wave = 0.09 } = {}) {
  const G = open(ob), s = G.add('ShaderNodeSeparateXYZ', {}, { 0: G.pos }), ph = G.m('ADD', G.m('MULTIPLY', s.outputs[0], wave), G.m('MULTIPLY', s.outputs[1], wave * 0.7)), t = G.m('MULTIPLY', G.time, rate * TAU / 4);
  G.turn(G.xyz(G.m('MULTIPLY', G.m('SINE', G.m('ADD', t, ph)), amount), G.m('MULTIPLY', G.m('SINE', G.m('ADD', G.m('MULTIPLY', t, 1.37), G.m('MULTIPLY', ph, 1.7))), amount * 0.6), 0));
}

// ---- keys
export function keys(target, path, pairs, { index = -1, ease = 'BEZIER' } = {}) {
  const id = target.id_data ?? target;
  if (!id.animation_data) id.animation_data_create();
  if (!id.animation_data.action) id.animation_data.action = D.actions.new(id.name + ' motion');
  const fc = id.animation_data.action.fcurve_ensure_for_datablock(id, path, index >= 0 ? { index } : {});
  fc.keyframe_points.add(pairs.length);
  fc.keyframe_points.foreach_set('co', new Float32Array(pairs.flat()));
  if (ease !== 'BEZIER') for (let i = 0; i < pairs.length; i++) fc.keyframe_points[i].interpolation = ease;
  fc.update();
  return fc;
}
// sample a path fn(t 0..1, frame) -> [x, y, z] on every nth frame
export function travel(ob, f0, f1, fn, { path = 'location', step = 4 } = {}) {
  const ax = [[], [], []];
  for (let f = f0; f <= f1 + step - 1; f += step) { const g = Math.min(f, f1), v = fn((g - f0) / (f1 - f0), g); for (let i = 0; i < 3; i++) ax[i].push([g, v[i]]); if (g === f1) break; }
  ax.forEach((p, i) => keys(ob, path, p, { index: i }));
}
// camera that keeps looking at a moving target; also keeps the water shader's eye in step
export function flyCamera(cam, f0, f1, eye, aim, { step = 2, roll = () => 0 } = {}) {
  const { Vector, Euler } = globalThis; const L = [[], [], []], R = [[], [], []]; let prev = null;
  for (let f = f0; f <= f1; f += step) {
    const t = (f - f0) / (f1 - f0), e = eye(t), a = aim(t), q = Vector(a).sub(Vector(e)).to_track_quat('-Z', 'Y').to_euler();
    const r = [q[0], q[1] + roll(t), q[2]]; if (prev) for (let i = 0; i < 3; i++) { while (r[i] - prev[i] > Math.PI) r[i] -= TAU; while (r[i] - prev[i] < -Math.PI) r[i] += TAU; } prev = r;
    for (let i = 0; i < 3; i++) { L[i].push([f, e[i]]); R[i].push([f, r[i]]); }
  }
  for (let i = 0; i < 3; i++) { keys(cam, 'location', L[i], { index: i }); keys(cam, 'rotation_euler', R[i], { index: i }); }
  const sc = C.scene; ['eye_x', 'eye_y', 'eye_z'].forEach((k, i) => { if (sc[k] === undefined || sc[k] === null) sc[k] = 0.5; keys(sc, `["${k}"]`, L[i]); });
}

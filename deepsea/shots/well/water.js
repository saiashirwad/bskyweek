// Water for the Well: cold ink at the rim, molten gold at the bottom. Fog colour follows depth, so it holds under a moving camera.
// Makes the same node groups as sea.js water(): DeepColor and DeepFog.
import bpy from 'bpy';
import { occlusion } from './transit.js';
import { dsl } from 'core.js';
const D = bpy.data, C = bpy.context;

export function wellWater({ depth, density = 0.0034, start = 20, cold, amp = [1.45, 1.05, 0.6], fall = [80, 66, 46], lamps = [], ambientUp = [0.02, 0.09, 0.11], ambientDown = [0.03, 0.02, 0.012], ambient = 1 }) {
  const g = D.node_groups.new('DeepColor', 'ShaderNodeTree');
  g.interface.new_socket({ name: 'Direction', in_out: 'INPUT', socket_type: 'NodeSocketVector' });
  g.interface.new_socket({ name: 'Color', in_out: 'OUTPUT', socket_type: 'NodeSocketColor' });
  {
    const N = dsl(g), gi = g.nodes.new('NodeGroupInput'), go = g.nodes.new('NodeGroupOutput');
    const z = N.sep(N.vmath('NORMALIZE', gi.outputs[0]))[2];
    g.links.new(N.mixc(N.map(z, -0.7, 0.8), ambientDown, ambientUp), go.inputs[0]);
  }
  const f = D.node_groups.new('DeepFog', 'ShaderNodeTree');
  f.interface.new_socket({ name: 'Shader', in_out: 'INPUT', socket_type: 'NodeSocketShader' });
  f.interface.new_socket({ name: 'Shader', in_out: 'OUTPUT', socket_type: 'NodeSocketShader' });
  f.interface.new_socket({ name: 'Clear', in_out: 'OUTPUT', socket_type: 'NodeSocketFloat' });
  {
    const N = dsl(f), gi = f.nodes.new('NodeGroupInput'), go = f.nodes.new('NodeGroupOutput');
    const dist = f.nodes.new('ShaderNodeCameraData').outputs.get('View Distance'), pos = N.geom('Position'), inc = N.geom('Incoming');
    const clear = N.exp(N.times(N.max(N.minus(dist, start), 0), -density));
    const eye = N.vmath('ADD', pos, N.vmath('SCALE', inc, undefined, dist)), zp = N.sep(pos)[2], ze = N.sep(eye)[2];
    const zc = N.plus(N.times(zp, 0.7), N.times(ze, 0.3)), h = N.max(N.plus(N.plus(N.times(zp, 0.94), N.times(ze, 0.06)), depth), 0);
    const murk = N.map(N.noise(pos, 0.011, 4, 0.55, 0.5).fac, 0.3, 0.7, 0.6, 1.35);
    const day=N.times(N.minus(1,occlusion(N,pos)),N.attr('openSea','VIEW_LAYER').fac);
    const teal = N.vmath('SCALE', N.ramp(N.map(zc, 0, -depth), cold, 'EASE'), undefined, N.times(murk,day));
    const gold = N.comb(...[0, 1, 2].map((i) => N.times(N.exp(N.over(h, -fall[i])), amp[i])));
    let sh = N.mixs(clear, N.emit(N.vmath('ADD', teal, gold), 1), gi.outputs[0]);
    const dir = N.vmath('SCALE', inc, undefined, -1);
    let sum = null;
    for (const q of lamps) { // closed form of the 1/r^2 glow along the view ray, faded with distance
      const L = N.vmath('SUBTRACT', q.pos, eye), b = N.vmath('DOT_PRODUCT', L, dir);
      const hh = N.math('SQRT', N.plus(N.max(N.minus(N.vmath('DOT_PRODUCT', L, L), N.times(b, b)), 0), q.soft * q.soft));
      const s = N.times(N.over(N.plus(N.math('ARCTANGENT', N.over(N.minus(dist, b), hh)), N.math('ARCTANGENT', N.over(b, hh))), hh), q.k);
      const c = N.vmath('SCALE', q.color, undefined, s); sum = sum ? N.vmath('ADD', sum, c) : c;
    }
    if (sum) sh = N.adds(sh, N.emit(sum, 1));
    f.links.new(sh, go.inputs.get('Shader')); f.links.new(clear, go.inputs.get('Clear'));
  }
  const w = D.worlds.new('Deep'); C.scene.world = w; w.use_nodes = true; w.node_tree.nodes.clear();
  const N = dsl(w.node_tree), c = N.group(g, { Direction: N.vmath('NORMALIZE', N.coord('Generated')) }).outputs[0];
  N.put(N.add('ShaderNodeOutputWorld'), 'Surface', N.add('ShaderNodeBackground', {}, { Color: c, Strength: ambient }).outputs[0]);
}

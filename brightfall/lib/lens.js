// The lens every shot shares, so the four cut together. Call grade() once per scene.
import bpy from 'bpy';
const D = bpy.data, C = bpy.context;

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

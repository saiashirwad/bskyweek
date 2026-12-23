// Runs on the live avenue scene. Before the gate wakes, its opening shows dark open water instead of an unlit disc.
import { dsl } from './core.js';

const nt = D.materials.get('Beyond').node_tree, node = (type) => Array.from(nt.nodes).find((n) => n.bl_idname === type);
nt.links.remove(node('ShaderNodeOutputMaterial').inputs.get('Surface').links[0]);
const N = dsl(nt), lit = node('ShaderNodeEmission').outputs[0];
const water = N.fog(N.bsdf({ 'Base Color': [0.003, 0.005, 0.007], Roughness: 1 }));
const awake = N.map(N.attr('portal', 'VIEW_LAYER').fac, 0, 0.45, 0, 1, 'SMOOTHSTEP');
nt.links.new(N.mixs(awake, water, lit), node('ShaderNodeOutputMaterial').inputs.get('Surface'));

await ba.session.save({ path: `${params.root}/concepts/avenue_v2.blend` });
const out = [];
for (const frame of [100, 215]) {
  C.scene.frame_set(frame);
  const f = await ba.render.frame({ path: `${params.root}/shots/avenue/portal_${frame}.png`, frame, width: 960, height: 540, samples: 16 });
  out.push([frame, f.stats.mean_luma, Math.round(f.render_ms)]);
}
return out;

// Carves the Carrier into assets/carrier_ray.blend and renders clay views of it.
import { material } from './core.js';
import { setup, camera, light } from './sea.js';
import { buildRay, rayExtras, beatKeys, K } from './carrier_ray.js';
import { Vector } from 'mathutils';
const { root, h = 0.06, still } = params, T = Date.now();
await ba.session.reset({ width: 1280, height: 720, fps: 30 });
setup({ width: 1280, height: 720, samples: 24, gi: false });
const ob = await buildRay('carrier_ray', h, []), ex = await rayExtras('carrier_extras', []);
await ba.session.save({ path: `${root}/assets/carrier_ray.blend` });
const secs = (Date.now() - T) / 1000;
const clay = material('Clay', (N) => { const a = N.sep(N.attr('cav').color), d = N.dat(); N.out(N.adds(N.bsdf({ 'Base Color': N.mixc(a[1], [0.12, 0.13, 0.13], [0.5, 0.5, 0.47]), Roughness: 0.55 }), N.emit([0.1, 0.5, 0.6], N.times(d.d, 0.5)))); });
const dk = material('Dk', (N) => N.out(N.bsdf({ 'Base Color': [0.01, 0.01, 0.01], Roughness: 0.1 })));
ob.data.materials.append(clay); ex.data.materials.append(clay); ex.data.materials.append(dk); beatKeys(ob, params.phase ?? 0.6);
light('SUN', 'k', [0, 0, 0], { energy: 3.2, size: 0.05 }).rotation_euler = [-0.75, 0.5, 0];
light('SUN', 'f', [0, 0, 0], { energy: 0.7, size: 0.5, color: [0.6, 0.75, 1] }).rotation_euler = [-1.4, -0.7, 0];
const cam = camera({ from: [0, 100, 0], to: [0, 0, 0], lens: 28, clip: 3000 }), out = [];
for (const [i, [f, t, l]] of [[[-95, 175, 8], [-15, 0, 0], 26], [[-45, 125, 2], [-3, 45, -2], 35], [[0, 160, -20], [0, 40, -3], 35], [[-10, 20, 330], [0, -10, 0], 34]].entries()) {
  cam.location = f; cam.data.lens = l; cam.rotation_euler = Vector(t).sub(Vector(f)).to_track_quat('-Z', 'Y').to_euler();
  const p = still.replace('.png', `_${i}.png`); await ba.render.frame({ path: p }); out.push(p);
}
await ba.render.contact_sheet({ path: still, images: out, cols: 2, tile_width: 960 });
return { secs, verts: ob.data.vertices.length };

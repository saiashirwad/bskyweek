// Clay previews of the Sleeper. params: { dir, ply: [..], out, views: [[from, to, lens], ...], sun }
import { material } from './core.js';
import { setup, camera, light } from './sea.js';
import { Vector } from 'mathutils';
const { ply, out, w = 900, h = 1000, views, key = [-0.9, -0.5, 0.35], tag = 0, saveTo = null } = params;
await ba.session.reset({ width: w, height: h, fps: 30 });
setup({ width: w, height: h, samples: 24, gi: false, look: 'AgX - Medium High Contrast' });
const A = (N, n) => N.attr(n).fac;
const clay = material('Clay', (N) => { const c = N.times(N.map(A(N, 'da'), 0, 1, 0.35, 1), N.map(A(N, 'db'), 0, 1, 0.3, 1)); N.out(N.adds(N.bsdf({ 'Base Color': N.mixc(c, [0.03, 0.035, 0.04], [0.42, 0.42, 0.4]), Roughness: 0.75 }), N.emit([1, 0.6, 0.2], N.times(A(N, 'dd'), tag)))); });
let n = 0;
for (const p of ply) { bpy.ops.wm.ply_import({ filepath: p, forward_axis: 'Y', up_axis: 'Z', import_attributes: true }); const o = C.view_layer.objects.active; o.data.materials.clear(); o.data.materials.append(clay); o.data.polygons.foreach_set('use_smooth', new Uint8Array(o.data.polygons.length).fill(1)); o.data.update(); n += o.data.vertices.length; }
const sun = (nm, d, e, c, s) => { light('SUN', nm, [0, 0, 0], { energy: e, size: s, color: c }).rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); };
sun('k', key.map((v) => v), 3.4, [1, 0.95, 0.88], 0.06); sun('f', [0.8, -0.5, 0.2], 0.35, [0.5, 0.75, 1], 0.5); sun('t', [0, 0.2, -1], 0.5, [0.6, 0.85, 1], 0.5);
const cam = camera({ from: [0, 5, 0], to: [0, 0, 0], lens: 50 }); const files = [];
for (let i = 0; i < views.length; i++) { const [f, t, l] = views[i]; cam.location = f; cam.data.lens = l; cam.rotation_euler = Vector(t).sub(Vector(f)).to_track_quat('-Z', 'Y').to_euler(); C.view_layer.update(); const p = out.replace('.png', `_${i}.png`); await ba.render.frame({ path: p }); files.push(p); }
if (files.length > 1) await ba.render.contact_sheet({ path: out, images: files, cols: files.length, tile_width: w, tile_height: h, gutter: 4, label_position: 'none' });
return { n, files };

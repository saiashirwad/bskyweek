// Runs on the live avenue scene (built by concepts/avenue_v2.js) before its frames are rendered.
import { fbm, smooth } from './core.js';

// suspended matter: smaller, dimmer and in drifts, so it stops reading as a starfield
const me = D.objects.get('Snow').data, n = me.vertices.length;
const co = new Float32Array(n * 3), scl = new Float32Array(n * 3), tint = new Float32Array(n);
me.vertices.foreach_get('co', co);
const S = me.attributes.get('scl').data, T = me.attributes.get('tint').data;
S.foreach_get('vector', scl); T.foreach_get('value', tint);
for (let i = 0; i < n; i++) {
  const k = 0.5 * smooth(-0.14, 0.2, fbm(co[i * 3] * 0.07, co[i * 3 + 1] * 0.07, co[i * 3 + 2] * 0.09, 3));
  for (let a = 0; a < 3; a++) scl[i * 3 + a] *= k;
  tint[i] = 0.6 * tint[i] * tint[i];
}
S.foreach_set('vector', scl); T.foreach_set('value', tint); me.update();

D.objects.get('Drifters').hide_render = true;

const s = C.scene;
s.render.resolution_x = 1280; s.render.resolution_y = 720; s.render.fps = 24;
await ba.session.save({ path: `${params.root}/concepts/avenue_v2.blend` });
return { flakes: n, range: [s.frame_start, s.frame_end], camera: s.camera.name };

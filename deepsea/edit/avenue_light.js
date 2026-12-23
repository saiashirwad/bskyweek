// Runs on the live avenue scene before a video render. Distant Wardens get lighter meshes and distant lamps
// stop casting shadows; neither is visible from the camera, and together they were most of the frame time.
const made = {}, count = (me) => me.polygons.length;
const lighter = (src, ratio) => {
  const key = `${src.name} x${ratio}`;
  if (made[key]) return made[key];
  const tmp = D.objects.new('Lighten', src); C.scene.collection.objects.link(tmp);
  const mod = tmp.modifiers.new('Decimate', 'DECIMATE'); mod.ratio = ratio;
  C.view_layer.update();
  const me = D.meshes.new_from_object(tmp.evaluated_get(C.evaluated_depsgraph_get())); me.name = key;
  D.objects.remove(tmp);
  return (made[key] = me);
};

let before = 0, after = 0, lamps = 0;
for (const o of Array.from(D.objects)) {
  const y = o.location[1];
  if (/^Warden \d+$/.test(o.name)) {
    before += count(o.data);
    if (y > 20) o.data = lighter(o.data, y > 80 ? 0.1 : 0.3);
    after += count(o.data);
  } else if (/^Lamp \d+$/.test(o.name) && y > 120) { o.data.use_shadow = false; lamps++; }
}
C.scene.eevee.volumetric_tile_size = '8'; C.scene.eevee.volumetric_samples = 64;
await ba.session.save({ path: `${params.root}/concepts/avenue_video.blend` });

const ms = [];
for (const frame of [150, 151, 288]) {
  C.scene.frame_set(frame);
  const f = await ba.render.frame({ path: `${params.root}/shots/avenue/light_${frame}.png`, frame, width: 1280, height: 720, samples: 24 });
  ms.push([frame, Math.round(f.render_ms), f.stats.mean_luma]);
}
return { wardenFaces: [before, after], shadowlessLamps: lamps, meshes: Object.keys(made), ms };

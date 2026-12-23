const sc=C.scene,cam=sc.camera;
sc.frame_set(1);C.view_layer.update();
const result={health:await ba.scene.validate({}),size:[sc.render.resolution_x,sc.render.resolution_y,sc.render.resolution_percentage],
  frames:[sc.frame_start,sc.frame_end,sc.frame_step,sc.render.fps],samples:sc.eevee.taa_render_samples,
  border:[sc.eevee.use_overscan,sc.eevee.overscan_size],
  external:Array.from(D.libraries).map(l=>l.filepath),
  still:[cam.location.toArray(),cam.data.lens,cam.data.shift_x,cam.data.shift_y],
  output:sc.render.filepath};
if(!result.health.ok||result.samples!==16||!result.border[0]||result.border[1]!==4)throw Error(JSON.stringify(result));
return result;

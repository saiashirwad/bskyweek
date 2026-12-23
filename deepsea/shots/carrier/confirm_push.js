await ba.session.open({path:params.dir+'/closer_final.blend'});
let sc=C.scene;
return [sc.camera.name,sc.eevee.use_overscan,sc.eevee.taa_render_samples,sc.render.fps,sc.frame_start,sc.frame_end,sc.render.resolution_x,sc.render.resolution_y];

const {dir}=params,sc=C.scene;
sc.frame_set(133);sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;sc.eevee.taa_render_samples=16;
sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.render.resolution_percentage=100;
sc.frame_start=1;sc.frame_end=240;sc.render.fps=24;sc.frame_step=1;
const original=D.objects.get('Pectoral').rotation_euler.toArray();
await ba.session.save({path:dir+'/scene.blend'});
await ba.session.open({path:dir+'/scene.blend'});
const a=C.scene;a.frame_set(133);
return {ok:await ba.scene.validate({}),overscan:a.eevee.use_overscan,border:a.eevee.overscan_size,samples:a.eevee.taa_render_samples,duration:a.frame_end,rate:a.render.fps,size:[a.render.resolution_x,a.render.resolution_y],camera:a.camera.data.lens,fin:D.objects.get('Pectoral').rotation_euler.toArray(),original};

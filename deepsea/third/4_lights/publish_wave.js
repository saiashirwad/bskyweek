const {dir}=params;
await ba.session.open({path:dir+'/../6_alive/wave.blend'});
const sc=C.scene;sc.frame_set(1);C.view_layer.update();
const v=await ba.scene.validate({});
if(!v.ok||sc.render.resolution_x!==1920||sc.render.resolution_y!==804||sc.frame_end!==264)throw Error(JSON.stringify(v));
await ba.session.save({path:dir+'/../final/6.blend'});
return {v,frames:sc.frame_end,samples:sc.eevee.taa_render_samples};

const s=C.scene;
s.frame_set(361);C.view_layer.update();
s.render.resolution_x=1920;s.render.resolution_y=804;s.render.resolution_percentage=100;
s.eevee.taa_render_samples=16;s.render.image_settings.file_format='PNG';
const validation=await ba.scene.validate({});
if(!validation.ok)throw Error(JSON.stringify(validation));
await ba.session.save({path:params.root+'/second/final/5.blend'});
return {validation,frameRange:[s.frame_start,s.frame_end],fps:s.render.fps};

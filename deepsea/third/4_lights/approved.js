const {dir,shot}=params;
const fold=({2:'2_mountain',3:'3_city',4:'4_lights'})[shot];
await ba.session.open({path:dir+'/../'+fold+'/stage.blend'});
const s=C.scene;s.frame_set(1);C.view_layer.update();
if(s.frame_end!==({2:264,3:384,4:360})[shot])throw Error('Frame range');
s.render.resolution_x=1920;s.render.resolution_y=804;s.render.resolution_percentage=100;s.eevee.use_overscan=true;s.eevee.overscan_size=4;s.eevee.taa_render_samples=16;
const v=await ba.scene.validate({});if(!v.ok)throw Error(JSON.stringify(v));
await ba.session.save({path:dir+'/../final/'+shot+'.blend'});
return {v,frames:s.frame_end};

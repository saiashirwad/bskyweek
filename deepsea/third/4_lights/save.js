const {dir,shot,go=false,frame=1}=params,scene=C.scene;
const fold=({2:'2_mountain',3:'3_city',4:'4_lights'})[shot];
const out=dir+'/../'+(go?'final/'+shot:fold+'/stage')+'.blend';
scene.frame_set(frame);C.view_layer.update();scene.render.resolution_x=1920;scene.render.resolution_y=804;scene.render.resolution_percentage=100;scene.eevee.taa_render_samples=8;
const test=await ba.scene.validate({});
if(!test.ok)throw Error(JSON.stringify(test));
await ba.session.save({path:out});
return {out,first:scene.frame_start,last:scene.frame_end,test};

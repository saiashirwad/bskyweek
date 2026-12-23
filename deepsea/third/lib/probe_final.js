const sc=C.scene;
sc.render.resolution_x=1920;sc.render.resolution_y=804;sc.render.resolution_percentage=100;
sc.eevee.taa_render_samples=params.samples??8;
sc.frame_set(params.frame);C.view_layer.update();
const validate=await ba.scene.validate({});
if(params.save)await ba.session.save({path:params.root+'/third/final/'+params.shot+'.blend'});
else if(params.temp)await ba.session.save({path:params.dir+'/'+params.temp+'.blend'});
return {validate,size:[sc.render.resolution_x,sc.render.resolution_y],end:sc.frame_end};

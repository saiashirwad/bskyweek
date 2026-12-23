const {dir,frame,id,width=960,samples=9}=params;
if(params.source)await ba.session.open({path:dir+'/animal_'+params.source+'.blend'});
const sc=C.scene;
sc.frame_set(frame);C.view_layer.update();
const f=await ba.render.frame({path:dir+'/animal_'+id+'.png',width,height:width*9/16,samples});
return {ms:f.render_ms,luma:f.stats.mean_luma,frame,eye:sc.camera.location.toArray(),haze:sc['haze_density']};

const {dir,id,frame=133,width=960,samples=9,prefix='wave_'}=params;
if(params.source)await ba.session.open({path:dir+'/'+params.source+'.blend'});
const sc=C.scene;sc.frame_set(frame);C.view_layer.update();
const f=await ba.render.frame({path:dir+'/'+prefix+id+'.png',width,height:width*9/16,samples});
return {frame,ms:f.render_ms,luma:f.stats.mean_luma,cam:sc.camera.location.toArray(),body:D.objects.get('Carrier').location.toArray(),exposure:sc.view_settings.exposure};

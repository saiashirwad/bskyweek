await ba.session.open({path:params.dir+'/scene.blend'});
const sc=C.scene;
const result={check:await ba.scene.validate({}),frame:sc.frame_current,end:sc.frame_end,cam:sc.camera.location.toArray(),lens:sc.camera.data.lens,size:[sc.render.resolution_x,sc.render.resolution_y],paint:D.objects.get('vessel').data.materials[0].name,body:D.objects.get('Ridge').dimensions.toArray(),city:D.objects.get('Tradesmen').data.vertices.length,warden:D.objects.get('Keeper').dimensions.toArray(),actions:Array.from(D.actions).length};
if(!result.check.ok)throw Error(JSON.stringify(result));
return result;

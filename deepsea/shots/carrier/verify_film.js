await ba.session.open({path:params.dir+'/scene.blend'});
const sc=C.scene,b=D.objects.get('leviathan'),v=D.objects.get('vessel');
const data={camera:sc.camera.name,frames:[sc.frame_start,sc.frame_end],fps:sc.render.fps,size:[sc.render.resolution_x,sc.render.resolution_y],overscan:sc.eevee.use_overscan,padding:sc.eevee.overscan_size,samples:sc.eevee.taa_render_samples,paint:v.data.materials[0].name,hide:b.data.materials[0].name,homes:D.objects.get('Outer streets').data.vertices.length+D.objects.get('Saltmarket').data.vertices.length,checked:await ba.scene.validate({})};
if(!data.overscan||data.samples!==16||data.camera!=='Cam'||!data.checked.ok)throw Error('scene check failed: '+JSON.stringify(data));
return data;

await ba.session.open({path:params.dir+'/scene.blend'});
const sc=C.scene;
return {validation:await ba.scene.validate({}),resolution:[sc.render.resolution_x,sc.render.resolution_y],frames:[sc.frame_start,sc.frame_end],fps:sc.render.fps,samples:sc.eevee.taa_render_samples,keys:Array.from(D.objects.get('leviathan').data.shape_keys.key_blocks).map(k=>[k.name,k.value])};

C.scene.frame_set(973);C.view_layer.update();
const check=await ba.scene.validate({});
if(!check.ok)throw Error(JSON.stringify(check));
await ba.session.save({path:params.dir+'/animal_alien.blend'});
return {check};

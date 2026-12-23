await ba.session.open({path:params.dir+'/shaft.blend'});
await ba.snapshot.save({name:'before_tuck'});
return C.scene.camera.name;

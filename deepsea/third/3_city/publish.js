const s=C.scene;
s.frame_set(1);C.view_layer.update();
const v=await ba.scene.validate({});
if(!v.ok||s.frame_end!==384||!D.filepath.endsWith('/pre_stars.blend'))throw Error(JSON.stringify([v.ok,s.frame_end,D.filepath]));
await ba.session.save({path:params.dir+'/../final/3.blend'});
return {ok:v.ok,path:D.filepath};

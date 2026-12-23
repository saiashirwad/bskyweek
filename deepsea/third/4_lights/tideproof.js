const folder=params.dir+'/../6_alive/',sc=C.scene;
const w=sc.render.resolution_x,h=sc.render.resolution_y,aspect=[w,h];
const scpath=folder+'wave.blend';
sc.frame_set(1);C.view_layer.update();
if(w!==1920||h!==804||sc.frame_end!==264)throw Error('Scene has the wrong size or duration');
await ba.session.save({path:scpath});
for(const name of ['before_wave','wave']){
 await ba.session.open({path:folder+name+'.blend'});
 for(const f of [1,145,217,264]){
  C.scene.frame_set(f);
  await ba.render.frame({path:folder+'look_'+name+'_'+f+'.png',width:640,height:268,samples:5,percentage:100});
 }
}
return aspect;

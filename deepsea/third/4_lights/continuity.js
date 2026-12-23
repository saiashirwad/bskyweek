const dir=params.dir+'/../3_city/';
for(const m of ['before_graze','stage']){
 await ba.session.open({path:dir+m+'.blend'});
 C.scene.eevee.use_overscan=true;C.scene.eevee.overscan_size=4;
 for(const f of [121,337]){
  C.scene.frame_set(f);
  await ba.render.frame({path:dir+'look_'+m+'_'+f+'.png',width:640,height:268,samples:5,percentage:100});
 }
}
return true;

const {dir}=params,folder=dir+'/../6_alive/';
await ba.session.open({path:folder+'wave.blend'});
const sc=C.scene,stats=[];
for(let f=1;f<=264;f+=4){
 sc.frame_set(f);
 const path=dir+'/../test/6/frame_'+String(f).padStart(4,'0')+'.png';
 const t=await ba.render.frame({path,width:640,height:268,samples:5,percentage:100});
 stats.push([f,t.stats.mean_luma,t.render_ms]);
}
return stats;

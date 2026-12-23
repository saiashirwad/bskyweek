await ba.session.open({path:params.dir+'/stage.blend'});
const s=C.scene,stats=[];
s.eevee.use_overscan=true;s.eevee.overscan_size=4;
for(const i of [1,37,77,121,157,193,229,265,305,357]){
 s.frame_set(i);
 const res=await ba.render.frame({path:params.dir+'/look_45_'+i+'.png',width:640,height:268,samples:5,percentage:100});
 stats.push([i,res.stats.mean_luma]);
}
return stats;

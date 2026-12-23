if(params.open)await ba.session.open({path:params.dir+'/'+params.open+'.blend'});
const sc=C.scene, stats=[];
for(let f=params.start??1;f<=(params.end??sc.frame_end);f+=4){
 sc.frame_set(f);
 const r=await ba.render.frame({path:params.root+'/third/test/'+params.shot+'/frame_'+String(f).padStart(4,'0')+'.png',width:640,height:268,samples:params.samples??5});
 stats.push([f,r.stats.mean_luma,r.render_ms]);
}
return stats;

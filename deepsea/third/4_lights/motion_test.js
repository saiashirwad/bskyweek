const {dir,shot,samples=5,first=1}=params;
const fold=({2:'2_mountain',3:'3_city',4:'4_lights'})[shot];
const source=dir+'/../'+fold+'/stage.blend';
await ba.session.open({path:source});
const sc=C.scene,stats=[];
sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;
for(let i=first;i<=Math.min(params.last??sc.frame_end,sc.frame_end);i+=params.step??4){
 sc.frame_set(i);
 const path=dir+'/../test/'+shot+'/frame_'+String(i).padStart(4,'0')+'.png';
 const result=await ba.render.frame({path,width:640,height:268,samples,file_format:'PNG',percentage:100});
 stats.push([i,result.stats.mean_luma,result.render_ms]);
}
return stats;

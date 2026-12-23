const {dir,root,shot}=params;
await ba.session.open({path:dir+'/stage.blend'});
const sc=C.scene,rows=[];
for(let f=1;f<=sc.frame_end;f+=4){
 sc.frame_set(f);
 const path=root+'/third/test/'+shot+'/frame_'+String(f).padStart(4,'0')+'.png';
 const r=await ba.render.frame({path,width:640,height:268,percentage:100,samples:5});
 rows.push([f,r.render_ms,r.stats.mean_luma]);
}
return {length:rows.length,range:[Math.min(...rows.map(x=>x[2])),Math.max(...rows.map(x=>x[2]))],ms:rows.map(x=>x[1]).sort((a,b)=>a-b)[Math.floor(rows.length/2)]};

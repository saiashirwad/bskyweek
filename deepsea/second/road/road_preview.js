const {dir,id,root}=params;
await ba.session.open({path:dir+'/road.blend'});
const times=[],output=params.partial?dir+'/before'+id:root+'/second/rough/4';
for(let f=params.first??1;f<=(params.last??455);f+=2){
 const path=output+'/frame_'+String(f).padStart(4,'0')+'.png';
 if(fs.exists(path))continue;
 C.scene.frame_set(f);
 const r=await ba.render.frame({path,width:640,height:268,samples:5,percentage:100});
 times.push(r.render_ms);
 if(r.stats.is_blank)throw Error('Missing frame '+f);
}
return {count:times.length,median:times.sort((a,b)=>a-b)[times.length>>1]};

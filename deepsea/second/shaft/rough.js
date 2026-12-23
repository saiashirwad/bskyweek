const {dir,root,number,from=1,samples=6}=params;
if(![1,2].includes(number)||from%2!==1)throw Error('Choose picture 1 or 2 and an odd starting frame');
await ba.session.open({path:dir+'/'+(number===1?'stream':params.proxy?'gift_model':'gift')+'.blend'});
const sc=C.scene,times=[];
if(sc.frame_end!==(number===1?264:408))throw Error('Unexpected shot length');
for(let f=from;f<=Math.min(sc.frame_end,params.to??sc.frame_end);f+=2){
 const path=(params.proof?dir+'/proof2':root+'/second/rough/'+number)+'/frame_'+String(f).padStart(4,'0')+'.png';
 if(fs.exists(path))continue;
 sc.frame_set(f);
 const r=await ba.render.frame({path,width:640,height:268,samples});
 times.push(r.render_ms);
}
times.sort((a,b)=>a-b);
return {frames:times.length,median:times[times.length>>1],max:times.at(-1)};

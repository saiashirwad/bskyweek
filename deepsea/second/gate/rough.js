// Reopen the saved scene to test the same one-file handoff as the final queue.
await ba.session.open({path:params.dir+'/'+(params.scene??'crossing')+'.blend'});
const scene=C.scene,times=[],folder=params.test?params.dir+'/first_steps':params.root+'/second/rough/3';
if(scene.frame_start!==1||scene.frame_end!==288||!D.objects.get('Last'))throw Error('Wrong scene');
if(params.test&&!D.objects.get('On the steps 4'))throw Error('The child is missing');
for(let f=params.from??1;f<=Math.min(288,params.to??288);f+=2){
 const path=folder+'/frame_'+String(f).padStart(4,'0')+'.png';
 scene.frame_set(f);
 const pic=await ba.render.frame({path,width:640,height:268,samples:params.samples??6});
 times.push(pic.render_ms);
}
times.sort((a,b)=>a-b);
return {frames:times.length,median:times[times.length>>1],max:times.at(-1)};

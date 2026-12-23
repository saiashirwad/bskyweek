const {dir,frames,id,width=1920,samples=8}=params,height=width*804/1920;
const times=[];
for(let i=0;i<frames.length;i++){
 const f=frames[i],n=String(+id+i).padStart(2,'0');
 C.scene.frame_set(f);
 const r=await ba.render.frame({path:dir+'/look_'+n+'.png',width,height,percentage:100,samples});
 times.push([n,f,r.render_ms,r.stats.mean_luma]);
}
return times;

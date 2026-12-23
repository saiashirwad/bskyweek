const {dir,frames,id,width=800,samples=4}=params;
const times=[];
for(let i=0;i<frames.length;i++){
 const f=frames[i],n=String(+id+i).padStart(2,'0');
 C.scene.frame_set(f);
 const r=await ba.render.frame({path:dir+'/animal_'+n+'.png',width,height:width*9/16,samples});
 times.push([n,f,r.render_ms,r.stats.mean_luma]);
}
return times;

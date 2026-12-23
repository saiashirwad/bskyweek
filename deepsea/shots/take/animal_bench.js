const {dir,id,width=1280,samples=16}=params;
const sc=C.scene,rows=[];
for(const [j,f] of (params.frames??[545,546,547,548,549,550]).entries()){
 sc.render.use_persistent_data=j>=5;sc.frame_set(f);
 const r=await ba.render.frame({path:dir+'/animal_'+(+id+j)+'.png',width,height:width*9/16,samples});
 rows.push([f,sc.render.use_persistent_data,r.render_ms,r.stats.mean_luma]);
}
return rows;

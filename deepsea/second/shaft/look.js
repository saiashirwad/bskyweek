const {dir,id,width=1920,samples=16,frames}=params,sc=C.scene;
const results=[];
for(const f of frames){
 sc.frame_set(f);C.view_layer.update();
 const r=await ba.render.frame({path:dir+'/'+id+'_'+f+'.png',width,height:Math.round(width*804/1920),samples});
 results.push([f,r.render_ms,r.stats.mean_luma]);
}
return results;

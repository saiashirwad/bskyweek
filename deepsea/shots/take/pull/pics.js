const {dir,id,frames,width=1280,samples=10}=params;
const times=[];
const sc=C.scene;sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;
for(const f of frames){
 sc.frame_set(f);C.view_layer.update();
 const r=await ba.render.frame({path:dir+'/pull/'+id+'_'+f+'.png',width,height:Math.round(width*9/16),percentage:100,samples});
 times.push([f,r.render_ms,r.stats.mean_luma]);
}
return times;

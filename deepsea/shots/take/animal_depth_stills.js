const {dir,id,frames=[877,973,1060,1090,1141,1181],width=1280,samples=12}=params;
const stats=[];
for(const f of frames){
 C.scene.frame_set(f);C.view_layer.update();
 const r=await ba.render.frame({path:dir+'/animal_depth_'+id+'_'+f+'.png',width,height:width*9/16,percentage:100,samples,file_format:'PNG'});
 if(r.stats.is_blank)throw Error('Blank at '+f);
 stats.push([f,C.scene['well_exterior'],r.render_ms,r.stats.mean_luma]);
}
return stats;

const sc=C.scene,results=[];
for(const f of params.frames){
 sc.frame_set(f);C.view_layer.update();
 const file=params.dir+'/eye_'+params.id+'_'+f+'.png';
 const r=await ba.render.frame({path:file,width:params.width??960,height:(params.width??960)*9/16,samples:params.samples??12});
 results.push([f,r.stats.mean_luma,r.render_ms]);
}
return results;

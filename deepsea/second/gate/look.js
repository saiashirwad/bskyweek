const f=params.frame??169,s=C.scene;
s.frame_set(f);
if(params.save)await ba.session.save({path:params.dir+'/'+params.save+'.blend'});
const r=await ba.render.frame({path:params.dir+'/'+params.id+'.png',width:params.width??960,height:params.height??402,samples:params.samples??8});
return [r.stats.mean_luma,r.stats.clipped_pct,r.render_ms];

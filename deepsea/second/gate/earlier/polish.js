D.lights.get('Distant break').energy=42000;
D.lights.get('Inside edge').energy=3.4;
C.scene.frame_set(169);
await ba.session.save({path:params.dir+'/gate.blend'});
const r=await ba.render.frame({path:params.dir+'/'+params.id+'.png',width:1920,height:804,samples:16});
return [r.stats.mean_luma,r.stats.clipped_pct,r.render_ms];

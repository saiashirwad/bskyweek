import bpy from 'bpy';
export async function proof(p,frame){
 const sc=bpy.context.scene;
 sc.frame_set(p.frame??frame);bpy.context.view_layer.update();
 const r=await ba.render.frame({path:p.dir+'/'+p.id+'.png',width:p.width??960,height:p.height??402,samples:p.samples??8});
 return [sc.frame_current,r.stats.mean_luma,r.stats.clipped_pct,r.render_ms];
}

const s=C.scene;
const rows=[];
for(const f of [420,560,769,825,960,1033,1201]){
 s.frame_set(f);C.view_layer.update();
 const objects=Array.from(s.objects).filter(o=>o.type==='MESH'&&!o.hide_render);
 const sz=objects.map(o=>[o.name,o.data.vertices.length,o.data.loop_triangles.length,o.data.shape_keys?.key_blocks.length??0]).sort((a,b)=>b[1]-a[1]);
 const lights=Array.from(s.objects).filter(o=>o.type==='LIGHT'&&!o.hide_render&&o.data.use_shadow);
 rows.push([f,objects.length,sz.reduce((s,v)=>s+v[2],0),lights.length,sz.slice(0,15)]);
}
return rows;

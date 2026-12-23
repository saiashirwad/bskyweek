const body=D.objects.get('leviathan');
const sc=C.scene;let rows=[];
for(const f of [1,73,133,145,150,155,160,165,170,175,180,190,200,210,217,225,232,240]){
 sc.frame_set(f);C.view_layer.update();
 const cam=body.matrix_world.inverted().matmul(sc.camera.location),sub=body.matrix_world.inverted().matmul(D.objects.get('vessel').location);
 const d=body.closest_point_on_mesh(cam),q=body.closest_point_on_mesh(sub);
 rows.push([f,cam.sub(d[1]).length.toFixed(2),sub.sub(q[1]).length.toFixed(2),sub.toArray().map(x=>x.toFixed(2))]);
}
sc.frame_set(133);
return {rows,geo:Array.from(D.objects).filter(o=>o.type==='MESH').map(o=>[o.name,o.data.vertices.length,o.data.polygons.length,o.data.materials[0]?.name])};

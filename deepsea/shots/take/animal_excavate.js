const {dir}=params,sc=C.scene;
for(const name of ['Broken towers','Drowned arcade','Rooms without roofs','Rubble in the lanes','Windrows of silt']){
 const m=D.objects.get(name).data,p=new Float32Array(m.vertices.length*3);
 m.vertices.foreach_get('co',p);
 for(let i=0;i<p.length;i+=3){
  const d=Math.hypot(p[i]+15,p[i+1]);
  if(d<8.45)p[i+2]=Math.min(p[i+2],-28);
 }
 m.vertices.foreach_set('co',p);m.shape_keys.key_blocks.get('Rest').data.foreach_set('co',p);m.update();
}
const o=D.objects.get('Seabed'),m=o.data,key=m.shape_keys.key_blocks.get('Shore').data,p=new Float32Array(m.vertices.length*3);
key.foreach_get('co',p);
for(let i=0;i<p.length;i+=3)if(p[i+1]>444)p[i+1]=444+(p[i+1]-444)*.48;
key.foreach_set('co',p);m.update();
sc.frame_set(541);C.view_layer.update();
const validation=await ba.scene.validate({});
sc.frame_set(469);
await ba.session.save({path:dir+'/animal.blend'});
return {validation};

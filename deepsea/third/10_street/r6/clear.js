const s=C.scene,vessel=D.objects.get('vessel');
const moving=Array.from(s.objects).filter(o=>o.name.startsWith('A light left on'));
let closest=[1e9], strongest=[];
for(let f=1;f<=240;f+=3){
 s.frame_set(f);C.view_layer.update();
 for(const o of moving){
  const p=o.matrix_world.translation;
  const d=Math.hypot(...[0,1,2].map(i=>p[i]-vessel.location[i]));
  if(d<closest[0])closest=[d,f,o.name];
  if(d<2&&Math.abs(o.parent.rotation_euler[0])>.16)strongest.push([o.name,f,o.parent.rotation_euler[0]]);
 }
}
return {closest,peaks:strongest.sort((a,b)=>Math.abs(b[2])-Math.abs(a[2])).slice(0,4)};

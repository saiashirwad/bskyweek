import {take,project} from './take.js';
import {Vector} from 'mathutils';
const sc=C.scene,o=D.objects.get('Pectoral'),K=D.objects.get('Kingdom'),poses=[];
const p=new Float32Array(o.data.vertices.length*3);o.data.vertices.foreach_get('co',p);
const times=[469,493,517,542,565,589,601,625];
for(const f of times){
 sc.frame_set(f);C.view_layer.update();
 const local=K.matrix_world.inverted().matmul(o.matrix_world),view=take((f-1)/24);
 const line=[];
 for(let j=0;j<=8;j++){
  const k=3*76*30*j,r=[0,0,0];
  for(let i=0;i<76;i++)for(let a=0;a<3;a++)r[a]+=p[k+i*3+a]/76;
  const v=local.matmul(Vector(r)).toArray(),u=project(view,v);
  line.push(u.slice(0,2).map(e=>+e.toFixed(2)));
 }
 poses.push([f,o.location.toArray().map(x=>+x.toFixed(2)),o.rotation_euler.toArray().map(x=>+x.toFixed(2)),line]);
}
return poses;

import {Vector} from 'mathutils';
import {take,rotate} from './take.js';
const sc=C.scene,K=D.objects.get('Kingdom');
sc.frame_set(params.frame??487);C.view_layer.update();
const p=take((sc.frame_current-1)/24),[a,b,c]=p.rotation,geo=C.evaluated_depsgraph_get(),out=[];
for(const [x,y] of params.points){
 const X=(x/960-.5)*36/p.lens,H=(.5-y/540)*20.25/p.lens;
 const dir=rotate([X,Math.sin(a)+H*Math.cos(a),H*Math.sin(a)-Math.cos(a)],c);
 const mat=K.matrix_world,inv=mat.inverted();
 const hit=sc.ray_cast(geo,mat.matmul(Vector(p.eye)),mat.to_3x3().matmul(Vector(dir)));
 if(hit[0])out.push([x,y,hit[4].name,inv.matmul(hit[1]).toArray(),hit[3]]);
}
return out;

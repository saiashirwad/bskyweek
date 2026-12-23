import {Vector} from 'mathutils';
const sc=C.scene,cam=sc.camera;
sc.frame_set(337);C.view_layer.update();
const dg=C.evaluated_depsgraph_get(),result={};
const scale=36/cam.data.lens;
for(const [x,y] of [[1358,598],[1358,625],[1459,580],[1306,553],[453,565],[560,609],[632,617],[1056,613],[1103,592],[339,509],[300,412],[1543,552],[1576,604],[1585,568]]){
 const dir=cam.matrix_world.to_quaternion().matmul(Vector([(x-960)/1920*scale,(402-y)/1920*scale,-1]));
 const [hit,p,normal,i,o]=sc.ray_cast(dg,cam.location,dir);
 result[x+'_'+y]=hit?[o.name,i,D.objects.get('Kingdom').matrix_world.inverted().matmul(p).toArray()]:null;
}
return result;

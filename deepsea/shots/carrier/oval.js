import {Vector} from 'mathutils';
await ba.session.open({path:params.dir+'/scene.blend'});
const sc=C.scene,ob=D.objects.get('leviathan'),cam=sc.camera;
sc.frame_set(217);C.view_layer.update();
const near=ob.matrix_world.inverted().matmul(cam.matrix_world),obj=near.translation,a=[];
for(const u of [.06,.12,.18,.25])for(const v of [.78,.86,.92]){
 const ray=near.to_3x3().matmul(Vector([(u-.5)*36/25.6,(.5-v)*20.25/25.6,-1]));
 const [hit,p,n,i]=ob.ray_cast(obj,ray);
 if(hit)a.push([u,v,i,ob.data.polygons[i].material_index,p.toArray().map(e=>e.toFixed(2)),p.sub(obj).length]);
}
return {a};

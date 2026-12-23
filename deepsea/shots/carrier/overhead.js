import {Vector} from 'mathutils';
import {V,lerp,clamp,smooth} from './core.js';
import {light} from './sea.js';
import {warm,cold,keys,aim,vec} from './tide.js';
const {dir,id}=params;
if(params.reload)await ba.session.open({path:dir+'/original_pass.blend'});
const sc=C.scene,rig=D.objects.get('Cetus'),cam=sc.camera,sub=D.objects.get('vessel'),body=D.objects.get('leviathan');
const {sin,cos,PI}=Math;
const transforms=[];
for(let f=177;f<=245;f+=4){
 sc.frame_set(f);C.view_layer.update();
 const p=rig.location.toArray(),q=cam.rotation_euler.toArray(),r=sub.location.toArray();
 p[1]-=35.9*smooth(180,235,f);p[2]+=6*smooth(186,226,f);
 q[0]-=.19*smooth(181,214,f)-.22*smooth(186,216,f)*(1-smooth(216,234,f));
 const st=vec(r,[-95,145,-27],smooth(178,224,f));
 transforms.push([f,p,q,st]);
}
keys(rig,'location',transforms.map(([f,p])=>[f,p]));
keys(cam,'rotation_euler',transforms.map(([f,p,q])=>[f,q]));
keys(sub,'location',transforms.map(([f,p,q,s])=>[f,s]));
keys(sc.view_settings,'exposure',[[187,0],[203,-.07],[219,-.13],[228,-.21],[233,-1.55],[240,-4.5]]);
const fill=D.objects.get('Underside | return');keys(fill.data,'energy',[[199,2110],[218,5700],[228,6500],[240,475]]);
const spot=light('SPOT','Passing searchlight',[-80,113,-31],{energy:.001,color:warm,size:.65,range:72,shadow:false,angle:6.55,blend:.73});
keys(spot.data,'energy',[[1,.001],[178,.001]]);
const result=[];
for(let f=185;f<=245;f+=4){
 sc.frame_set(f);C.view_layer.update();
 const t=smooth(195,238,f),st=sub.location.toArray();
 let point=rig.matrix_world.matmul(Vector([lerp(-54,-66,t),lerp(26,20,t),-7])).toArray();
 const mat=body.matrix_world.inverted().matmul(cam.matrix_world);
 const u=.78-.42*smooth(202,233,f),v=.76-.40*smooth(200,231,f);
 const ray=mat.to_3x3().matmul(Vector([(u-.5)*36/25.6,(.5-v)*20.25/25.6,-1]));
 const [hit,p]=body.ray_cast(mat.translation,ray);
 if(hit)point=rig.matrix_world.matmul(p).toArray();
 const L=V.len(V.sub(point,st));
 spot.data.energy=.001+L*L*75*smooth(199,211,f)*(1-smooth(226,234,f));spot.data.keyframe_insert('energy',{frame:f});
 spot.location=st;spot.rotation_euler=aim(st,point);
 spot.keyframe_insert('location',{frame:f});spot.keyframe_insert('rotation_euler',{frame:f});
 const q=aim(st,point,'Y').toArray();
 if(f>=193){sub.rotation_euler=q;sub.keyframe_insert('rotation_euler',{frame:f});}
 const camAt=rig.matrix_world.inverted().matmul(cam.location),d=body.closest_point_on_mesh(camAt);
 result.push([f,camAt.toArray().map(x=>x.toFixed(1)),camAt.sub(d[1]).length.toFixed(2)]);
}
sc.frame_set(133);sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.eevee.taa_render_samples=18;
await ba.session.save({path:dir+'/ending.blend'});
return result;

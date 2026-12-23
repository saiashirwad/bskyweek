import {Vector} from 'mathutils';
import {camera} from './sea.js';
import {V,lerp,clamp,smooth} from './core.js';
import {aim,vec,keys} from './tide.js';
const {dir,id}=params;
if(params.reload)await ba.session.open({path:dir+'/scene.blend'});
const sc=C.scene,rig=D.objects.get('Cetus'),sub=D.objects.get('vessel');
sc.frame_set(133);
sc.animation_data_clear();sc['resolve']=1;sc['cold_break']=1;sc.view_settings.exposure=0;
const cam=camera({from:[-97,155,-8],to:[-14,3,17],lens:25.6,focus:129,fstop:1.1});
cam.name='Closer | approach to the citadel';
for(const o of Array.from(D.objects)){
 if(o.type!=='LIGHT')continue;
 if(o.name.startsWith('Forward array')){
  o.data.animation_data_clear();o.data.energy=15700;
 }else if(o.name.startsWith('Return from')){
  o.data.animation_data_clear();o.animation_data_clear();o.data.energy=450;
 }else if(o.name==='Window'){o.data.animation_data_clear();o.data.energy=4.65;}
 else if(o.name.startsWith('Underside')){o.data.animation_data_clear();o.data.energy=0;}
}
sub.animation_data_clear();sub.parent=rig;
const beam=D.objects.get('Beam Dive');beam.animation_data_clear();beam.scale=[1,1.42,1.16];
const local=p=>rig.matrix_world.inverted().matmul(Vector(p)).toArray();
const from=local([-97,155,-8]),aimAt=local([-14,3,17]);
for(let f=121;f<=241;f+=4){
 sc.frame_set(f);C.view_layer.update();
 const t=(f-121)/120,u=lerp(t,smooth(0,1,t),.32),j=smooth(.16,1,t);
 const point=p=>rig.matrix_world.matmul(Vector(p)).toArray();
 const p=point(vec(from,[-38,76,26],u)),q=point(vec(aimAt,[-4.8,5,38.2],u));
 cam.location=p;cam.rotation_euler=aim(p,q);cam.data.lens=lerp(25.6,29.9,j);
 cam.data.dof.focus_distance=lerp(132,68,u);
 cam.keyframe_insert('location',{frame:f});cam.keyframe_insert('rotation_euler',{frame:f});cam.data.keyframe_insert('lens',{frame:f});cam.data.dof.keyframe_insert('focus_distance',{frame:f});
 const st=vec([-35,91,.76],[-36,68,14],u);
 sub.location=st;sub.rotation_euler=aim(st,vec([-24,54,7],[-28,46,12],j),'Y');
 sub.keyframe_insert('location',{frame:f});sub.keyframe_insert('rotation_euler',{frame:f});
}
sc.frame_start=121;sc.frame_end=240;sc.frame_set(121);
sc.eevee.taa_render_samples=6;sc.render.resolution_x=960;sc.render.resolution_y=540;
await ba.session.save({path:dir+'/closer.blend'});
return {name:cam.name};

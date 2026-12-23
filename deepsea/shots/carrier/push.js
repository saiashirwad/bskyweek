// The alternate move starts at the first preview composition and approaches frame 215.
// Bake the same interval of the swim, current and background animals with a soft deceleration.
import {Vector} from 'mathutils';
import {camera} from './sea.js';
import {V,lerp,smooth,clamp} from './core.js';
import {aim,vec,keys} from './tide.js';
const {dir,id}=params;
if(params.reload)await ba.session.open({path:dir+'/scene.blend'});
const sc=C.scene,rig=D.objects.get('Cetus'),sub=D.objects.get('vessel');
sc.frame_set(133);C.view_layer.update();
const local=p=>rig.matrix_world.inverted().matmul(Vector(p)).toArray();
const from=local([-97,155,-8]),aimAt=local([-14,3,17]);
const cam=camera({from:[-97,155,-8],to:[-14,3,17],lens:25.6,focus:129,fstop:1.1});
cam.name='Closer | approach to the citadel';
const tracks=[rig,D.objects.get('Witness 0'),D.objects.get('Witness 1'),D.objects.get('Marine snow')];
const shapes=Array.from(D.shape_keys).filter(a=>a.animation_data?.action);
const samples=[];
for(let f=1;f<=241;f+=4){
 const t=clamp((f-1)/239),a=(1.16*t-.16*t**7),time=121+94*a;
 const index=Math.floor(time);
 sc.frame_set(index,{subframe:time-index});C.view_layer.update();
 const tr=tracks.map(o=>[o.location.toArray(),o.rotation_euler.toArray()]);
 const wave=shapes.map(o=>Array.from(o.key_blocks).map(k=>k.value));
 const u=lerp((time-121)/120,smooth(121,241,time),.32),j=smooth(140.2,241,time);
 const point=p=>rig.matrix_world.matmul(Vector(p)).toArray();
 const p=point(vec(from,[-38,76,26],u)),q=point(vec(aimAt,[-4.8,5,38.2],u));
 const st=vec([-35,91,.76],[-36,68,14],u);
 samples.push({f:Math.min(f,240),tr,wave,p,q,u,j,st});
}
sc.animation_data_clear();sc['resolve']=1;sc['cold_break']=1;sc.view_settings.exposure=0;
for(const o of Array.from(D.objects)){
 if(o.type!=='LIGHT')continue;
 if(o.name.startsWith('Forward array')){
  o.data.animation_data_clear();o.data.energy=15700;
 }else if(o.name.startsWith('Return from')){
  o.data.animation_data_clear();o.animation_data_clear();o.data.energy=450;o.location=[-24,54,1.24];
 }else if(o.name==='Window'){o.data.animation_data_clear();o.data.energy=4.65;}
 else if(o.name.startsWith('Underside')||o.name.startsWith('Passing searchlight')){o.hide_render=true;}
}
sub.animation_data_clear();sub.parent=rig;
const beam=D.objects.get('Beam Dive');beam.animation_data_clear();beam.scale=[1,1.42,1.16];
for(const o of [...tracks,...shapes])o.animation_data_clear();
for(const {f,tr,wave,p,q,u,j,st} of samples){
 tracks.forEach((o,k)=>{
  o.location=tr[k][0];o.rotation_euler=tr[k][1];o.keyframe_insert('location',{frame:f});o.keyframe_insert('rotation_euler',{frame:f});
 });
 shapes.forEach((o,k)=>{
   for(let h=1;h<o.key_blocks.length;h++){
    const key=o.key_blocks[h];key.value=wave[k][h];key.keyframe_insert('value',{frame:f});
   }
 });
 cam.location=p;cam.rotation_euler=aim(p,q);cam.data.lens=lerp(25.6,29.9,j);
 cam.data.dof.focus_distance=lerp(132,68,u);
 cam.keyframe_insert('location',{frame:f});cam.keyframe_insert('rotation_euler',{frame:f});cam.data.keyframe_insert('lens',{frame:f});cam.data.dof.keyframe_insert('focus_distance',{frame:f});
 sub.location=st;sub.rotation_euler=aim(st,vec([-24,54,7],[-28,46,12],j),'Y');
 sub.keyframe_insert('location',{frame:f});sub.keyframe_insert('rotation_euler',{frame:f});
}
sc.frame_start=1;sc.frame_end=240;sc.frame_set(1);
sc.eevee.taa_render_samples=16;sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.eevee.use_overscan=true;
sc.render.filepath='//closer_final/frame_';
sc.timeline_markers.clear();
await ba.session.save({path:dir+'/closer_final.blend'});
return {name:cam.name,shapes:shapes.length,validate:await ba.scene.validate({})};

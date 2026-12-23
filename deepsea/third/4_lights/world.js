import bpy from 'bpy';
import {Vector} from 'mathutils';
import {Geo,material,toObject,V,TAU,rng,lerp,smooth,dsl} from 'core.js';
import {grade,light} from 'sea.js';
import {keys} from 'motion.js';
const D=bpy.data,C=bpy.context;
export const ob=k=>D.objects.get(k);
export const row=(o,k,pairs,index=-1)=>keys(o,k,pairs,{index,ease:'LINEAR'});
export function cue(k,pairs){C.scene[k]=.5;row(C.scene,'["'+k+'"]',pairs);}
export function track(o,k,points){for(let i=0;i<3;i++)row(o,k,points.map(([t,p])=>[t,p[i]]),i);}
export const aim=(a,b)=>Vector(V.sub(b,a)).to_track_quat('-Z','Y').to_euler().toArray();
export function camera(from,to,lens,end){
 const c=C.scene.camera;c.location=from;c.rotation_euler=aim(from,to);c.data.lens=lens;
 C.scene.frame_start=1;C.scene.frame_end=end;C.scene.render.fps=24;C.scene.frame_set(1);
}
export const sky=N=>N.attr('day','VIEW_LAYER').fac;
export const cold=[.39,.73,.96];
export function water(){
 const w=D.worlds.new('Dark Water');w.use_nodes=true;C.scene.world=w;
 const nt=w.node_tree;nt.nodes.clear();
 const N=dsl(nt);
 const dir=N.vmath('NORMALIZE',N.coord('Generated')),[x,y,z]=N.sep(dir);
 const high=N.map(z,-.4,.39,.04,1.27,'SMOOTHSTEP');
 const rim=N.vmath('DOT_PRODUCT',dir,[.34,-.888,.311]);
 const sun=N.pow(N.max(rim,0),14);
 const vapour=N.noise(N.vmath('MULTIPLY',dir,[5,4,1.7]),2.48,5,.59,.42).fac;
 const tone=N.times(N.map(vapour,.21,.77,.65,1.28),N.plus(N.times(.33,high),N.times(1.12,sun)));
 const color=N.mixc(N.map(z,-.21,.39),[.0025,.023,.041],[.014,.151,.19]);
 N.put(N.add('ShaderNodeOutputWorld'),0,N.add('ShaderNodeBackground',{}, {Color:color,Strength:N.times(tone,sky(N))}).outputs[0]);
}
export function paint(){
 // Continuous distance falloff. The deeper layers are nearly black.
 function veil(N,lit,pale){
  const d=N.add('ShaderNodeCameraData').outputs.get('View Distance');
  const dist=N.times(d,N.attr('attenuation','VIEW_LAYER').fac);
  const a=N.map(dist,13,215,0,1);
  const z=N.sep(N.geom('Position'))[2];
  const fill=N.map(z,-24,7,.11,1,'SMOOTHSTEP');
  const water=N.emit([.0037,.047,.065],N.times(sky(N),N.times(fill,pale)));
  return N.mixs(a,lit,water);
 }
 const rock=material('Strata | mineral',N=>{
   const d=N.dat(),p=N.comb(d.a,d.b,3);
   const grain=N.noise(p,2.78,4,.64).fac;
   const q=N.noise(p,.095,4,.68).color;
   const w=N.vmath('ADD',p,N.vmath('SCALE',q,undefined,3.36));
   const ridge=N.noise(N.vmath('MULTIPLY',w,[.138,.98,1]),.38,4,.63,.3).fac;
   const stria=N.noise(N.vmath('MULTIPLY',w,[.36,1.6,1]),.91,3,.57,.23).fac;
   const albedo=N.mixc(N.map(N.plus(ridge,N.times(.45,grain)),.56,.93),[.005,.009,.014],[.087,.138,.158]);
   const h=N.plus(N.times(.45,grain),N.plus(N.times(1.63,ridge),stria));
   const norm=N.bump(h,.64,.24);
   const ar=N.add('ShaderNodeBsdfDiffuse',{}, {Color:albedo,Normal:norm,Roughness:.84}).outputs[0];
   const edge=N.pow(N.facing(.5,norm),3.5);
   const milk=N.emit([.012,.112,.155],N.times(sky(N),N.times(.29,edge)));
   N.out(veil(N,N.adds(ar,milk),.38));
 });
 const city=material('Strata | lost masonry',N=>{
  const pos=N.geom('Position'),grain=N.noise(pos,8,3,.65).fac;
  const col=N.mixc(N.map(grain,.26,.69),[.012,.019,.022],[.059,.081,.085]);
  const sh=N.add('ShaderNodeBsdfDiffuse',{}, {Color:col,Normal:N.bump(grain,.25,.022),Roughness:.87}).outputs[0];
  N.out(veil(N,sh,.41));
 });
 return {rock,city};
}
export function setup(){
 C.scene.frame_set(877);C.view_layer.update();
 const sub=ob('vessel'),cam=C.scene.camera;
 const keep=/^(Ridge$|Carrier$|Kingdom$|Shell Gate$|Shell \| recessed|Warden \d{3} \| distant|City$|Colonnade$|Seabed$|Road$|Gate stair|Road \||Saddle \||Outer wards \||Broken towers|Rooms without roofs|Drowned arcade|Windrows of silt|Wards \||Basilica \||Burial \||Tidal quarter \| outer cloisters$|Tidal quarter \| arches \| clear)/;
 const {rock,city}=paint(),kept=[];
 for(const o of Array.from(C.scene.objects)){
  let n=o.name;
  if(n===sub.name||n===cam.name)continue;
  if(!keep.test(n)){D.objects.remove(o,{do_unlink:true});continue;}
  const k=o.data?.shape_keys;
  if(k){k.animation_data_clear();if(n==='Ridge')for(const v of Array.from(k.key_blocks))v.value=0;}
  o.animation_data_clear();o.hide_render=false;o.hide_viewport=false;
  if(o.type==='MESH'){
   for(const slot of Array.from(o.material_slots))slot.material=n==='Ridge'?rock:city;
   kept.push([n,o.data.vertices.length]);
  }
 }
 for(const o of Array.from(D.objects))if(/^(Tower |Column )/.test(o.name))for(const slot of Array.from(o.material_slots))slot.material=city;
 C.scene.animation_data_clear();C.scene.view_settings.exposure=0;
 for(const o of [sub,cam]){o.animation_data_clear();o.parent=null;o.rotation_mode='XYZ';o.scale=[1,1,1];}
 cam.data.animation_data_clear();cam.data.shift_x=cam.data.shift_y=0;cam.data.clip_start=.01;cam.data.clip_end=650;
 cam.data.dof.use_dof=false;cam.data.sensor_fit='HORIZONTAL';cam.data.sensor_width=36;
 C.scene.render.resolution_x=1920;C.scene.render.resolution_y=804;C.scene.render.resolution_percentage=100;
 C.scene.render.image_settings.file_format='PNG';C.scene.render.engine='BLENDER_EEVEE';C.scene.eevee.taa_render_samples=8;
 C.scene.eevee.use_overscan=false;C.scene.eevee.use_raytracing=false;C.scene.eevee.use_fast_gi=false;
 water();grade({bloom:.45,bloomSize:.68,threshold:.52,vignette:.43,sat:1.05,disperse:0});
 C.scene['day']=.5;C.scene['day']=1;C.scene['attenuation']=.5;C.scene['attenuation']=1;
 return kept;
}
export function seaLights(end,fade=false){
 for(const [name,dir,energy,color] of [['Silver cap',[-.54,.74,.48],1.81,[.39,.75,.89]],['Rake',[.78,.3,.48],.5,[.32,.61,.81]],['Back',[-.47,-.67,.54],2.31,[.36,.79,.94]]]){
  const l=light('SUN',name,dir,{to:[0,0,0],energy,color,size:.14,shadow:name==='Back'});
  if(fade)row(l.data,'energy',[[1,energy],[153,energy],[196,.66*energy],[229,.19*energy],[272,0],[end,0]]);
 }
 cue('day',fade?[[1,1],[152,1],[196,.61],[231,.16],[270,0],[end,0]]:[[1,1],[end,1]]);
}
// Slowly sinking mineral flakes; the same water darkens as the lights go out.
export async function snow(end,center,span,count=1800){
 const R=rng(1227),g=new Geo(),m=material('Suspension',N=>{
  const k=N.dat().a;
  N.out(N.adds(N.glass0(),N.emit([.41,.69,.72],N.times(N.times(k,sky(N)),N.pow(N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming'))),1.76)))));
 },{blend:true});
 for(let i=0;i<count;i++){
  const p=center.map((v,k)=>v+span[k]*(R()-.5)),r=.003+.017*R()**3;
  const j=g.n;g.sphere(...p,r,5,3,{sz:1.42});
  const k=.05+.28*R()**4;for(let u=j;u<g.n;u++)g.dat[4*u]=k;
 }
 const o=await toObject(g,'Flakes at depth',{mats:[m]});o.visible_shadow=false;
 track(o,'location',[[1,[0,0,0]],[end,[1.02,.21,-1.17]]]);
}

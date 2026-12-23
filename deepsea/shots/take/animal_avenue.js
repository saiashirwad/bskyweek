// Native positions and dimensions stay in kingdom units, with one transform onto the back.
import {V,TAU,smooth,clamp,lerp,rng,gauss,noise3,fbm,Geo,toObject,material,dsl,pad} from './core.js';
import {keys} from './motion.js';
import {light} from './sea.js';
import {apron} from './apron.js';
import {wide} from './rig.js';
const {root,dir}=params,{hypot,max,min,abs,sin,cos,atan2,PI}=Math;
await ba.session.open({path:dir+'/animal_base.blend'});
const K=D.objects.get('Kingdom'),S=1/K.scale[0],sc=C.scene,ap=root+'/concepts/avenue_video.blend';
const frame=t=>1+24*t;
const parent=o=>{sc.collection.objects.link(o);o.parent=K;return o};
const fog=m=>{for(const n of Array.from(m.node_tree.nodes))if(n.bl_idname==='ShaderNodeGroup'&&n.node_tree?.name.startsWith('DeepFog'))n.node_tree=D.node_groups.get('DeepFog');return m;};
const assign=(o,m)=>{o.data.materials.clear();o.data.materials.append(m);};
const bright=[1,.62,.26],pale=[1,.84,.57];
const all=D.libraries.load(ap);
const set=['head','Head light','Road','Seabed','Shell Gate','Gate stair','Gate script','Beyond','City','Colonnade','Rubble','Gate key','Gate face','Gate foot','Gate uplight -1','Gate uplight 1'];
const names=all.objects.filter(n=>set.includes(n)||/^(Warden|Orb|Lamp) [0-9]+$/.test(n));
const loaded=D.libraries.load(ap,{objects:names}).objects;
const small=new Map();
for(const o of loaded)if(o.name.startsWith('Warden')&&o.data.name.includes('x0.1'))small.set(o.data.name.slice(0,8),o.data);
const lamps=loaded.filter(o=>o.name.startsWith('Lamp ')),live=new Set(lamps.map(o=>o.name.slice(-3)));
const dark=D.materials.get('Drowned ashlar'),marble=D.materials.get('Marl');
const lampMat=material('Avenue | gold orbs',N=>{
 const f=N.facing(.49),n=N.noise(N.coord(),3,3).fac;
 const watt=N.times(N.map(n,.27,.72,.82,1.17),N.attr('lamp_boost','VIEW_LAYER').fac);
 N.out(N.fog(N.emit(N.mixc(f,pale,bright),watt)));
});
sc['lamp_boost']=.5;keys(sc,'["lamp_boost"]',[[301,4.2],[325,5],[392,22],[469,67],[589,72],[700,29],[785,4.2]]);
for(const k of ['sweep','portal','depth']){sc[k]=.5;sc[k]=1;}
for(const o of loaded){
 parent(o);o.animation_data_clear();
 const n=o.name;
 if(n==='head')fog(o.data.materials[0]);
 else if(n.startsWith('Warden')){
  o.data=small.get(o.data.name.slice(0,8))??o.data;
  fog(o.data.materials[0]);
 }else if(n.startsWith('Orb ')){
  o.data=o.data.copy();const on=live.has(n.slice(-3));assign(o,on?lampMat:dark);
  if(on){
   const s=o.scale[0];
   for(let i=0;i<3;i++)keys(o,'scale',[[301,s],[324,s],[391,1.69*s],[469,2.65*s],[589,2.81*s],[687,1.75*s],[781,s]],{index:i});
  }
 }else if(o.type==='LIGHT'){
  const l=o.data;l.animation_data_clear();l.shadow_soft_size/=S;l.cutoff_distance/=S;
  const energies={'Head light':90000,'Gate key':4.2e6,'Gate foot':2.6e5,'Gate face':5.5e5,'Gate uplight -1':8.5e5,'Gate uplight 1':8.5e5};
  l.energy=(energies[n]??26000)/(S*S);
  if(n.startsWith('Lamp '))l.use_shadow=false;
 }else if(n==='Beyond'){
  // Radiance grazes the face of the opening so the light survives the lateral reveal.
  for(let i=0;i<3;i++)keys(o,'scale',[[301,1.34],[325,1.34],[372,.743]],{index:i});
  keys(o,'location',[[301,454],[325,454],[372,406.8]],{index:1});o.visible_shadow=false;
  assign(o,material('Opening | deep amber',N=>{
   const d=N.dat(),edge=N.map(d.b,.01,1,3.54,1.19),noise=N.map(N.noise(N.coord(),.09,4).fac,.29,.73,.84,1.16);
   N.out(N.fog(N.emit(N.mixc(d.b,pale,bright),N.times(N.times(edge,noise),N.attr('portal_power','VIEW_LAYER').fac))));
  }));
 }else if(n==='Shell Gate'){
  const m=o.data,p=new Float32Array(m.vertices.length*3);m.vertices.foreach_get('co',p);
  for(let i=0;i<p.length;i+=3){
   const x=p[i],z=p[i+2];
   if(z<75)continue;
   const loss=gauss(x+41,26)*32+gauss(x-22,7)*23+gauss(x-75,25)*19+max(0,fbm(x*.074,z*.043,5,3))*28;
   p[i+2]-=loss*smooth(75,152,z);
  }
  o.shape_key_add({name:'Intact'});const damage=o.shape_key_add({name:'Breakers',from_mix:false});damage.data.foreach_set('co',p);m.update();keys(m.shape_keys,'key_blocks["Breakers"].value',[[325,0],[405,1]]);fog(m.materials[0]);
 }else if(n==='Seabed'){
  fog(o.data.materials[0]);
 }else if(n==='City'){
  const m=o.data,r=m.attributes.get('scl'),co=new Float32Array(m.vertices.length*3),q=new Float32Array(co.length);m.vertices.foreach_get('co',co);r.data.foreach_get('vector',q);
  for(let i=0;i<co.length;i+=3)if(co[i]<0)co[i+2]-=q[i+2]*85;
  o.shape_key_add({name:'Avenue'});const lower=o.shape_key_add({name:'Sink',from_mix:false});lower.data.foreach_set('co',co);m.update();keys(m.shape_keys,'key_blocks["Sink"].value',[[325,0],[399,1]]);
 }else if(n==='Road'||n==='Gate script')fog(o.data.materials[0]);
 else if(n==='Gate stair')assign(o,marble);
}
for(const o of Array.from(D.objects))if(/^(Tower|Column|Rock) \d{3}$/.test(o.name))assign(o,o.name.startsWith('Tower')?marble:dark);
sc['portal_power']=.5;keys(sc,'["portal_power"]',[[301,1.06],[353,1.24],[469,3.75],[589,3.35],[740,1.14]]);
const mist=material('Faint lamp scatter',N=>{
 const a=N.pow(N.minus(1,N.facing(.48)),6);
 N.out(N.adds(N.glass0(),N.emit(bright,N.times(N.times(N.clear(),.071),a))));
},{blend:true});
const h=new Geo();h.sphere(0,0,0,1,22,14);
const halo=await toObject(h,'Beacon haze',{mats:[mist]});halo.visible_shadow=false;halo.parent=K;
for(let i=0;i<lamps.length;i++){
 const o=i?parent(D.objects.new('Beacon haze '+i,halo.data)):halo;
 o.visible_shadow=false;o.location=lamps[i].location;o.scale=[16,16,16];
}
await apron(K,D.objects.get('Seabed'),D.objects.get('Road'));
const report=wide();sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_avenue.blend'});
return {head:!!D.objects.get('head'),report,lit:Array.from(live),wardens:loaded.filter(o=>o.name.startsWith('Warden')).map(o=>o.data.vertices.length),gate:D.objects.get('Shell Gate').dimensions.toArray(),k:K.matrix_world.toArray()};

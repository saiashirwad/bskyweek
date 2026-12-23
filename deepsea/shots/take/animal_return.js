// The carrier scene is the source of this file. Restore its original districts and the original lighting powers.
import {wide,channel} from './rig.js';
import {smooth,lerp,gauss,fbm,dsl} from './core.js';
const {dir}=params;
if(params.reload)await ba.session.open({path:dir+'/animal_refine.blend'});
const obj=n=>D.objects.get(n),sc=C.scene,K=obj('Kingdom'),S=K['units_per_carrier'];
const {hypot,abs,min,max,sign,sqrt}=Math;
const wall=D.materials.get('Drowned ashlar'),stone=D.materials.get('Marl');
const hide=n=>{obj(n).hide_render=true;obj(n).hide_viewport=true;};
for(const n of ['Great cistern | breastwork','Great cistern | ambulatory','Ridge | last ramparts'])hide(n);
// The well itself is untouched from Z=0 down. Fold the flared lip under the surface of the city.
const edit=(o,func)=>{
 const m=o.data,p=new Float32Array(m.vertices.length*3);m.vertices.foreach_get('co',p);
 for(let i=0;i<p.length;i+=3){
  const v=func(p[i],p[i+1],p[i+2]);if(v)p.set(v,i);
 }
 m.vertices.foreach_set('co',p);m.update();
};
edit(obj('Well | Cliff'),(x,y,z)=>z>0?[x,y,z*.028]:null);
edit(obj('Saddle | mantle'),(x,y,z)=>{
 const d=hypot(x,y-640),r=hypot(x/382,(y-300)/979);
 return [x,y,min(z,lerp(.8,-6,smooth(176,266,d))+2.2*fbm(.039*x,.039*y,41,3))-55*smooth(.73,.98,r)];
});
for(const n of ['Seabed','Road | lee bank']){
 const o=obj(n),m=o.data,p=new Float32Array(m.vertices.length*3),a=m.shape_keys.key_blocks.get('Shore');
 a.data.foreach_get('co',p);
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1],d=hypot(x,y-640),r=hypot(x/382,(y-300)/979);
  p[i+2]-=max(79*smooth(193,316,abs(x)),123*smooth(-305,-582,y),74*smooth(440,498,y));
 }
 a.data.foreach_set('co',p);m.update();
}
const sites=[[-30,1],[-25,-2.2],[-21,2.5],[-17,4],[-11,1],[-7,1.8],[-4,1.1],[-2,-2.5],[3,2],[5,-3],[19,-2],[21.6,1.1],[23,4],[26,2],[29.5,-1]];
const shifts=[[0,0],[0,0],[0,5.16],[0,6.73],[0,8.4],[0,5.48],[0,-10.7],[0,-3.6],[0,-8.65],[0,-1.82],[0,-2.71],[0,4.49],[0,1.36],[0,1.09],[0,-1.92]];
for(const n of ['Broken towers','Drowned arcade','Rooms without roofs','Rubble in the lanes','Windrows of silt']){
 const o=obj(n),m=o.data,sk=m.shape_keys;
 sk.animation_data_clear();sk.key_blocks.get('Lift').value=0;sk.key_blocks.get('Travel').value=0;
 o.hide_render=false;o.hide_viewport=false;
 const b=sk.key_blocks.get('Rest'),p=new Float32Array(3*m.vertices.length);
 b.data.foreach_get('co',p);
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1],z=p[i+2],d=hypot(x+15,y),a=abs(y);
  if(n==='Broken towers'){
   let near=0,ds=Infinity;
   for(let j=0;j<sites.length;j++){
    const dst=hypot(sites[j][0]-x,sites[j][1]-y);
    if(dst<ds){ds=dst;near=j;}
   }
   p[i]+=shifts[near][0];p[i+1]+=shifts[near][1];
   p[i+2]+=2.37+1.05*smooth(11,28,-x);
  }else{
   const setback=smooth(8.86,8.21,d),strip=smooth(3.42,2.68,a)*smooth(24,17,x)*smooth(-7,-2,x);
   const pad=(n==='Windrows of silt'?.45:2.22)+1.64*smooth(16,28,-x);
   p[i+2]+=pad-10*max(strip,setback)-2.6*smooth(10,14,a);
  }
 }
 b.data.foreach_set('co',p);m.vertices.foreach_set('co',p);m.update();
}
// Newly built wards recess into the rubble. All coordinates remain shared with the avenue.
for(const n of ['Outer wards | exposed rooms','Outer wards | fallen stone','Outer wards | broken keeps']){
 const o=obj(n);
 edit(o,(x,y,z)=>{
  const r=hypot(x/376,(y-300)/976),d=hypot(x,y-640);
  return [x,y,z-(n.endsWith('keeps')?22:6)-66*smooth(.67,.9,r)-58*smooth(342,227,d)];
 });
}
for(const [n,e] of [['Pale shaft',615750],['Shoulder',241280],['Shallow water',161330],['Refraction',.177],['Under ice',.93]]){
 const l=obj(n).data;channel(l,'energy',[[301,e*.62],[325,e*.68],[399,e],[469,e],[593,e],[708,e*.85]]);
}
channel(sc,'["clear_water"]',[[301,.999],[325,.998],[389,.764],[455,.285],[529,.245],[589,.39],[662,.67],[732,1]]);
channel(sc,'["far_light"]',[[301,.48],[325,.64],[392,.82],[469,1.1],[589,1.08],[730,.58]]);
channel(sc,'["lamp_boost"]',[[301,4.2],[325,4.7],[392,13],[469,24],[589,29],[700,13],[785,4.2]]);
channel(sc,'["portal_power"]',[[301,6.3],[325,5.3],[369,3.57],[469,1.63],[589,1.74],[666,1.32],[728,.29],[744,.19]]);
for(const k of ['Gate foot','Gate face','Gate uplight 1','Gate uplight -1','Gate key']){
 const l=obj(k).data,e=l.energy;
 channel(l,'energy',[[301,e],[325,e],[385,e*.28],[469,e*.06],[589,e*.09],[690,e*.04]]);
}
const report=wide();sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_return.blend'});
return {report,at:sc.camera.location.toArray(),matrix:K.matrix_world.toArray(),validation:await ba.scene.validate({})};

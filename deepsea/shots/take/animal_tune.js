import {wide,channel,sceneKey} from './rig.js';
import {keys} from './motion.js';
import {dsl,material,Geo,toObject,TAU,smooth} from './core.js';
const {dir}=params;
if(params.reload)await ba.session.open({path:dir+'/animal_town.blend'});
const sc=C.scene,obj=k=>D.objects.get(k),K=obj('Kingdom'),S=K['units_per_carrier'],{hypot,abs,min,max}=Math;
const vis=(o,pairs)=>keys(o,'hide_render',pairs,{ease:'CONSTANT'});
// Retain the cliff and the lip in silhouette, bring the deep stonework into render only as its details become visible.
for(const o of Array.from(sc.objects)){
 if(o.parent?.name==='Well | common axis'&&o.type==='MESH'&&!['Well | Cliff','Well | lip','Well | Seal','Well | Seal bezel'].includes(o.name)){
  vis(o,[[301,1],[565,0]]);
 }
 if(o.parent?.name==='Kingdom'&&(/^(head|Warden |Lamp |Orb |Road|Colonnade|City|Seabed|Rubble|Beacon haze|Gate stair)/.test(o.name)))vis(o,[[301,0],[740,1]]);
 if(o.type==='LIGHT'&&(/^(Head light|Gate uplight|Gate face|Gate foot|Well \| zenith)/.test(o.name)))o.data.use_shadow=false;
}
obj('Beyond').scale=[.743,.743,.743];
const m=obj('Saddle | mantle').data,p=new Float32Array(m.vertices.length*3);
m.vertices.foreach_get('co',p);
for(let i=0;i<p.length;i+=3){
 const x=p[i],y=p[i+1],a=hypot(x/382,(y-300)/979);
 p[i+2]-=336*smooth(.87,1.031,a)+.2*smooth(.7,.91,a);
}
m.vertices.foreach_set('co',p);m.update();
// The rim light gets lost over four kilometres. Compensate only in the middle of the move.
for(const [n,k] of [['Pale shaft',3.2],['Shoulder',3.1],['Shallow water',2.4],['Refraction',1.73],['Under ice',1.55]]){
 const l=obj(n).data,E=l.energy;channel(l,'energy',[[301,E],[325,E],[399,E*(1+.32*(k-1))],[459,E*k],[593,E*k],[708,E]]);
}
const F=dsl(D.node_groups.get('DeepFog')),fog=D.node_groups.get('DeepFog');
sceneKey('surface_path',[[301,1],[325,1],[400,.79],[455,.55],[575,.55],[675,.82],[745,1]]);
const a=fog.nodes.get('Math.024');F.put(a,0,F.times(-S,F.attr('surface_path','VIEW_LAYER').fac));
const report=wide();
sc.frame_set(469);
await ba.session.save({path:dir+'/animal_tune.blend'});
return {report,validation:await ba.scene.validate({}),eevee:sc.eevee.use_raytracing,blur:sc.render.use_motion_blur};

import {V,TAU,clamp,lerp,smooth,gauss,rng,fbm,Geo,toObject,material,dsl} from './core.js';
import {keys,travel} from './motion.js';
import {Vector} from 'mathutils';
const {dir,scale=20}=params,{PI,cos,sin,abs,min,max,sqrt,hypot}=Math;
await ba.session.open({path:dir+'/../carrier/scene.blend'});
const sc=C.scene,obj=k=>D.objects.get(k),rig=obj('Carrier'),cam=sc.camera,sub=obj('vessel');
const pairs=fn=>Array.from({length:89},(_,i)=>[301+6*i,fn(12.5+i/4)]);
const prop=(k,fn)=>{sc[k]=.5;keys(sc,'["'+k+'"]',pairs(fn))};
const at=(o,fn)=>travel(o,301,823,(_,f)=>fn((f-1)/24),{step:4});
const old=t=>t-16.65, raised=t=>smooth(2.7,6.12,t)*(1-smooth(6.14,9.9,t));
const dusk=t=>smooth(2.16,4.62,t)*(1-smooth(7.34,9.82,t));
const amplitude=t=>smooth(.45,3.95,t)*(1-.69*smooth(6.7,9.85,t));
const restore=(x,t)=>6*amplitude(t)*cos(.023*x+(t-5.76)*.62)-6*gauss(x-9,49);
sc.frame_set(133);sc.animation_data_clear();sc.frame_start=301;sc.frame_end=823;
sc.view_settings.exposure=0;sc.render.filepath='//animal_previews/';sc.render.fps=24;
sc.world.node_tree.animation_data_clear();
for(const n of Array.from(sc.world.node_tree.nodes))if(n.bl_idname==='ShaderNodeBackground')n.inputs[1].default_value=n.inputs[1].default_value>.8?1:.32;
const K=D.objects.new('Kingdom',null);sc.collection.objects.link(K);K.location=[-17,0,2.4];K.rotation_euler=[0,0,-PI/2];K.scale=[1/scale,1/scale,1/scale];K['units_per_carrier']=scale;
rig.animation_data_clear();rig.location=[0,0,0];rig.scale=[-1,1,1];
cam.animation_data_clear();cam.parent=K;cam.data.clip_start=.012;cam.data.clip_end=1600;cam.data.dof.use_dof=false;
sub.animation_data_clear();sub.parent=K;sub.scale=[1,1,1];sub.location=[0,505,-14];
const discard=['Keeper','Last lamp','Votive','Lamp mist','Drowned arcade','Windrows of silt','Rooms without roofs','Rubble in the lanes','Broken towers','Tradesmen','Scars','Barnacle colonies','Spilling silt','Grains'];
for(const name of discard){const o=obj(name);if(o){o.hide_render=true;o.hide_viewport=true;}}
for(const k of ['Under ice','Refraction','Shallow water','Shoulder','Pale shaft','Shallows | leading edge']){
 const l=obj(k);l.data.animation_data_clear();l.location[0]*=-1;
 const aim=l.rotation_euler.to_quaternion().matmul(Vector([0,0,-1])).toArray();
 aim[0]*=-1;l.rotation_euler=Vector(aim).to_track_quat('-Z','Y').to_euler();
 if(k==='Shallows | leading edge')keys(l.data,'energy',pairs(t=>161000*smooth(2.25,5.55,old(t))*(1-smooth(6.25,8.35,old(t)))));
}
for(const o of Array.from(sc.objects))if(o.parent?.name==='vessel'&&o.type==='LIGHT'){
 const l=o.data;l.animation_data_clear();l.energy/=scale*scale;l.shadow_soft_size/=scale;l.cutoff_distance/=scale;
}
prop('submerged',t=>1);prop('burial',t=>dusk(old(t)));prop('vigil',t=>0);
prop('far_light',t=>.36+.53*smooth(13,18,t));prop('eddies',t=>smooth(2,9.8,old(t)));
prop('haze_density',t=>lerp(.0036,.00036,smooth(11,19.5,t))+.0032*smooth(24.5,32,t));
const fin=obj('Pectoral');fin.animation_data_clear();
at(fin,t=>[52,17,-23.3+restore(52,old(t))]);
travel(fin,301,823,(_,f)=>{const v=raised(old((f-1)/24));return [(-15+25*v)*PI/180,-.46*(.73+.27*v),.8]},{step:4,path:'rotation_euler'});
for(const k of ['Pectoral','Acorn colonies | fin']){
 const sk=obj(k).data.shape_keys;sk.animation_data_clear();
 keys(sk,'key_blocks["Resistance"].value',pairs(t=>1.67*(raised(old(t)-.63)-raised(old(t)))));
}
// Lock the ridge underneath the city. The pressure wave travels in from either end; the lower flank can still flex.
for(const k of ['Ridge','Fouling','Alluvium','Cloudlets']){
 const o=obj(k),m=o.data,sk=m.shape_keys,b=sk.key_blocks.get('Rest'),n=m.vertices.length;
 const rest=new Float32Array(n*3);b.data.foreach_get('co',rest);sk.animation_data_clear();
 for(const [key,weight] of [['Lift',t=>amplitude(t)*cos((t-5.76)*.62)],['Travel',t=>amplitude(t)*sin((t-5.76)*.62)]]){
   const ks=sk.key_blocks.get(key),q=new Float32Array(n*3);ks.data.foreach_get('co',q);
   for(let i=0;i<q.length;i+=3){
    const x=rest[i],y=rest[i+1],z=rest[i+2],w=max(smooth(30,63,abs(x)),.49*smooth(-4,-22,z));
    q[i+2]=lerp(z,q[i+2],w);q[i+1]=lerp(y,q[i+1],w);
   }
   ks.data.foreach_set('co',q);keys(sk,'key_blocks["'+key+'"].value',pairs(t=>weight(old(t))));
 }
 if(sk.key_blocks.get('Release'))keys(sk,'key_blocks["Release"].value',pairs(t=>smooth(2.38,9.1,old(t))*1.26-.48));
}
// Reuse carrier's cold water; remove shot-specific near-plane clamps. Fog density is per kingdom unit.
const fog=D.node_groups.get('DeepFog'),F=dsl(fog),f=k=>fog.nodes.get(k);
fog.animation_data_clear();
F.put(f('Math'),1,0);
F.put(f('Math.002'),1,F.times(-scale,F.attr('haze_density','VIEW_LAYER').fac));
for(const k of ['Map Range','Map Range.003']){
 const node=f(k);F.put(node,1,229);F.put(node,2,363);
}
for(const nt of [sc.world.node_tree,fog]){
 const N=dsl(nt);
 for(const n of Array.from(nt.nodes))if(n.bl_idname==='ShaderNodeVectorMath'&&n.operation==='SUBTRACT'&&!n.inputs[0].is_linked&&n.inputs[0].default_value[0]===-86)n.inputs[0].default_value=[86,-104,94];
}
const sea=D.node_groups.get('DeepColor'),N=dsl(sea);
const ray=sea.nodes.get('Vector Math'),p=sea.nodes.get('Vector Math.006');
N.put(ray,0,N.vmath('MULTIPLY',ray.inputs[0].links[0].from_socket,[-1,1,1]));
N.put(p,0,N.vmath('MULTIPLY',p.inputs[0].links[0].from_socket,[-1,1,1]));
const world=sc.world.node_tree;
for(const n of Array.from(world.nodes))if(n.bl_idname==='ShaderNodeVectorMath'&&n.operation==='DOT_PRODUCT'&&!n.inputs[1].is_linked&&n.inputs[1].default_value[0]<0)n.inputs[1].default_value=[.417,-.899,-.122];
const hole=(m)=>{
 const nt=m.node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(o=>o.bl_idname==='ShaderNodeOutputMaterial');
 const [x,y,z]=N.sep(N.geom('Position')),r=N.vmath('LENGTH',N.comb(N.minus(x,640/scale-17),y,0));
 const hole=N.times(N.lt(r,164/scale),N.gt(z,-24));
 N.put(out,'Surface',N.mixs(hole,out.inputs.get('Surface').links[0].from_socket,N.glass0()));
};
hole(obj('Ridge').data.materials[0]);
const snow=obj('Seston');snow.scale=[-1,1,1];
sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_base.blend'});
return {matrix:K.matrix_world.toArray(),lights:obj('Pale shaft').data.energy,fin:fin.location.toArray()};

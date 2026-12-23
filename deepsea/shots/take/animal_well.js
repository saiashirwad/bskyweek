import {V,Geo,toObject,dsl,rng,material,clamp,smooth,TAU} from './core.js';
import {light} from './sea.js';
import {keys} from './motion.js';
const {root,dir}=params;
await ba.session.open({path:dir+'/animal_avenue.blend'});
const sc=C.scene,K=D.objects.get('Kingdom'),S=1/K.scale[0];
const well=D.objects.new('Well | common axis',null);sc.collection.objects.link(well);well.parent=K;well.location=[0,640,0];well.rotation_euler=[0,0,-.3];
const stone=D.materials.get('Marl'),dark=D.materials.get('Drowned ashlar');
const assign=(o,m)=>{o.data.materials.clear();o.data.materials.append(m);};
const fog=m=>{for(const n of Array.from(m.node_tree.nodes))if(n.bl_idname==='ShaderNodeGroup'&&n.node_tree?.name.startsWith('DeepFog'))n.node_tree=D.node_groups.get('DeepFog');};
const names=['Cliff','Street','Piers','Street bed','Paving','Pier tops','Worn flags','Deposits between the flags','Hero galleries','Warden 019','Orb 019','Lamp 019','Bridges','Bridge decks','Seal','Seal bezel','Orb 015','Lamp 015','Warden 015'];
const pieces=D.libraries.load(root+'/shots/well/scene.blend',{objects:names}).objects;
const gold=[1,.62,.26],cold=[.42,.80,.95],amber=material('Well | ember',N=>N.out(N.fog(N.emit(gold,6.15))));
const dims=[];
sc['tracery']=.5;sc['tracery']=1;
for(const o of pieces){
 if(!o)throw Error('Missing well part');
 const n=o.name.split('.')[0];sc.collection.objects.link(o);o.parent=well;o.name='Well | '+n;o.animation_data_clear();
 if(o.type==='LIGHT'){
  const l=o.data;l.animation_data_clear();l.energy/=S*S;l.shadow_soft_size/=S;l.cutoff_distance/=S;
 }else if(n==='Seal'||n==='Warden 019'){
  fog(o.data.materials[0]);
 }else if(n.startsWith('Orb ')){
  assign(o,amber);o.visible_shadow=false;
 }else if(n!=='Street')assign(o,/Piers|Hero galleries|Bridge|Warden/.test(n)?stone:dark);
 if(n==='Warden 019'||n==='Orb 019'||n==='Cliff')dims.push([n,o.location.toArray(),o.data.vertices.length]);
}
for(const o of Array.from(D.objects))if(/^Bay [0-9]{3}$/.test(o.name))assign(o,stone);
const lamp=light('POINT','Well | rising gold',[0,0,-354],{energy:3.9e5/S/S,color:gold,size:16/S,range:398/S,shadow:false});lamp.parent=well;
const spill=light('POINT','Well | light in the throat',[0,0,-93],{energy:6.8e4/S/S,color:gold,size:14/S,range:185/S,shadow:false});spill.parent=well;
const crest=light('SPOT','Well | zenith',[-40,-30,330],{to:[20,20,-150],color:cold,energy:3.7e6/S/S,size:23/S,angle:80,blend:.8});crest.parent=well;
const fill=light('AREA','Well | side light',[-50,18,78],{to:[-52,-20,-65],color:cold,energy:5700/S/S,size:86/S,shadow:false});fill.parent=well;
const g=new Geo();g.lathe([[158,-12],[155,.2],[154,1],[154,2.9],[151,3.6],[151,5.3],[156,5.3],[157,4.9],[161,4.8],[164,1],[171,-1],[178,-13]],192);
const lip=await toObject(g,'Well | lip',{mats:[stone],sharp:35});lip.parent=well;
sc.frame_set(469);
await ba.session.save({path:dir+'/animal_well.blend'});
return {dims,well:well.matrix_world.toArray(),validation:await ba.scene.validate({})};

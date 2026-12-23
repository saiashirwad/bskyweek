// Rebuild from the pre-revision city. Keep the established camera, gate,
// orbs and light animation. All transforms below are local to Kingdom.
import {dsl} from 'core.js';
import {channel,sceneKey,wide} from './rig.js';
import {nearRuins} from './near_ruins.js';
const {dir,root}=params;
await ba.session.open({path:dir+'/pull/animal_before.blend'});
wide();
const sc=C.scene,K=D.objects.get('Kingdom'),fog=D.node_groups.get('DeepFog');
const asset=root+'/concepts/avenue_video.blend',scale=K.scale[0];
const mixKey='avenue_water',close=N=>N.attr(mixKey,'VIEW_LAYER').fac;
sceneKey(mixKey,[[391,1],[437,1],[456,.95],[470,.84],[482,.63],[494,.29],[503,.06],[510,0]]);
const names=Array.from({length:12},(_,i)=>'Warden '+String(i).padStart(3,'0'));
// Extinguish the amber in the upper windows as the procession recedes.
// Only the keyed emission of the tenements uses this property.
const windowCurve=sc.animation_data.action.fcurve_ensure_for_datablock(sc,'["high_windows"]');
sceneKey('high_windows',[[391,windowCurve.evaluate(391)],[450,windowCurve.evaluate(450)],[462,2.72],[476,1.59],[489,.52],[500,.10],[510,0]]);
const added=D.libraries.load(asset,{objects:[...names,'Shaft sky']}).objects;
const record=[],touched=new Set();
function steps(o,rows){
 const fc=channel(o,'hide_render',rows);
 for(const pt of Array.from(fc.keyframe_points))pt.interpolation='CONSTANT';
}
function intoCity(o){
 o.animation_data_clear();sc.collection.objects.link(o);o.parent=K;
 o.hide_viewport=false;
}
function water(mat){
 const nt=mat.node_tree;
 for(const g of Array.from(nt.nodes))if(g.bl_idname==='ShaderNodeGroup'&&g.node_tree?.name.startsWith('DeepFog'))g.node_tree=fog;
}
function weather(mat){
 if(touched.has(mat.name))return;
 touched.add(mat.name);
 water(mat);
 const nt=mat.node_tree,N=dsl(nt),amount=close(N);
 const stone=nt.nodes.get('Principled BSDF');
 if(!stone)throw Error('Missing carve shader on '+mat.name);
 const p=N.coord(),z=N.sep(p)[2];
 // The graze of the lamp on the inner face is warm. Blue ambient light
 // catches the hood. Dull the pale silt on the treads below the mantle.
 const near=N.map(N.vmath('DISTANCE',p,[0,1.86,5.62]),1.35,3.65,1,0,'SMOOTHSTEP');
 const front=N.map(N.sep(p)[1],-.48,1.27,0,1,'SMOOTHSTEP');
 const lit=N.times(near,front),step=N.map(z,-.23,.56,1,0,'SMOOTHSTEP');
 const surface=N.mixc(step,[.24,.21,.19],[.068,.064,.054]);
 const warm=N.mixc(lit,surface,[1.12,.89,.62]);
 const col=stone.inputs.get('Base Color').links[0].from_socket;
 N.put(stone,'Base Color',N.vmath('MULTIPLY',col,N.mixc(amount,[1,1,1],warm)));
 const spec=stone.inputs.get('Specular IOR Level').default_value;
 N.put(stone,'Specular IOR Level',N.times(spec,N.minus(1,N.times(amount,.9))));
 // Relief distance is in world units, unlike the object-space grain.
 for(const n of Array.from(nt.nodes))if(n.type==='BUMP'){
  const d=n.inputs.get('Distance').default_value;
  N.put(n,'Distance',N.times(d,N.minus(1,N.times(amount,1-scale))));
 }
}
for(const name of names){
 const o=added.find(q=>q.name.startsWith(name)),old=D.objects.get(name);
 if(!o||!old)throw Error('Missing '+name);
 const delta=Math.max(...['location','rotation_euler','scale'].flatMap(path=>o[path].toArray().map((v,i)=>Math.abs(v-old[path][i]))));
 if(delta>.0001)throw Error('Misregistration '+name+' '+delta);
 intoCity(o);o.name=name+' | avenue';
 const fc=old.animation_data.action.fcurve_ensure_for_datablock(old,'hide_render');
 const tail=Array.from(fc.keyframe_points).map(p=>p.co.toArray()).filter(([f])=>f>510);
 if(fc.evaluate(510)>.5||!tail.length)throw Error('Unexpected LOD timing on '+name);
 const swap=510-Math.floor(Number(name.slice(-3))/2)*2;
 steps(old,[[391,1],[swap,0],...tail]);steps(o,[[391,0],[swap,1]]);
 weather(o.data.materials[0]);
 record.push([name,old.data.vertices.length,o.data.vertices.length,delta,swap]);
}
const shafts=added.find(o=>o.name.startsWith('Shaft sky'));
intoCity(shafts);steps(shafts,[[391,0],[510,1]]);
const ray=shafts.data.materials[0];water(ray);
const S=dsl(ray.node_tree),sun=ray.node_tree.nodes.get('Emission');
S.put(sun,'Strength',S.times(sun.inputs.get('Strength').links[0].from_socket,S.times(close(S),params.rays??1.08)));
// Cool open water beyond the upper corners. The same water is used for
// haze in front of distant masonry so that the skyline keeps its depth.
const deep=D.node_groups.get('DeepColor'),A=dsl(deep);
const out=Array.from(deep.nodes).find(n=>n.type==='GROUP_OUTPUT'&&n.is_active_output);
const base=out.inputs[0].links[0].from_socket;
const dirZ=A.sep(deep.nodes.get('Group Input').outputs[0])[2];
const horizon=A.map(dirZ,-.2,.48,.62,1,'SMOOTHSTEP');
const tint=A.vmath('SCALE',params.tint??[.6,.51,.49],undefined,horizon);
A.put(out,0,A.vmath('MULTIPLY',base,A.mixc(close(A),[1,1,1],tint)));
// Absorb the excess overhead fill on the old road and fragments.
for(const [name,keep] of [['Warden stone',.25],['Road stone',.22],['Avenue | settled basalt',.52],['Head stone',.25],['Drowned ashlar',.49],['Marl',.58]]){
 const mat=D.materials.get(name),nt=mat?.node_tree;if(!nt)continue;
 const N=dsl(nt),amount=N.times(close(N),1-keep);
 for(const g of Array.from(nt.nodes))if(g.type==='GROUP'&&g.node_tree?.name==='DeepFog'&&g.inputs[0].is_linked){
  N.put(g,0,N.mixs(amount,g.inputs[0].links[0].from_socket,N.emit([0,0,0],0)));
 }
}
sc.frame_set(391);C.view_layer.update();
const ruins=params.skipRuins?null:await nearRuins(root,K);
// Match the avenue's mineral rind in world units on the new masonry.
for(const name of ['Near | marl','Near | weed','Near | flutes']){
 const mat=D.materials.get(name);if(!mat)continue;
 const nt=mat.node_tree,N=dsl(nt),mix=close(N);
 const stone=nt.nodes.get('Principled BSDF'),base=stone.inputs.get('Base Color').links[0].from_socket;
 N.put(stone,'Base Color',N.vmath('SCALE',base,undefined,N.minus(1,N.times(mix,params.recess??.75))));
 N.put(stone,'Specular IOR Level',N.times(.5,N.minus(1,N.times(.92,mix))));
 for(const n of Array.from(nt.nodes))if(n.type==='BUMP'){
  N.put(n,'Distance',n.inputs.get('Distance').default_value*scale);
 }
}
sc.frame_set(391);C.view_layer.update();
const validation=await ba.scene.validate({});
if(!validation.ok)throw Error(JSON.stringify(validation));
if(params.save)await ba.session.save({path:dir+'/pull/animal_candidate.blend'});
return {record,materials:Array.from(touched),ruins,validation};

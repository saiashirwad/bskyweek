import bpy from 'bpy';
import {costume} from 'costume.js';
import {keys} from 'motion.js';
import {Geo,material,toObject,smooth,lerp,TAU,dsl} from 'core.js';
import {light} from 'sea.js';
import {people,CENTER,DOWN} from 'crowd.js';
import {eye,lamp,roadZ,project} from './camera.js';
const D=bpy.data,C=bpy.context;
const {cos,sin,PI}=Math;
const key=(o,path,rows,index=-1)=>keys(o,path,rows,{index,ease:'LINEAR'});
export async function placeLight(globe,power=3.4){
 const node=globe??D.objects.new('The gift',D.libraries.load(C.scene['road_root']+'/second/person/person.blend',{objects:['Seed lamp']}).objects[0].data);
 if(!globe){
  C.scene.collection.objects.link(node);node.location=lamp;
  node['glow']=.999;node.visible_shadow=false;
  const wick=light('POINT','Light | gold on stone',[0,0,.011],{color:[1,.50,.164],energy:power,size:.046,shadow:false,range:.97});wick.parent=node;
 }
 const m=material('A drop in the water',N=>{
  const f=N.pow(N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming'))),12.6);
  N.out(N.adds(N.glass0(),N.emit([1,.54,.145],N.times(.16,f))));
 },{blend:true});
 const shell=new Geo();shell.sphere(0,0,0,.266,56,32);
 const o=await toObject(shell,'A drop in the water',{mats:[m]});o.parent=node;o.visible_shadow=false;
 return node;
}
// The corrective key cancels only the Empty arm pose, keeping the
// existing kneel, gait and current on the same mesh up to the last step.
function foldHands(robe){
 const {geo,labels}=costume('near');
 if(labels.length!==robe.data.vertices.length)throw Error('Costume mismatch');
 const pose=robe.shape_key_add({name:'Fold the cuffs',from_mix:false});
 const old=new Float32Array(geo.p.length),dst=new Float32Array(geo.p.length);
 robe.data.shape_keys.key_blocks.get('Empty').data.foreach_get('co',old);
 for(let i=0;i<labels.length;i++){
  const a=3*i,x=geo.p[a],y=geo.p[a+1],z=geo.p[a+2],part=labels[i];
  let X=x,Y=y,Z=z;
  if(part==='sleeve'){
   const tip=smooth(.013,.077,y)*smooth(.30,.245,z);
   X=x*(.79-.52*tip);Y=y*.76+.009*tip;Z=z-.02*tip;
  }else if(['palm','digit','thumb'].includes(part)){
   X=x*.24;Y=.052+.18*(y-.10);Z=.213+.34*(z-.25);
  }else if(['mantle','tunic','stole','shawl'].includes(part)){
   X=x*(.86-.14*smooth(.186,.017,z));
   Y=y*(1-.125*smooth(.17,.02,z));
  }
  dst.set([x+X-old[a],y+Y-old[a+1],z+Z-old[a+2]],a);
 }
 pose.data.foreach_set('co',dst);
 const rows=[[1,0],[270,0],[274,.37],[277,.8],[282,1],[456,1]];
 key(pose,'key_blocks["Fold the cuffs"].value',rows);
 C.scene['hands_free']=.5;
 key(C.scene,'["hands_free"]',rows);
}
export async function leaving(root){
 const cast=people(root),walk=[[1,1],[106,1],[121,0],[263,0],[283,.76],[293,1],[456,1]],
 kneel=[[1,0],[193,0],[204,.043],[217,.35],[237,.92],[247,1],[255,1],[266,.81],[280,.16],[286,0],[456,0]],
 empty=[[1,0],[253,0],[264,.25],[283,1],[456,1]];
 const {body,lamp:seed,carry,ember,robe}=cast.person({name:'The last traveller',mode:'walk',lod:'near',walk,kneel,empty,period:1.44,phase:.14,glow:1,power:1,first:1,last:456,lampKeys:false});
 foldHands(robe);
 ember.location=[0,0,.011];key(ember.data,'energy',[[1,1],[199,1],[247,3.4],[456,3.4]]);
 const angle=Math.atan2(-.5,1)-PI/2,where=[lamp[0]+sin(angle)*DOWN[1],lamp[1]-cos(angle)*DOWN[1],roadZ];
 function path(f){
  const enter=Math.max(0,120-f)*.4/24,leave=Math.min(2.03,Math.max(0,f-289)*.4/24);
  const turn=smooth(92,119,f)-smooth(270,296,f);
  const yaw=lerp(-PI,angle,turn)+.24*smooth(276,289,f)+.166*smooth(300,323,f)-.23*smooth(346,377,f);
  const circle=smooth(262,294,f);
  const step=smooth(270,284,f),clear=smooth(278,297,f);
  const across=.356*circle+.177*step-.039*clear;
  // Move laterally on the far side of the lamp before facing the camera.
  return [[where[0]+.14*smooth(118,1,f)+across+leave*.124+.32*smooth(300,374,f),where[1]+enter-leave+.095*sin(PI*circle)+.072*(step-clear),roadZ],yaw];
 }
 const times=Array.from({length:456},(_,i)=>i+1);
 for(let j=0;j<3;j++)key(body,'location',times.map(f=>[f,path(f)[0][j]]),j);
 key(body,'rotation_euler',times.map(f=>[f,path(f)[1]]),2);
 seed.parent=null;
 function globe(f){
  if(f>=247)return lamp;
  const [p,theta]=path(f),[u,v,z]=carry(f);
  return [p[0]+u*cos(theta)-v*sin(theta),p[1]+u*sin(theta)+v*cos(theta),p[2]+z];
 }
 for(let j=0;j<3;j++)key(seed,'location',times.map(f=>[f,globe(f)[j]]),j);
 await placeLight(seed);
 // Keep the mesh opaque. The fin shades it before it clears the shot.
 // Occlusion under the lintel cuts the cold light. The lamp grazes
 // the back of the hood from a progressively lower angle.
 for(const slot of Array.from(robe.material_slots)){
  const mat=slot.material.copy();slot.link='OBJECT';slot.material=mat;
  const tree=mat.node_tree,N=dsl(tree);
  const out=Array.from(tree.nodes).find(n=>n.type==='OUTPUT_MATERIAL');
  const source=out.inputs[0].links[0].from_socket;
  const p=N.geom('Position'),y=N.sep(p)[1],toLamp=N.vmath('SUBTRACT',lamp,p);
  const roadLight=N.attr('shelter','VIEW_LAYER').fac;
  const edge=N.pow(N.minus(1,N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')))),2.2);
  const gain=N.times(N.map(N.vmath('LENGTH',toLamp),.24,1.08,.99,0,'SMOOTHSTEP'),N.map(y,-68.67,-69.11,0,1,'SMOOTHSTEP'));
  const weight=N.times(gain,N.pow(edge,N.map(y,-68.82,-70.70,.62,2.1)));
  const ambient=N.emit([.0011,.0038,.0043],1);
  const outline=N.emit([.23,.56,.77],N.times(N.times(.071,edge),roadLight));
  const holding=N.adds(N.adds(N.mixs(roadLight,ambient,source),outline),N.emit([1,.47,.13],N.times(.48,weight)));
  // Only cloth left of the spine and turning towards the lamp catches
  // the warm glancing light. The pleats occlude each other on the return.
  const center=N.add('ShaderNodeObjectInfo').outputs.get('Location');
  const dx=N.sep(N.vmath('SUBTRACT',p,center))[0];
  const left=N.map(dx,-.006,-.045,0,1,'SMOOTHSTEP');
  const side=N.map(N.sep(N.geom('Normal'))[0],-.14,-.8,0,1,'SMOOTHSTEP');
  const near=N.map(N.vmath('LENGTH',toLamp),.24,1.14,1,0,'SMOOTHSTEP');
  const rim=N.times(near,N.times(left,N.times(side,N.pow(edge,.92))));
  const dark=N.emit([.00038,.00079,.00092],roadLight);
  const emptyLight=N.adds(dark,N.emit([1,.44,.11],N.times(rim,.37)));
  N.put(out,0,N.mixs(N.attr('hands_free','VIEW_LAYER').fac,holding,emptyLight));
 }
 key(robe,'hide_render',[[1,0],[358,0],[359,1]]);
 return {where,lamp:globe(247),screen:project(globe(247))};
}



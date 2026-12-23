// Open the lighter avenue_video scene. The first 216 frames are reused.
import {mount,channel,sceneKey} from './rig.js';
import {apron} from './apron.js';
import {pivot,fog} from './water.js';
import {dsl} from 'core.js';
import {retime} from './pace.js';
import {SCALE} from './take.js';
const sc=C.scene,ob=n=>D.objects.get(n),k=pivot();
const at=f=>Math.round(retime(f));
const moved=rows=>rows.map(([frame,value])=>[at(frame),value]);
// Move just the gate light and water animation. Ambient swimmers and
// drifting sediment keep their original natural speed.
for(const target of [sc,...Array.from(sc.objects).filter(o=>o.type==='LIGHT'&&o.name.startsWith('Gate')).map(o=>o.data)]){
 const action=target.animation_data?.action;
 if(!action)continue;
 for(const fc of Array.from(action.layers[0].strips[0].channelbags[0].fcurves)){
  if(!['["portal"]','["depth"]','energy'].includes(fc.data_path))continue;
  const pts=fc.keyframe_points,n=pts.length;
  if(n===0||pts[n-1].co[0]<=217)continue;
  const k=pts[n-1];
  const end=k.co[0],value=k.co[1],rows=[];
  for(let f=217;f<end;f++)rows.push([retime(f),fc.evaluate(f)]);
  rows.push([retime(end),value]);
  pts.clear();pts.add(rows.length);pts.foreach_set('co',new Float32Array(rows.flat()));
  for(const pt of Array.from(pts))pt.interpolation='LINEAR';
  fc.update();
 }
}
sc.frame_set(217);
for(const o of Array.from(sc.objects))if(!o.parent&&o.name!=='Kingdom')o.parent=k;
const info=mount(k,ob('Vessel root'),217,439);
await apron(k,ob('Seabed'),ob('Road'));
// The animal set owns the silhouettes beyond the road. Preserve the
// per-face interior slots while using the avenue's water and stone.
const ridge=['Broken towers','Drowned arcade','Rooms without roofs','Rubble in the lanes'];
const names=[...['exposed rooms','fallen stone','broken keeps'].map(s=>'Outer wards | '+s),...ridge];
const outer=D.libraries.load(params.root+'/shots/take/animal.blend',{objects:names}).objects;
// The reused avenue ends without these ruins. Fade only their material
// copies, bringing the distant skyline up before the stones by the road.
sceneKey('ruin_reveal',[[217,0],[380,1]]);
function emerging(name,delay){
 const m=D.materials.get(name).copy();
 m.name='Emerging | '+name;
 const tree=m.node_tree,M=dsl(tree);
 const out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
 const lit=out.inputs.get('Surface').links[0].from_socket;

 const time=M.attr('ruin_reveal','VIEW_LAYER').fac;
 const alpha=M.map(M.math('SUBTRACT',time,delay),0,.66,0,1,'SMOOTHSTEP');
 M.put(out,'Surface',M.mixs(alpha,M.glass0(),lit));
 return m;
}
const stages=[0,.22,.34].map(delay=>[emerging('Gate stone',delay),emerging('Seabed',delay)]);
for(const name of names){
 const o=outer.find(item=>item?.name===name);
 if(!o)throw Error('Missing '+name+' in animal.blend');
 sc.collection.objects.link(o);
 o.parent=k;
 o.visible_shadow=false;
 channel(o,'hide_render',[[217,1],[218,0],[439,0]]);
 if(ridge.includes(name)){
   // These four meshes are in the mirrored Carrier's local units.
   o.rotation_mode='XYZ';
   o.rotation_euler=[0,0,Math.PI/2];
   o.scale=[-SCALE,SCALE,SCALE];
   o.location=[0,17*SCALE,-2.4*SCALE];
 }
 const [facade,interior]=stages[ridge.includes(name)?2:name.endsWith('broken keeps')?0:1];
 for(let i=0;i<o.material_slots.length;i++)o.material_slots[i].material=i===0?facade:interior;
}
info.outer=names;
sc.camera.data.clip_end=2400;
fog(moved([[217,10],[260,10],[301,0]]));
// The original set only has water for 420 units. Fade that local scatter
// as the complete ridge comes into focus, retaining distance fog.
const volume=D.materials.get('Haze').node_tree,N=dsl(volume);
const scatter=Array.from(volume.nodes).find(n=>n.bl_idname==='ShaderNodeVolumeScatter');
const sock=scatter.inputs.get('Density'),src=sock.links[0].from_socket;
sceneKey('close_water',moved([[217,1],[256,1],[274,.84],[301,.39],[325,.05]]));
N.put(scatter,'Density',N.times(src,N.attr('close_water','VIEW_LAYER').fac));
const data=ob('Vessel root');
for(const o of Array.from(sc.objects))if(o.parent?.name===data.name&&o.type==='LIGHT'){
 const energy=o.data.energy;
 channel(o.data,'energy',moved([[217,energy],[264,energy],[301,energy*.55],[325,energy*.15]]));
}
// Bring the emitter to the gate moulding as the camera swings off axis.
// Its projected radius stays larger than the opening throughout.
const disk=ob('Beyond');
channel(disk,'location',moved([[217,454],[251,454],[271,447],[292,417],[301,406.8]]),1);
for(let i=0;i<3;i++)channel(disk,'scale',moved([[217,1.34],[251,1.34],[271,1.21],[292,.88],[301,.743]]),i);
sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;
// Retire the small swimmer above the gate as we leave the avenue.
const oldAnimal=ob('Leviathan');
sceneKey('swimmer_fade',moved([[217,0],[225,.08],[244,.63],[257,.96],[265,1]]));
for(const material of Array.from(oldAnimal.data.materials)){
 const tree=material.node_tree, M=dsl(tree);
 const out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
 const lit=out.inputs.get('Surface').links[0].from_socket;
 M.put(out,'Surface',M.mixs(M.attr('swimmer_fade','VIEW_LAYER').fac,lit,M.glass0()));
}
channel(oldAnimal,'hide_render',moved([[217,0],[264,0],[265,1],[325,1]]));
sc.frame_set(at(301));
if(!oldAnimal.hide_render)throw Error('Swimmer still visible');
if(Math.abs(sc['close_water']-.39)>.001)throw Error('Avenue haze lost fractional keys');
sc.frame_set(217);
return info;

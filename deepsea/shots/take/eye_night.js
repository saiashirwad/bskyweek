// Start from the approved unmounted shaft. Run well.js only after this pass.
// The stored snapshot is always pre-mount, so the production rig is applied once.
import {dsl,Geo,material,toObject,smooth} from 'core.js';
import {sceneKey,channel} from './rig.js';
const {dir}=params;
await ba.session.open({path:dir+'/shaft.blend'});
const sc=C.scene;
if(D.objects.get('Kingdom') || D.node_groups.get('Pectoral penumbra'))throw Error('Use the membrane-only shaft');
sc.frame_set(1201);
const attr=(N,key)=>N.attr(key,'VIEW_LAYER').fac;
function surface(name,shade){
 const nt=D.materials.get(name).node_tree,N=dsl(nt);
 const out=Array.from(nt.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial'&&n.is_active_output);
 const src=out.inputs.get('Surface').links[0].from_socket;
 N.put(out,'Surface',shade(N,src));
}

// The same 28 samples as the shadow in the avenue. The mesh is read from
// the pre-pose copy of the animal, never linked to this scene or the camera.
const fin=D.libraries.load(dir+'/animal_pre_fin.blend',{objects:['Pectoral']}).objects[0];
const mesh=fin.data,count=mesh.vertices.length;
const co=new Float32Array(count*3),data=new Float32Array(count*4),edge=[];
mesh.vertices.foreach_get('co',co);mesh.attributes.get('dat').data.foreach_get('color',data);
for(let i=0;i<count;i++)if(data[4*i+1]>.9999)edge.push([data[4*i],co[3*i]]);
if(edge.length<100)throw Error('Incomplete fin edge');
const profile=Array.from({length:28},(_,i)=>{
 const u=i/27,v=.15+.56*u;
 return [u,edge.reduce((a,b)=>Math.abs(b[0]-v)<Math.abs(a[0]-v)?b:a)[1]/25];
});
D.objects.remove(fin,{do_unlink:true});

// Oblique sunlight projects the shape across different depths as the lens
// descends. The end of the stroke is softer than its leading edge.
sceneKey('fin_distance',[[1201,-176],[1228,-176],[1234,-121],[1240,-85],[1255,-15],[1268,56],[1280,132],[1292,194],[1310,270],[1328,337],[1345,437]]);
sceneKey('fin_strength',[[1201,0],[1228,0],[1236,1],[1334,1],[1345,0]]);
sceneKey('shaft_daylight',[[1201,0],[1228,0],[1233,.12],[1247,1],[1266,1],[1290,.52],[1310,.56],[1332,.24],[1345,0]]);
const shadow=D.node_groups.new('Pectoral penumbra','ShaderNodeTree');
for(const name of ['Shade','Sky'])shadow.interface.new_socket({name,in_out:'OUTPUT',socket_type:'NodeSocketFloat'});
{
 const N=dsl(shadow),go=shadow.nodes.new('NodeGroupOutput'),p=N.geom('Position');
 const x=N.vmath('DOT_PRODUCT',p,[.671,-.741,0]),y=N.vmath('DOT_PRODUCT',p,[.741,.671,0]),z=N.sep(p)[2];
 const span=N.minus(y,N.times(x,.22));
 const ramp=N.add('ShaderNodeValToRGB',{}, {Fac:N.map(span,-111,110)}),r=ramp.color_ramp;
 r.interpolation='B_SPLINE';
 for(const [u,v] of profile){
  const point=u===0?r.elements[0]:u===1?r.elements[r.elements.length-1]:r.elements.new(u);
  point.color=[v,v,v,1];
 }
 const bow=N.times(N.minus(N.times(ramp.outputs[0],25),16),3.35);
 const ray=N.plus(N.plus(x,N.times(y,.185)),N.times(N.plus(z,286),.084));
 const front=N.plus(N.minus(attr(N,'fin_distance'),ray),bow);
 const sweep=N.times(N.map(front,-27,27,0,1,'SMOOTHSTEP'),N.map(front,218,326,1,0,'SMOOTHSTEP'));
 const shade=N.times(sweep,attr(N,'fin_strength'));
 // The self-lit orbs keep their materials. Carry their reflected light
 // through the shade on the hands and in the nearby water.
 const lit=(point,range)=>N.map(N.vmath('DISTANCE',p,point),7,range,0,1,'SMOOTHSTEP');
 const mask=N.times(lit([-69.91,-6.95,-60.38],36),lit([27.66,-62.12,-221.78],26));
 N.put(go,'Shade',N.times(shade,mask));
 const facing=N.map(N.sep(N.geom('Normal'))[2],-.2,1,.13,1);
 N.put(go,'Sky',N.times(attr(N,'shaft_daylight'),N.times(facing,N.map(z,-408,-225,.17,1))));
}
for(const name of ['Cliff','Well stone','Pave','Pier stone','Joint deposits','Hero stone','Warden stone']){
 surface(name,(N,src)=>{
  const g=N.group(shadow);
  const light=N.adds(src,N.emit([.0038,.026,.039],g.outputs.get('Sky')));
  return N.mixs(N.times(.976,g.outputs.get('Shade')),light,N.emit([.00023,.00066,.0011],1));
 });
}
// The blue glint at the lip follows the same occultation. Heart, Heart high,
// both Warden lights, the sub and the gold beneath the veil are independent.
const catchLight=D.objects.get('Abyss | blue catch').data,catchEnergy=catchLight.energy;
channel(catchLight,'energy',Array.from({length:117},(_,i)=>{
 const f=1229+i;
 return [f,catchEnergy*(1-.95*smooth(1243,1261,f)*(1-smooth(1287,1317,f)))];
}));

// Stagger the return of each school through its existing tint attribute.
// Fade absorption as well as light so a zero-strength bell is invisible.
sceneKey('bell_return',[[1201,0],[1213,0],[1225,.095],[1248,.54],[1272,.88],[1285,1]]);
for(const name of ['Lantern bell Nacre','Oral folds Nacre','Threads Nacre','Bell | dusk']){
 surface(name,(N,src)=>{
  const tint=N.attr('tint','INSTANCER').fac,lag=N.map(tint,.3,1,.18,0);
  const seen=N.map(attr(N,'bell_return'),lag,N.plus(.82,lag),0,1,'SMOOTHSTEP');
  const shade=N.group(shadow).outputs.get('Shade');
  const catchLight=N.minus(1,N.times(shade,name==='Bell | dusk'?.34:.73));
  return N.mixs(N.times(seen,catchLight),N.glass0(),src);
 });
}

// The position lens sits on the existing deck mast. It is seen directly
// and the cold reflection is confined to painted metal and the canopy.
// Neither uses a light object or sends a ray across the pupil.
sceneKey('deck_light',[[1201,0],[1344,0],[1349,.47],[1356,1],[1592,1],[1604,0]]);
const beacon=material('Deck | pilot light',N=>{
 const w=attr(N,'deck_light');
 const lens=N.times(w,N.map(N.facing(.5),.05,.97,6.2,1.8));
 N.out(N.adds(N.glass0(),N.emit([1,.832,.56],lens)));
},{blend:true,shadow:false});
const g=new Geo();
g.sphere(-.082,-.46,1.016,.085,20,10,{sz:.76});
const nav=await toObject(g,'Deck | pilot light',{mats:[beacon]});
nav.parent=D.objects.get('vessel');nav.visible_shadow=false;
for(const [name,k] of [['Charcoal enamel',.31],['Canopy',.44],['Rubber',.049]]){
 surface(name,(N,src)=>{
  const normal=N.geom('Normal'),up=N.sep(normal)[2];
  const grazing=N.map(N.vmath('DOT_PRODUCT',normal,[.575,.49,.655]),.32,1,0,1,'SMOOTHSTEP');
  const spec=N.pow(grazing,5),shine=N.plus(N.times(.19,N.map(up,.3,1)),spec);
  const strength=N.times(attr(N,'deck_light'),N.times(shine,k));
  return N.adds(src,N.emit([.31,.68,.89],strength));
 });
}
sc.frame_set(1201);C.view_layer.update();
await ba.snapshot.save({name:'night_source'});
return {count,edge:edge.length,profile:profile.map(a=>+a[1].toFixed(3)),catchEnergy};

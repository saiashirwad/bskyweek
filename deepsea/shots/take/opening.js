// The original avenue camera, school, gate, sub and every Warden keep their actions.
import {cleanWater} from './sediment.js';
import {channel} from './rig.js';
import {dsl,smooth} from 'core.js';
const sc=C.scene;
const removed=cleanWater();
sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;
sc.frame_start=1;sc.frame_end=216;
// Read the actual leading edge of the fin, without linking a second body
// into the avenue. dat.b = 1 is the foremost point of each airfoil section.
const fin=D.libraries.load(params.root+'/shots/take/animal_pre_fin.blend',{objects:['Pectoral']}).objects[0];
const mesh=fin.data,n=mesh.vertices.length,co=new Float32Array(n*3),attr=new Float32Array(n*4);
mesh.vertices.foreach_get('co',co);mesh.attributes.get('dat').data.foreach_get('color',attr);
const edge=[];
for(let i=0;i<n;i++)if(attr[4*i+1]>.9999)edge.push([attr[i*4],co[3*i]]);
edge.sort((a,b)=>a[0]-b[0]);
if(edge.length<100)throw Error('Unexpected fin edge '+edge.length);
D.objects.remove(fin,{do_unlink:true});
const profile=Array.from({length:28},(_,i)=>{
 const t=i/27,v=.15+.56*t;
 const chord=edge.reduce((a,b)=>Math.abs(b[0]-v)<Math.abs(a[0]-v)?b:a)[1];
 return [t,chord/25];
});
// Travel in kingdom units along the oblique sweep. Sampling one curve
// drives all materials and the angularly averaged sunlight together.
sc['fin_pass']=.5;
const travel=channel(sc,'["fin_pass"]',[[1,-430],[114,-430],[120,-184],[138,-64],[154,64],[164,153],[179,281],[198,498],[210,678],[216,870]]);
const moon=D.lights.get('Moon'),full=moon.energy;
channel(moon,'energy',Array.from({length:103},(_,i)=>{
 const frame=i+114,s=travel.evaluate(frame);
 return [frame,full*(1-.8*smooth(-156,123,s)*(1-smooth(245,598,s)))];
}));
// The silt uses additive emission, so it needs its own response to the
// Moon's occlusion. About a third of display brightness in the umbra.
{
 const tree=D.materials.get('Snow mat').node_tree,N=dsl(tree);
 const flake=Array.from(tree.nodes).find(v=>v.bl_idname==='ShaderNodeEmission');
 const lit=flake.inputs.get('Strength').links[0].from_socket;
 const s=N.attr('fin_pass','VIEW_LAYER').fac;
 const umbra=N.times(N.map(s,-156,123,0,1,'SMOOTHSTEP'),N.map(s,245,598,1,0,'SMOOTHSTEP'));
 N.put(flake,'Strength',N.times(lit,N.minus(1,N.times(umbra,.88))));
}
function swept(N,pos,minimum){
 const [x,y,z]=N.sep(pos);
 const span=N.plus(y,N.times(x,-.25));
 const ramp=N.add('ShaderNodeValToRGB',{}, {Fac:N.map(span,-150,780)});
 const r=ramp.color_ramp;r.interpolation='EASE';
 const lo=r.elements[0],hi=r.elements[1];
 for(const [u,v] of profile){
   const stop=u===0?lo:u===1?hi:r.elements.new(u);
   stop.color=[v,v,v,1];
 }
 const chord=N.times(ramp.outputs[0],25);
 const projected=N.plus(N.plus(x,N.times(.255,y)),N.times(.09,z));
 const front=N.plus(N.minus(N.attr('fin_pass','VIEW_LAYER').fac,projected),N.times(N.minus(chord,18),9));
 const cover=N.times(N.map(front,-42,42,0,1,'SMOOTHSTEP'),N.map(front,310,426,1,0,'SMOOTHSTEP'));
 return N.minus(1,N.times(cover,1-minimum));
}
function ray(N,dir){
 return N.vmath('ADD',[-9,-76,5.4],N.vmath('SCALE',dir,undefined,245));
}
for(const [name,type,socket,minimum] of [['Shaft sky','ShaderNodeEmission','Strength',.028],['Haze','ShaderNodeVolumeScatter','Density',.27]]){
 const tree=D.materials.get(name).node_tree,N=dsl(tree);
 const node=Array.from(tree.nodes).find(v=>v.bl_idname===type);
 const src=node.inputs.get(socket).links[0].from_socket;
 N.put(node,socket,N.times(src,swept(N,N.geom('Position'),minimum)));
}
const g=D.node_groups.get('DeepColor'),G=dsl(g);
const direction=Array.from(g.nodes).find(v=>v.bl_idname==='NodeGroupInput').outputs[0];
const out=Array.from(g.nodes).find(v=>v.bl_idname==='NodeGroupOutput'),light=out.inputs[0].links[0].from_socket;
G.put(out,0,G.vmath('SCALE',light,undefined,swept(G,ray(G,direction),.135)));
// Modulate only the teal light behind the gate. Never dim the inscatter
// from the opening itself or from the lamps that wake along the street.
for(const tree of [D.node_groups.get('DeepFog'),sc.world.node_tree]){
 const N=dsl(tree);
 const depth=Array.from(tree.nodes).find(v=>v.bl_idname==='ShaderNodeAttribute'&&v.attribute_name==='depth');
 const fac=depth.outputs.get('Fac'),targets=Array.from(fac.links).map(l=>l.to_socket);
 const dir=Array.from(tree.nodes).find(v=>v.bl_idname==='ShaderNodeGroup'&&v.node_tree.name==='DeepColor').inputs[0].links[0].from_socket;
 const shade=N.times(fac,swept(N,ray(N,dir),.11));
 for(const target of targets)tree.links.new(shade,target);
}
sc.frame_set(164);C.view_layer.update();
const darkest=moon.energy;sc.frame_set(1);
return {removed,edge:edge.length,darkest,restored:moon.energy};

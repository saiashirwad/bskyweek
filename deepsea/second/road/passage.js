// Pectoral silhouette from the first film, with the longer occlusion of picture four.
// The warm lamp is physically below the moving shadow.
import bpy from 'bpy';
import {dsl,smooth,lerp} from 'core.js';
import {keys} from 'motion.js';
export function passage(root){
const D=bpy.data,sc=bpy.context.scene;
// Read the actual leading edge of the fin, without linking a second body
// into the avenue. dat.b = 1 is the foremost point of each airfoil section.
const fin=D.libraries.load(root+'/shots/take/animal_pre_fin.blend',{objects:['Pectoral']}).objects[0];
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

// The leading penumbra takes 56 frames to cross the street. Hold the
// whole city in shadow for 15 frames before the trailing edge passes.
const frames=Array.from({length:120},(_,i)=>289+i);
const path=frames.map(f=>[f,f<=345?lerp(-197,222,(f-289)/56):
 f<=360?lerp(222,407,(f-345)/15):lerp(407,786,(f-360)/48)]);
keys(sc,'["fin_pass"]',path,{ease:'LINEAR'});
sc['shelter']=.5;
keys(sc,'["shelter"]',frames.map(f=>[f,1-smooth(289,345,f)+smooth(360,408,f)]),{ease:'LINEAR'});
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
 const front=N.plus(N.minus(N.attr('fin_pass','VIEW_LAYER').fac,projected),N.times(N.minus(chord,18),3.4));
 const cover=N.times(N.map(front,-68,68,0,1,'SMOOTHSTEP'),N.map(front,476,612,1,0,'SMOOTHSTEP'));
 return N.minus(1,N.times(cover,1-minimum));
}
function ray(N,dir){
 return N.vmath('ADD',[-9,-76,5.4],N.vmath('SCALE',dir,undefined,245));
}

function occlusion(N,dir){
 const local=swept(N,ray(N,dir),.15);
 // The broad umbra reaches the distant water as well as the foreground.
 return N.times(local,N.pow(N.attr('shelter','VIEW_LAYER').fac,.65));
}
for(const tree of [D.node_groups.get('DeepFog'),D.materials.get('Scallop | beyond the haze').node_tree,D.materials.get('Under the gate').node_tree,sc.world.node_tree]){
 const N=dsl(tree),out=Array.from(tree.nodes).find(n=>['GROUP_OUTPUT','OUTPUT_MATERIAL','OUTPUT_WORLD'].includes(n.type));
 const src=out.inputs[0].links[0].from_socket;
 const isWorld=out.type==='OUTPUT_WORLD';
 const dir=isWorld?N.coord('Generated'):N.vmath('SCALE',N.geom('Incoming'),undefined,-1);
 const black=isWorld?N.add('ShaderNodeBackground',{}, {Strength:0}).outputs[0]:N.emit([0,0,0],0);
 N.put(out,0,N.mixs(occlusion(N,dir),black,src));
}
const motes=D.materials.get('Suspended silver mat').node_tree,M=dsl(motes);
const emission=Array.from(motes.nodes).find(n=>n.type==='EMISSION');
M.put(emission,'Strength',M.times(emission.inputs.get('Strength').links[0].from_socket,M.attr('shelter','VIEW_LAYER').fac));
const system=D.objects.get('Suspended silver').modifiers.get('Scatter').node_group;
const time=Array.from(system.nodes).find(n=>n.bl_idname==='GeometryNodeInputSceneTime').outputs.get('Seconds');
const targets=Array.from(time.links).map(l=>l.to_socket);
const cap=system.nodes.new('ShaderNodeMath');cap.operation='MINIMUM';cap.inputs[1].default_value=408/24;
system.links.new(time,cap.inputs[0]);for(const dst of targets)system.links.new(cap.outputs[0],dst);
return edge.length;
}

// A lamp is less than one pixel at the end of the road. Its water glow
// follows the same instance, with shoulder occlusion and asynchronous sway.
import bpy from 'bpy';
import {Geo,library,toObject,material,TAU} from 'core.js';
import {homes} from 'families.js';
import {cycle} from 'families_gate.js';
const D=bpy.data,C=bpy.context;
export async function reflections(river,name,phase){
 const glow=material('Aureoles',N=>{
  const uv=N.dat(),rand=N.attr('tint','INSTANCER').fac;
  const seconds=N.attr('march_seconds','VIEW_LAYER').fac;
  const angle=N.times(TAU,N.plus(uv.c,N.over(seconds,cycle)));
  const dx=N.times(N.sin(angle),uv.d),dz=N.times(N.sin(N.times(2,angle)),.014);
  const d2=N.plus(N.pow(N.abs(N.minus(uv.a,dx)),2),N.pow(N.abs(N.minus(uv.b,dz)),2));
  const dist=N.add('ShaderNodeCameraData').outputs.get('View Distance');
  const far=N.map(dist,134,550,0,1);
  const dim=N.map(dist,315,558,1,0,'SMOOTHSTEP');
  const core=N.times(N.exp(N.times(-1,N.over(d2,N.plus(N.map(dist,143,200,.0038,.012),N.times(.052,far))))),N.map(far,0,1,5.6,.4));
  const air=N.times(N.pow(N.map(d2,0,.29,1,0),4),.082);
  const e=N.times(N.times(N.plus(core,air),dim),N.times(N.map(rand,.12,1,.25,1.3),N.map(dist,145,195,.46,1)));
  // Partial, short interruptions from other bodies on the line of sight.
  const slip=N.plus(N.times(seconds,N.plus(1.65,N.times(rand,1.3))),N.times(rand,91));
  const overlap=N.plus(N.times(.72,N.sin(slip)),N.times(.28,N.sin(N.plus(angle,N.times(rand,49)))));
  const through=N.map(overlap,.58,.88,1,.026,'SMOOTHSTEP');
  const swing=N.plus(1.15,N.times(.63,N.sin(N.plus(angle,N.times(rand,22)))));
  N.out(N.adds(N.glass0(),N.emit([1,.48,.12],N.times(e,N.times(through,swing)))));
 },{blend:true,shadow:false});
 const cloud=library(name+' | scatter');
 for(let id=0;id<homes.length;id++){
  const [x,y,z]=homes[id][2];
  const card=new Geo();
  card.surf(1,1,(u,v)=>{
   const a=(u-.5)*1.08,b=(v-.5)*1.08;
   return [x+a,y-.035,z+b,a,b,phase[id],z>.46?.066:.025];
  });
  const halo=await toObject(card,name+' | light '+id,{mats:[glow],coll:cloud});
  halo.visible_shadow=false;
 }
 const mirage=river.copy();mirage.name=name+' | water';mirage.visible_shadow=false;
 C.scene.collection.objects.link(mirage);
 const node=mirage.modifiers.get('Scatter'),tree=node.node_group.copy();node.node_group=tree;
 for(const n of Array.from(tree.nodes))if(n.bl_idname==='GeometryNodeCollectionInfo')n.inputs.get('Collection').default_value=cloud;
}

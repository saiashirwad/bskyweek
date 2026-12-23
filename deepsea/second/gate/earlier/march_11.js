import {homes} from 'families.js';
import {blocks} from 'blocks.js';
import bpy from 'bpy';
import {Geo,library,toObject,rng,material,lerp,smooth,dsl} from 'core.js';
import {keys} from 'motion.js';
import {people} from 'crowd.js';
import {eye,height} from 'layout.js';
const C=bpy.context,D=bpy.data;
const {sin,max}=Math;
export async function march(root,proxy=false){
 const cast=proxy?await blocks():people(root),R=rng(21425);
 const tail=342,end=-138,items=[];
 // Belts of varying density with a handful of stragglers on the staircase side.
 const path=[];
 for(let s=0;s<=500;s+=5)path.push([.4*sin(s*.064)+.36*sin(s*.097),tail-s,0]);
 const bins=new Map();
 for(let s=0;s<tail-end;){
  const n=R.int(3,10),spread=lerp(5.7,3.9,smooth(0,148,s)),centre=R.range(-.8,.8)*spread;
  for(let i=0;i<n;i++){
   const d=s+R()*2.5,x=centre+R.gauss()*.7;
   const mix=[0,1,1,2,3,3,4,4,5,6,7,7,7],group=mix[R.int(0,mix.length-1)];
   if(Math.abs(x)>spread*1.1)continue;
   const key=Math.floor(d);
   let ok=true;
   for(let k=key-1;k<=key+1;k++)
    for(const row of (bins.get(k)??[]))if(Math.hypot((x-row.x)/(.56*(homes[group][1]+homes[row.i][1])),(d-row.s)/.39)<1)ok=false;
   if(!ok)continue;
   const q={s:d,x,i:group,scale:R.range(.88,1.08)};
   if(!bins.has(key))bins.set(key,[]);
   bins.get(key).push(q);items.push(q);
  }
  s+=R.range(.22,1.0)*(1+2.9*(1-smooth(0,28,s)));
 }
 // Leave an empty approach. A few families, then a gradually denser procession.
 // Supply explicit walking distances so gaps remain open as everyone advances.
 const families=[[1.2,-1.6,[4,7]],[4.8,2.5,[3,6,4]],[8.7,-3.1,[5,1,7]],
  [11,.25,[4,1]],[14.1,3.7,[4,3,2,7]],[16.7,-2,[1,3,6]],
  [19.9,1,[4,3,1,7,7]],[21.6,-4.25,[4,5,2]],[23,3.6,[3,1,7]],
  [24.4,-1,[2,7,0,1,4]],[26.6,-3,[7,5,3,1]],[28,2.6,[1,3,7,4,3]]];
 const keep=items.filter(q=>q.s>30.4&&(q.s>52||R()<.31+.69*smooth(30,52,q.s)));
 items.length=0;
 for(const [s,x,ids] of families){
  for(let j=0;j<ids.length;j++)items.push({s:s+j*.58+R.range(-.18,.18),x:x+(j%2?1:-1)*R.range(.35,1.05),i:ids[j],scale:R.range(.94,1.065)});
 }
 for(const q of keep)items.push(q);
 const river=cast.procession({name:'The leaving',lod:'far',items,path,speed:.285,first:1,last:288,phases:8,lights:0});
 if(!proxy){
  // Subpixel lamp cores disappear gradually into the same water as the road.
  const surfaces=new Set();
  for(let k=0;k<8;k++)for(const m of Array.from(cast.source('far',k).data.materials))surfaces.add(m);
  for(const m of surfaces){
   const tree=m.node_tree,N=dsl(tree);
   const out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
   const port=out.inputs.get('Surface'),source=port.links[0].from_socket;
   const dist=N.add('ShaderNodeCameraData').outputs.get('View Distance');
   const dir=N.vmath('SCALE',N.geom('Incoming'),undefined,-1);
   const sea=N.group(D.node_groups.get('DeepColor'),{Direction:dir}).outputs[0];
   const shader=N.mixs(N.map(dist,170,562,0,1,'SMOOTHSTEP'),source,N.emit(sea,1));
   tree.links.remove(port.links[0]);N.put(out,'Surface',shader);
  }
 }
 // At 500 units a lamp is 0.18 pixels wide. Scatter its light in the water
 // on the same animated points as its owner so there are no one-frame sparks.
 const glow=material('Aureoles',N=>{
  const uv=N.dat(),d2=N.plus(N.pow(N.abs(uv.a),2),N.pow(N.abs(uv.b),2));
  const dist=N.add('ShaderNodeCameraData').outputs.get('View Distance');
  const far=N.map(dist,134,550,0,1);
  const dim=N.map(dist,315,558,1,0,'SMOOTHSTEP');
  const core=N.times(N.exp(N.times(-1,N.over(d2,N.plus(N.map(dist,143,200,.0038,.012),N.times(.052,far))))),N.map(far,0,1,5.6,.4));
  const air=N.times(N.pow(N.map(d2,0,.29,1,0),4),.082);
  const rand=N.attr('tint','INSTANCER').fac;
  const e=N.times(N.times(N.plus(core,air),dim),N.times(N.map(rand,.12,1,.25,1.3),N.map(dist,145,195,.48,1)));
  N.out(N.adds(N.glass0(),N.emit([1,.48,.12],e)));
 },{blend:true,shadow:false});
 const cloud=library('Each small light');
 for(let id=0;id<(proxy?1:homes.length);id++){
  const [x,y,z]=proxy?[.124,.098,.435]:homes[id][2];
  const card=new Geo();
  card.surf(1,1,(u,v)=>{
   const a=(u-.5)*1.08,b=(v-.5)*1.08;
   return [x+a,-.2,z+b,a,b,0,0];
  });
  const halo=await toObject(card,'Light in water '+id,{mats:[glow],coll:cloud});
  halo.visible_shadow=false;
 }
 const mirage=river.copy();mirage.name='Lamp scatter in water';mirage.visible_shadow=false;
 C.scene.collection.objects.link(mirage);
 const node=mirage.modifiers.get('Scatter'),tree=node.node_group.copy();node.node_group=tree;
 for(const n of Array.from(tree.nodes))if(n.bl_idname==='GeometryNodeCollectionInfo')n.inputs.get('Collection').default_value=cloud;
 const {body,lamp,robe,ember}=cast.person({name:'Last',lod:'near',mode:'walk',glow:1.45,power:1.9,period:1.96,first:1,last:288});
 const pts=[];
 for(let f=1;f<=289;f+=2){
  const t=(f-1)/24-4,turn=smooth(3.7,7.8,t),u=max(0,t-3.7);
  const x=1.46-.226*t+.029*u*u-.114*smooth(0,3.4,t)+.065*smooth(4,8,t),y=eye[1]-(5.56+.153*t+.019*u*u);
  pts.push([f,x,y,height(y),2.085+.29*turn]);
 }
 for(let k=0;k<4;k++)keys(body,k<3?'location':'rotation_euler',pts.map(a=>[a[0],a[k+1]]),{index:k<3?k:2,ease:'LINEAR'});
 return [items.length,items.reduce((n,q)=>n+homes[q.i][0],0)];
}

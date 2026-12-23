// Families in the last 14 units of the road, clearing the bottom step.
import bpy from 'bpy';
import {homes} from 'families.js';
import {rng, TAU, smooth} from 'core.js';
const D=bpy.data;
export const pace=.45,cycle=1.4;

// One period of the shared 12-pose cycle. Longer steps at the faster pace.
// Swing a staff about the grip. Follow the hand, not the end of the sleeve.
export function stride(name,seed){
 const rand=rng(seed),phase=[];
 for(let j=0;j<8;j++){
  const o=D.objects.get(name+' | step '+String(j).padStart(3,'0'));
  const shape=o.data.shape_keys,keys=shape.key_blocks;
  phase.push((j*.38+rand()*.15)%1);
  const a=shape.animation_data.action;
  for(const fc of Array.from(a.layers[0].strips[0].channelbags[0].fcurves)){
   if(!fc.data_path.includes('Step'))continue;
   for(const pt of Array.from(fc.keyframe_points))pt.co[0]=1+(pt.co[0]-1)*(cycle*pace/.54);
   fc.update();
  }
  const n=o.data.vertices.length,xyz=new Float32Array(n*3),rest=new Float32Array(n*3);
  keys.get('Basis').data.foreach_get('co',rest);
  const [lx,ly,lz]=homes[j][2],staff=lz>.46;
  for(let p=0;p<12;p++){
   const k=keys.get('Step'+p),angle=TAU*p/12;
   k.data.foreach_get('co',xyz);
   for(let i=0;i<n*3;i+=3){
    const x=rest[i],y=rest[i+1],z=rest[i+2];
    xyz[i+1]+=(xyz[i+1]-y)*(cycle*pace/.54-1)*(1-smooth(.03,.16,z));
    const weight=1-smooth(.046,staff?.065:.09,Math.hypot(x-lx,y-ly));
    const reach=staff?(z-.28)/(lz-.28):1-smooth(.045,.085,Math.abs(z-lz));
    xyz[i]+=weight*reach*(staff?.057:.016)*Math.sin(angle);
    xyz[i+2]+=weight*Math.min(1,Math.abs(reach))*.014*Math.sin(angle*2);
   }
   k.data.foreach_set('co',xyz);
  }
  o.data.update();
 }
 return phase;
}
export function lastFamilies(cast){
 const rnd=rng(694);
 // Two loose files drawing inward. Every smaller hand belongs to an adult.
 const roads=[
  [[-4.45,356,0],[-2.1,351,0],[-2.55,347,0],[-1.1,342,0],[-2.35,335,0]],
  [[4.50,356,0],[2.25,351,0],[2.5,347,0],[1.18,342,0],[2.43,335,0]]
 ];
 const groups=[
  [[.04,-.4,4],[.62,.33,7],[1.46,-.2,6],[2.9,.85,1],[3.68,.1,3],[4.32,.76,4],
   [6.15,-1.04,5],[6.58,-.3,1],[7.62,-1,4],[8.44,-.65,2],[9.95,.92,3],[10.63,.18,7],[11.11,1.18,4],[12.1,.44,1],[13.27,.23,7]],
  [[1.02,.15,3],[1.9,-.3,4],[2.65,.39,7],[4.33,-.77,5],[5.13,-.18,1],[5.89,-1.15,3],
   [6.43,-.67,7],[7.95,1.16,4],[8.6,.2,6],[9.03,.75,3],[10.4,-.98,7],[11.0,-.13,5],[11.81,-.6,1],[12.71,-.05,4],[13.56,-.77,3]]
 ];
 return roads.map((path,j)=>{
  const name='Last families '+j,seed=394+j*313;
  const items=groups[j].map(([s,x,i])=>({s,x,i,scale:rnd.range(.92,1.07)}));
  const ob=cast.procession({name,items,path,seed,lod:'middle',speed:pace,lights:8,step:6,phases:8,last:288});
  return {ob,name,phase:stride(name,seed),count:items.reduce((n,q)=>n+homes[q.i][0],0),lamps:items.length};
 });
}

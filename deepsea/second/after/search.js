import bpy from 'bpy';
import {Vector} from 'mathutils';
import {Geo,rng,dsl,smooth,TAU,material,toObject} from 'core.js';
import {keys} from 'motion.js';
import {light} from 'sea.js';
const ivory=[1,.91,.748];
const {sin,cos,min,max,PI}=Math;
const blend=(a,b,x)=>a.map((v,i)=>v+(b[i]-v)*x);
const at=(fn)=>Array.from({length:137},(_,i)=>[1+3*i,fn(i/8)]);
const drive=(name,fn)=>{
 const s=bpy.context.scene;s[name]=.5;
 keys(s,'["'+name+'"]',at(fn),{ease:'LINEAR'});
};
const attr=(N,k)=>N.attr(k,'VIEW_LAYER').fac;
const vector=(N,k)=>N.comb(...[0,1,2].map(i=>attr(N,k+i)));
// All surfaces and suspended grains use the same light axis, ranging
// from a broad grazing beam across the cheek to a pinpoint in the silt.
export async function search({path,hull,stages}){
 const origin=t=>{const [x,y,z]=hull(t);return [x+.26,y+.18,z-.395]};
 const aim=t=>{
  const cheek=[10.1+.32*sin(2*t),-50.83,1.72+.17*cos(4*t)];
  const face=blend([18,-54,4.4],cheek,smooth(6,7.32,t));
  const a=smooth(8.51,9.84,t),road=blend(face,[0,-68.8,.32],a);
  road[2]-=.51*sin(PI*a);
  return road;
 };
 const delta=t=>Vector(aim(t)).sub(Vector(origin(t)));
 const dir=t=>delta(t).normalized().toArray();
 const width=t=>3.71-2.85*smooth(8.45,9.94,t);
 for(let i=0;i<3;i++){
  drive('gimbal'+i,t=>origin(t)[i]);drive('ray'+i,t=>dir(t)[i]);drive('mark'+i,t=>aim(t)[i]);
 }
 drive('reach',t=>delta(t).length);drive('spread',width);
 drive('silt_time',t=>t);drive('reflection',t=>smooth(8.54,9.42,t)*(1-smooth(11.02,12.36,t)));
 // Fresnel across the sides of a cone is view dependent. Divide by
 // the sine of the angle to the ray so its edge stays feathered when
 // aimed almost along the optical axis of the locked camera.
 const mat=material('Search | opalescence',N=>{
  const t=N.dat().b,p=N.geom('Position'),inc=N.geom('Incoming'),axis=vector(N,'ray');
  const dot=N.vmath('DOT_PRODUCT',inc,axis);
  const trans=N.math('SQRT',N.max(.007,N.minus(1,N.times(dot,dot))));
  const angle=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),inc));
  const chord=N.map(N.over(angle,trans),0,1,0,1);
  const profile=N.times(N.pow(chord,3.8),N.plus(.27,N.times(.73,N.pow(chord,5.6))));
  const d=N.times(t,attr(N,'reach'));
  const fall=N.over(1,N.plus(1,N.times(.038,N.times(d,d))));
  const haze=N.plus(N.plus(N.times(fall,.33),N.times(.069,N.minus(1,t))),N.times(.051,N.times(t,attr(N,'reflection'))));
  const density=N.map(N.noise(N.vmath('ADD',p,N.vmath('SCALE',[.097,.035,-.113],undefined,attr(N,'silt_time'))),1.64,4,.52).fac,.21,.77,.73,1.24);
  const taper=N.times(N.map(t,.945,1.014,1,0,'SMOOTHSTEP'),N.map(t,0,.006));
  const v=N.times(N.times(density,profile),N.times(taper,N.times(haze,attr(N,'seeking'))));
  N.out(N.adds(N.glass0(),N.emit(ivory,v)));
 },{blend:true,shadow:false});
 const g=new Geo();
 g.surf(76,56,(u,t)=>[(.023+.977*t)*cos(u*TAU),(.023+.977*t)*sin(u*TAU),-t,u,t,0,0],{wrapU:true});
 const cone=await toObject(g,'Search | narrow water',{mats:[mat]});cone.visible_shadow=false;
 const key=light('SPOT','Search | cheek',origin(7),{angle:18,color:ivory,energy:10000,size:.19,blend:.91,shadow:true,range:85});
 for(const o of [cone,key]){
  path(o,origin);
  path(o,t=>delta(t).to_track_quat('-Z','Y').to_euler().toArray(),'rotation_euler');
 }
 path(cone,t=>[width(t),width(t),delta(t).length*1.036],'scale');
 keys(key.data,'spot_size',at(t=>2*Math.atan2(width(t),delta(t).length)),{ease:'LINEAR'});
 keys(key.data,'energy',stages.map(([f,v])=>[f,26500*v*(1-.93*smooth(205,232,f))]),{ease:'LINEAR'});
 const lens=material('Search | lamp lens',N=>N.out(N.emit(ivory,N.times(5.42,attr(N,'seeking')))));
 const jewel=new Geo();jewel.sphere(0,0,0,.062,18,12);
 const o=await toObject(jewel,'Search | pivot',{mats:[lens]});path(o,origin);o.visible_shadow=false;
 // A pool in the disturbed silt catches the beam at contact. Illuminate
 // the cool stone separately, so its carved relief remains legible.
 const halo=light('POINT','Search | fallen face',aim(7),{energy:80,color:ivory,size:.75,shadow:false,range:7.1});
 path(halo,t=>{
  const a=aim(t),b=dir(t);return a.map((v,i)=>v-2*b[i]+[0,-.72,.74][i]);
 });
 keys(halo.data,'energy',stages.map(([f,v])=>[f,391*v*(1-.985*smooth(203,230,f))]),{ease:'LINEAR'});
 const bed=bpy.data.materials.get('Furrows | manganese').node_tree,N=dsl(bed),output=Array.from(bed.nodes).find(n=>n.type==='OUTPUT_MATERIAL');
 const diff=N.vmath('SUBTRACT',N.geom('Position'),vector(N,'mark'));
 const r=N.vmath('LENGTH',N.vmath('MULTIPLY',diff,[1,.51,1]));
 const pool=N.pow(N.map(r,0,N.times(1.13,attr(N,'spread')),1,0,'SMOOTHSTEP'),1.51);
 const sand=N.map(N.noise(N.coord(),29,4).fac,.33,.68,.25,1.28);
 const l=N.times(N.times(.21,attr(N,'reflection')),N.times(pool,sand));
 N.put(output,0,N.adds(output.inputs[0].links[0].from_socket,N.emit(ivory,l)));
 const grit=material('Search | glowing dust',N=>{
  const p=N.geom('Position'),d=N.vmath('SUBTRACT',p,vector(N,'gimbal')),v=vector(N,'ray');
  const z=N.vmath('DOT_PRODUCT',d,v),t=N.over(z,attr(N,'reach'));
  const radial=N.vmath('LENGTH',N.vmath('SUBTRACT',d,N.vmath('SCALE',v,undefined,z)));
  const inside=N.map(radial,0,N.max(.03,N.times(t,attr(N,'spread'))),1,0,'SMOOTHSTEP');
  const fade=N.times(N.map(t,0,.08),N.map(t,.76,1,1,0));
  N.out(N.adds(N.glass0(),N.emit(ivory,N.times(N.times(inside,fade),N.times(.26,attr(N,'seeking'))))));
 },{blend:true,shadow:false});
 const grains=new Geo(),R=rng(7602);
 for(let i=0;i<2380;i++){
  const t=R.range(6.6,11.38),p=blend(origin(t),aim(t),R.range(.14,1));
  grains.sphere(p[0]+R.gauss()*2.3,p[1]+R.gauss()*1.64,p[2]+R.gauss()*1.15,R.range(.003,.015),4,3);
 }
 const dust=await toObject(grains,'Search | drifting silt',{mats:[grit]});dust.visible_shadow=false;
 path(dust,t=>[(t-9)*.16,.044*t-.38,.11*(9-t)]);
 keys(dust,'hide_render',[[1,1],[144,1],[145,0],[302,0],[303,1]],{ease:'CONSTANT'});
}

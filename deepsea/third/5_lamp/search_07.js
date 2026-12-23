import bpy from 'bpy';
import {Geo,rng,material,toObject,smooth,TAU,V,lerp} from 'core.js';
import {keys,travel} from 'motion.js';
import {Vector} from 'mathutils';
import {prop} from './avenue.js';
import {light} from 'sea.js';
const {sin,cos}=Math;
const ivory=[1,.892,.712];
const D=bpy.data,C=bpy.context;
const blend=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
export async function visitor(root,{pos,face,local},opts){
 const hull=D.libraries.load(root+'/assets/vessel.blend',{objects:['vessel']}).objects[0];C.scene.collection.objects.link(hull);
 const steel=(name,c,r)=>material(name,N=>N.out(N.fog(N.bsdf({'Base Color':c,Metallic:.42,Roughness:r}))));
 const hot=(name,e)=>material(name,N=>N.out(N.emit(ivory,e)));
 const mats=[steel('Enamel',[.04,.067,.078],.36),steel('Rubber',[.006,.01,.012],.6),hot('Running light',12),hot('Beacon',.48),steel('Canopy',[.018,.037,.044],.18),hot('Cabin',.4)];
 mats.forEach((m,i)=>{hull.material_slots[i].material=m});
 const scale=opts.scale??.317;
 hull.scale=[scale,scale,scale];
 const flight=t=>[-1.41+8.75*(1-(1-t/15)**2),-10+t*.274,20.4+6.14*smooth(-1,10,t)+.12*sin(t*1.23)];
 const move=(o,fn,path='location')=>travel(o,1,312,(_,f)=>fn((f-1)/24),{path,step:2});
 move(hull,flight);
 move(hull,t=>[.076+.13*sin(t*.29),.034*sin(.65*t),-1.46+.22*smooth(6,13,t)],'rotation_euler');
 const target=t=>{
  const hem=local(-.74,1.13,2.42),arm=local(-1.28,1.38,4.84),chin=local(-.42,.88,7.81);
  const sleeve=blend(hem,arm,smooth(-.6,3.28,t));
  const brow=blend(blend(sleeve,chin,smooth(2.72,4.8,t)),face,smooth(4.48,5.71,t));
  return blend(brow,pos,smooth(5.87,7.63,t));
 };
 const lens=t=>V.add(flight(t),[scale*.98,scale*.23,scale*.39]);
 const delta=t=>Vector(target(t)).sub(Vector(lens(t)));
 const aim=t=>delta(t).to_track_quat('-Z','Y').to_euler().toArray();
 const width=t=>5.35-1.83*smooth(2.27,3.65,t)+1.25*smooth(3.78,5.31,t)-1.86*smooth(5.65,7.35,t);
 const beam=t=>1-.85*smooth(7.86,9.56,t);
 const attr=(N,k)=>N.attr(k,'VIEW_LAYER').fac;
 const samples=fn=>Array.from({length:312},(_,j)=>[j+1,fn(j/24)]);
 prop('seeking',samples(beam));
 prop('span',samples(t=>delta(t).length));
 for(let i=0;i<3;i++)prop('axis'+i,samples(t=>delta(t).normalized().toArray()[i]));
 // Integrate scattered light about the nearest point on the optical
 // axis for this eye ray. The proxy skin lies outside the penumbra.
 for(let i=0;i<3;i++)prop('lens'+i,samples(t=>lens(t)[i]));
 prop('beamRadius',samples(width));
 prop('siltTime',samples(t=>t));
 const vec=(N,k)=>N.comb(...[0,1,2].map(i=>attr(N,k+i)));
 function field(N,p,view){
  const dot=(a,b)=>N.vmath('DOT_PRODUCT',a,b),sub=(a,b)=>N.vmath('SUBTRACT',a,b),scale=(a,s)=>N.vmath('SCALE',a,undefined,s);
  const axis=vec(N,'axis'),d=sub(p,vec(N,'lens'));
  const c=dot(axis,view),q=dot(d,view);
  const z=N.over(N.minus(dot(d,axis),N.times(c,q)),N.max(.001,N.minus(1,N.times(c,c))));
  const near=scale(view,N.minus(q,N.times(z,c)));
  const r=N.vmath('LENGTH',sub(sub(d,near),scale(axis,z)));
  const t=N.over(z,attr(N,'span'));
  const w=N.max(.04,N.plus(.061,N.times(t,attr(N,'beamRadius'))));
  const rho=N.over(r,w);
  const radial=N.times(N.exp(N.times(-3.56,N.times(rho,rho))),N.map(rho,.57,1,1,0,'SMOOTHSTEP'));
  const depth=N.times(N.map(t,0,.012),N.map(t,.51,.953,1,0,'SMOOTHSTEP'));
  const brightness=N.over(.39,N.pow(N.plus(1,N.times(.139,N.max(0,z))),1.78));
  return {near:sub(p,near),depth,radial,brightness};
 }
 const m=material('Salt in the beam',N=>{
  const {near,radial,depth,brightness}=field(N,N.geom('Position'),N.geom('Incoming'));
  const water=N.vmath('SUBTRACT',near,N.vmath('SCALE',[.071,.024,-.053],undefined,attr(N,'siltTime')));
  const cloud=N.map(N.noise(water,.76,4,.58).fac,.18,.81,.52,1.47);
  const grit=N.map(N.noise(water,9.52,2,.57).fac,.28,.71,.62,1.26);
  const light=N.times(N.times(radial,depth),N.times(brightness,attr(N,'seeking')));
  const fog=N.times(N.times(cloud,grit),light);
  N.out(N.adds(N.glass0(),N.emit(ivory,N.times(fog,opts.mist??.96))));
 },{blend:true,shadow:false});
 const flecks=material('Drifting through the white lamp',N=>{
  const p=N.geom('Position'),d=N.vmath('SUBTRACT',p,vec(N,'lens')),a=vec(N,'axis');
  const z=N.vmath('DOT_PRODUCT',d,a),t=N.over(z,attr(N,'span'));
  const r=N.vmath('LENGTH',N.vmath('SUBTRACT',d,N.vmath('SCALE',a,undefined,z)));
  const w=N.max(.09,N.times(t,attr(N,'beamRadius')));
  const fade=N.times(N.map(t,0,.15),N.map(t,.59,.96,1,0));
  const power=N.times(N.times(fade,N.map(r,0,w,1,0,'SMOOTHSTEP')),attr(N,'seeking'));
  N.out(N.adds(N.glass0(),N.emit(ivory,N.times(1.43,power))));
 },{blend:true,shadow:false});
 const fleck=new Geo(),R=rng(418);
 for(let j=0;j<4060;j++){
  const t=R.range(0,10),u=R.range(.08,.93),p=blend(lens(t),target(t),u);
  const r=.85+u;
  fleck.sphere(p[0]+r*R.gauss(),p[1]+r*R.gauss(),p[2]+r*R.gauss(),R.range(.005,.023),5,3);
 }
 const dust=await toObject(fleck,'Disturbed silt',{mats:[flecks]});dust.visible_shadow=false;
 move(dust,t=>[(t-5)*.071,(t-5)*.024,(5-t)*.053]);
 const g=new Geo();g.surf(56,54,(u,v)=>[(.011+.989*v)*cos(u*TAU),(.011+.989*v)*sin(u*TAU),-v,u,v,0,0],{wrapU:true});
 const cone=await toObject(g,'Search cone',{mats:[m]});cone.visible_shadow=false;
 const spot=light('SPOT','Sounding',lens(0),{color:ivory,blend:.93,size:.21,shadow:true,range:88});
 for(const o of [cone,spot]){move(o,lens);move(o,aim,'rotation_euler')}
 move(cone,t=>[1.41*width(t),1.41*width(t),delta(t).length*1.13],'scale');
 keys(spot.data,'spot_size',samples(t=>2*Math.atan2(width(t),delta(t).length)),{ease:'LINEAR'});
 keys(spot.data,'energy',samples(t=>(opts.search??164)*delta(t).length**2*beam(t)),{ease:'LINEAR'});
 const glow=light('POINT','Hull glint',[0,0,0],{energy:1.87,size:.15,color:ivory,shadow:false,range:1.67});move(glow,lens);
 const crystal=new Geo();crystal.sphere(0,0,0,.087,20,12);
 const bulb=await toObject(crystal,'Sounding | lens',{mats:[hot('Hot glass',30)]});bulb.visible_shadow=false;move(bulb,lens);
}

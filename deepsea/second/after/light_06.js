import bpy from 'bpy';
import {Vector} from 'mathutils';
import {TAU,rng,smooth,Geo,toObject,material,dsl} from 'core.js';
import {light} from 'sea.js';
import {keys,travel} from 'motion.js';
import {lamp,eye} from 'camera.js';
const {cos,sin,PI,sqrt,hypot}=Math;
const gold=[1,.47,.088],ivory=[1,.88,.67];
function prop(name,rows){
 const s=bpy.context.scene;s[name]=.5;
 keys(s,'["'+name+'"]',rows,{ease:'LINEAR'});
}
export async function wake(w){
 const D=bpy.data,R=rng(901),small=[[1,0],[264,0],[266,.41],[268,.067],[273,.59],[281,.9],[293,1],[408,1]];
 const large=[[1,0],[300,0],[302,.43],[305,.13],[307,.034],[311,.62],[315,.15],[317,.19],[326,.81],[338,1],[408,1]];
 prop('seed',small);prop('answered',large);
 const g=new Geo(),barn=new Geo();
 const lampMat=material('Amber under lime',N=>{
  const edge=N.pow(N.facing(.51),2.1),p=N.coord();
  const q=N.noise(p,62,3,.51).fac;
  const glaze=N.bsdf({'Base Color':[.013,.025,.026],'Coat Weight':.42,Roughness:.25,Normal:N.bump(q,.48,.001)});
  const shell=N.emit([.25,.56,.69],N.plus(.061,N.times(.89,edge)));
  const power=N.times(7.1,N.times(N.attr('seed','VIEW_LAYER').fac,N.map(q,.22,.72,.29,1)));
  N.out(N.adds(glaze,N.adds(shell,N.emit(N.mixc(edge,[1,.71,.21],gold),power))));
 });
 g.sphere(0,0,0,.04,64,42);
 const seed=await toObject(g,'The lamp | buried glass',{mats:[lampMat]});seed.location=lamp;
 const shell=material('The lamp | serpulids',N=>{
  const p=N.noise(N.coord(),90,4).fac;
  N.out(N.bsdf({'Base Color':N.mixc(p,[.015,.009,.004],[.145,.152,.108]),Roughness:.72,Normal:N.bump(p,.43,.0014)}));
 });
 for(let i=0;i<108;i++){
  const a=TAU*R(),h=R.range(-.81,.99);
  if(h>.24&&cos(a)<.11&&R()<.89)continue;
  const p=[sin(a)*sqrt(1-h*h),cos(a)*sqrt(1-h*h),h],r=R.range(.0013,.0055);
  barn.push(Geo.along(p.map(k=>k*.0388),p,r));
  barn.lathe([[1.23,-.1],[1,.25],[.72,1],[.51,1.07],[.44,.41]],7);barn.pop();
 }
 const crust=await toObject(barn,'The lamp | old calcium',{mats:[shell]});crust.location=lamp;
 const wick=light('POINT','Spark',[0,lamp[1]-.038,.373],{color:gold,energy:1.43,size:.048,shadow:false,range:1.1});
 keys(wick.data,'energy',small.map(([f,v])=>[f,v*1.43]));
 light('POINT','Rim | cold caustic',[.013,lamp[1]+.093,.417],{color:[.49,.89,1],energy:.039,size:.027,shadow:false,range:.4});
 const sun=material('The lamp | answer',N=>{
  const rim=N.pow(N.facing(.57),1.31),q=N.noise(N.coord(),4.2,5).fac;
  const a=N.attr('answered','VIEW_LAYER').fac;
  const glass=N.bsdf({'Base Color':[.019,.038,.041],Roughness:.37,'Coat Weight':.38,Normal:N.bump(q,.5,.012)});
  const fire=N.times(N.times(a,N.map(q,.26,.68,3.5,8.7)),N.map(rim,0,1,1,.61));
  N.out(N.fog(N.adds(glass,N.emit(N.mixc(rim,[1,.81,.44],gold),fire))));
 });
 w.orb.material_slots[0].link='OBJECT';w.orb.material_slots[0].material=sun;
 const l=light('POINT','Answer | between palms',w.center,{color:[1,.56,.19],energy:6100,size:1.62,shadow:false,range:14});
 keys(l.data,'energy',large.map(([f,v])=>[f,6100*v]));
 const blush=light('SPOT','Answer | beneath chin',[w.center[0]+1.4,w.center[1]-2,w.center[2]+1.6],{to:[-33,-2,29],color:[1,.56,.26],energy:15800,size:2.6,angle:62,blend:1,shadow:false});
 keys(blush.data,'energy',large.map(([f,v])=>[f<318?f:f+8,v*15800]));
 // A dim pool of scattered light in the water around each source.
 for(const [name,r,pos,color,gain] of [['seed',.247,lamp,gold,.12],['answered',12,w.center,gold,.077]]){
  const haze=material('Light in water | '+name,N=>{
   const k=N.pow(N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming'))),12.6);
   N.out(N.adds(N.glass0(),N.emit(color,N.times(N.times(k,gain),N.attr(name,'VIEW_LAYER').fac))));
  },{blend:true,shadow:false});
  const mist=new Geo();mist.sphere(0,0,0,r,48,36);
  const o=await toObject(mist,'Light in water | '+name,{mats:[haze]});o.location=pos;o.visible_shadow=false;
 }
}
export async function returning(){
 const D=bpy.data,root=D.objects.get('Vessel root');
 root.animation_data_clear();
 for(const o of Array.from(D.objects))if(o.parent?.name===root.name&&(o.type==='LIGHT'||o.name.startsWith('Beam')))o.hide_render=true;
 const time=f=>(f-1)/24;
 const hull=t=>{
  const m=smooth(4,14,t);
  return [-.8-21.5*m,-78+68*m,12.1+4.2*m+.094*sin(.87*t)];
 };
 const aim=t=>[5.65-6.52*smooth(6,11.63,t)+.36*smooth(12,14,t),-63.6-5.24*smooth(6.2,10,t),.32];
 const from=t=>{const [x,y,z]=hull(t);return [x+.24,y+.68,z-.34]};
 const path=(o,fn,kind='location')=>travel(o,1,408,(_,f)=>fn(time(f)),{path:kind,step:3});
 path(root,hull);
 path(root,t=>[-.14+.24*smooth(10.2,14.3,t),.027*sin(.69*t),.27+.43*smooth(10.25,14,t)],'rotation_euler');
 const stages=[[1,0],[144,0],[149,.11],[164,.49],[186,.79],[221,1],[246,1],[257,.84],[274,.49],[301,.07],[325,.009],[340,0],[408,0]];
 prop('seeking',stages);
 for(const [name,power] of [['Sub lamp',.12],['Sub beacon',.027],['Sub glass',.021]]){
  const tree=D.materials.get(name).node_tree,N=dsl(tree);
  for(const em of Array.from(tree.nodes).filter(n=>n.type==='EMISSION')){
   const k=N.attr('seeking','VIEW_LAYER').fac;
   N.put(em,1,N.times(power,N.plus(.014,k)));
  }
 }
 const coneMat=material('Search | pale suspension',N=>{
  const t=N.dat().b;
  const a=N.pow(N.map(N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming'))),0,.5,0,1,'SMOOTHSTEP'),1.43),along=N.times(N.pow(N.minus(1,t),.87),N.map(t,0,.033));
  const dust=N.map(N.noise(N.geom('Position'),.93,4).fac,.21,.8,.47,1.22);
  N.out(N.adds(N.glass0(),N.emit(ivory,N.times(N.times(N.times(a,along),dust),N.times(.117,N.attr('seeking','VIEW_LAYER').fac)))));
 },{blend:true,shadow:false});
 const g=new Geo();g.surf(52,28,(u,t)=>{
  const r=.106+2.24*t;return [cos(u*TAU)*r,sin(u*TAU)*r,-t,u,t,0,0];
 },{wrapU:true});
 const cone=await toObject(g,'Search | dust in the beam',{mats:[coneMat]});cone.visible_shadow=false;
 const spot=light('SPOT','Search | narrow pool',from(6),{energy:1120,angle:6.4,color:ivory,size:.23,blend:.92,shadow:false,range:84});
 const delta=t=>Vector(aim(t)).sub(Vector(from(t)));
 for(const o of [cone,spot]){
  path(o,from);path(o,t=>delta(t).to_track_quat('-Z','Y').to_euler().toArray(),'rotation_euler');
 }
 path(cone,t=>{const r=delta(t).length;return [r/62,r/62,r*1.05]},'scale');
 keys(spot.data,'energy',stages.map(([f,v])=>[f,18400*v]));
 // Secondary light on the few square metres of suspended silt under the beam.
 const pool=light('POINT','Search | wet flags',aim(8),{color:ivory,size:.37,shadow:false,energy:2.4,range:2.9});
 path(pool,t=>{const v=aim(t);v[2]+=.77;return v});
 keys(pool.data,'energy',stages.map(([f,v])=>[f,16.7*v]));
 // A narrow reflected rim follows the hull. After the search the gimbal
 // lifts to the Warden and holds, away from the other side of the road.
 const rim=light('AREA','Search | edge',[-.14,.72,1.36],{to:[0,0,0],energy:9.4,size:.65,color:[.53,.81,.92],shadow:false,range:2.48});rim.parent=root;
 prop('return_beam',[[1,0],[287,0],[310,.43],[336,1],[408,1]]);
 const m=material('Search | haze over the altar',N=>{
  const t=N.dat().b;
  const edge=N.pow(N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming'))),2.48);
  const along=N.times(N.pow(N.minus(1,t),.76),N.map(t,0,.043));
  N.out(N.adds(N.glass0(),N.emit(ivory,N.times(.146,N.times(N.times(edge,along),N.attr('return_beam','VIEW_LAYER').fac)))));
 },{blend:true,shadow:false});
 const j=new Geo();j.surf(32,22,(u,v)=>[(.073+1.62*v)*cos(TAU*u),(.073+1.62*v)*sin(TAU*u),-v,u,v,0,0],{wrapU:true});
 const spotlit=await toObject(j,'Search | the answering lamp',{mats:[m]});spotlit.visible_shadow=false;
 const lens=t=>{const [x,y,z]=hull(t);return [x-.58,y+.78,z+.08]};
 const toward=t=>Vector([-29.5,-3.5,19.3]).sub(Vector(lens(t)));
 path(spotlit,lens);
 path(spotlit,t=>toward(t).to_track_quat('-Z','Y').to_euler().toArray(),'rotation_euler');
 path(spotlit,t=>[1,1,toward(t).length],'scale');
 const fill=light('POINT','Search | cockpit',[0,.72,.12],{color:ivory,size:.24,shadow:false,energy:3.2,range:3});
 fill.parent=root;keys(fill.data,'energy',stages.map(([f,v])=>[f,2.18*v]));
}

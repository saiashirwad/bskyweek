import bpy from 'bpy';
import {V,Geo,rng,toObject,TAU,lerp,material,smooth} from 'core.js';
import {copy,loop,samples} from './masonry.js';
import {light} from 'sea.js';
import {keys,travel} from 'motion.js';
const {sin,cos,PI,exp,abs,max}=Math;
const D=bpy.data,C=bpy.context;
export const flight=t=>[-1.05+.21*t,19.5+1.15*t,.38-.071*t+.074*sin(t*.74)];
const curve=(a,b,d,side=0)=>t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)+side*sin(t*PI),lerp(a[2],b[2],t)-d*4*t*(1-t)];
async function lantern(mats,lod){
 const g=new Geo();
 g.mat=9;
 g.lathe([[.021,-.166],[.096,-.103],[.111,-.024],[.094,.059],[.059,.104],[.021,.14]],lod?10:24,{mod:u=>1+.061*cos(8*u)});
 g.mat=4;
 for(const sign of [-1,1]){
  g.push(Geo.trs([0,0,sign>0?.103:-.13],[sign>0?0:PI,0,0]));
  g.lathe([[.084,0],[.096,.01],[.074,.019],[.032,.053],[.032,.072],[.008,.084]],lod?10:24);
  g.pop();
 }
 if(!lod){
  for(let j=0;j<6;j++){
   const a=TAU*j/6;
   g.tube(samples(10,t=>{const r=.068+.048*sin(t*PI);return [r*cos(a),r*sin(a),-.122+.223*t]}),.006,5);
  }
  loop(g,.111,-.013,.008,24,4);
  g.mat=1;g.sphere(0,0,-.24,.017,7,4,{sz:1.72});
 }
 return await toObject(g,'Amber light '+lod,{mats});
}
export async function cords(mats){
 const R=rng(7731),weave=new Geo();
 const lamps=[await lantern(mats,0),await lantern(mats,1)];
 const g=new Geo();g.sphere(0,0,0,.795,16,12);
 const halo=await toObject(g,'In the lamp water',{mats:[mats[10]]});
 const rig=[
  [[-5.31,10.42,2.36],[5.13,14.31,3.62],1.095,.41,5],
  [[-4.91,13.08,-1.33],[6.5,17.33,-2.63],1.08,-.55,5],
  [[-6.1,18.66,3.96],[6.65,18.5,2.42],1.26,-.7,7],
  [[-6.41,23.1,-1.71],[5.9,23.23,2.1],1.49,.23,7],
  [[-5.98,26.86,3.74],[6.54,27.8,3.02],1.22,.45,6],
  [[-8,32.8,-3.71],[6,32.1,-1.5],1.37,.32,6],
  [[-6,38.3,4.72],[8.6,39.4,.61],1.27,.83,7],
  [[-6.75,45,-2.19],[5.44,44,-4.19],1.63,-.55,10],
  [[-7,56,5.4],[8.6,56,6.9],.91,.18,11],
  [[-8,65,-7.2],[9,66,-4.2],1.18,.24,13],
  [[-8,73,1.77],[8,73,10.57],1.89,.16,8]
 ];
 for(const [a,b,d,h,n] of rig){
  const where=curve(a,b,d,h);
  weave.mat=2;weave.tube(samples(38,where),.014,6);
  for(let j=0;j<n;j++){
   const u=(j+R.range(.23,.82))/n,p=where(u),s=R.range(.54,.985);
   const len=R.range(.21,.77),phase=R()*TAU;
   const q=D.objects.new('Lamp knot',null);C.scene.collection.objects.link(q);q.location=p;
   const lightBody=copy(lamps[p[1]>24?1:0],'A light left on',[0,0,-len],[0,0,phase],s);lightBody.parent=q;lightBody.visible_shadow=false;
   const mist=copy(halo,'Around amber',[0,0,-len],[0,0,0],s);mist.parent=q;mist.visible_shadow=false;
   const thread=new Geo();thread.mat=2;thread.tube([[0,0,0],[0,0,-len+.12*s]],.009,6);
   const o=await toObject(thread,'Silk pendant',{mats});o.parent=q;o.visible_shadow=false;
   const arrival=(p[1]-19.5)/1.15,sub=flight(arrival);
   const amount=.89*exp(-.46*Math.hypot(p[0]-sub[0],p[2]-len-sub[2]));
   const rows=Array.from({length:61},(_,k)=>{
    const t=k/6,w=max(0,t-arrival-.2),e=amount*exp(-w*.58)*sin(w*(2.17-.61*len));
    return [Math.min(240,1+4*k),.058*sin(phase+t*.94)+e,.11+.059*cos(phase+t*.78)+e*(p[0]>sub[0]?.87:-.74)];
   });
   for(let i=0;i<2;i++)keys(q,'rotation_euler',rows.map(v=>[v[0],v[i+1]]),{index:i,ease:'LINEAR'});
   if(p[1]<28){
    const wick=light('POINT','Lantern light',[0,0,-len],{color:[1,.44,.132],size:.19,energy:6.5*s,range:2.3,shadow:false});wick.parent=q;
   }
  }
 }
 // Tactile tethers along each bank and down the open shaft.
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const chain=Array.from({length:10},(_,i)=>[s*(i<2?3.36:4.71)+R.range(-.34,.34),9.8+i*4.42,(j-1)*3.25+R.range(-1.12,1.1)]);
   for(let i=1;i<chain.length;i++){
    weave.mat=2;weave.tube(samples(18,curve(chain[i-1],chain[i],.64)),.028,7);
    weave.mat=4;weave.sphere(...chain[i],.057,8,4);
   }
  }
 }
 await toObject(weave,'The guide ropes',{mats});
 for(const o of [...lamps,halo])D.objects.remove(o,{do_unlink:true});
}
export async function traveller(root){
 const vessel=D.libraries.load(root+'/assets/vessel.blend',{objects:['vessel']}).objects[0];
 C.scene.collection.objects.link(vessel);
 // The sub occupies about 35 pixels. Bake the silhouette once.
 const tmp=D.objects.new('Enamel proxy',vessel.data);C.scene.collection.objects.link(tmp);
 const mod=tmp.modifiers.new('Small white hull','DECIMATE');mod.ratio=.145;
 C.view_layer.update();
 vessel.data=D.meshes.new_from_object(tmp.evaluated_get(C.evaluated_depsgraph_get()));
 D.objects.remove(tmp,{do_unlink:true});
 const white=[1,.915,.79],hot=material('Our warm white',N=>N.out(N.emit(white,27)));
 const metal=material('Research enamel',N=>N.out(N.fog(N.adds(N.bsdf({'Base Color':[.83,.84,.782],Roughness:.35,Metallic:.26}),N.emit(white,.143)))));
 const dark=material('Hatch seals',N=>N.out(N.fog(N.bsdf({'Base Color':[.011,.024,.031],Roughness:.38,Metallic:.41}))));
 [metal,dark,hot,hot,dark,metal].forEach((m,i)=>{vessel.material_slots[i].material=m});
 vessel.scale=[.36,.36,.36];
 travel(vessel,1,240,(_,f)=>flight((f-1)/24),{step:4});
 travel(vessel,1,240,t=>[-.093+.043*sin(6*t),.049*cos(5*t),-.63+.043*sin(6*t)],{path:'rotation_euler',step:4});
 const bulb=new Geo();bulb.sphere(0,0,0,.163,12,8);
 const b=await toObject(bulb,'Forward light',{mats:[hot]});b.parent=vessel;b.location=[.44,.92,.38];
 const fill=light('POINT','Machine glint',[.35,-.86,1.37],{energy:47.3,size:.31,color:white,range:2.32,shadow:false});fill.parent=vessel;
 const amber=light('POINT','Light from the passing lamps',[-1.04,-.559,.33],{energy:8,color:[1,.432,.11],size:.54,range:1.92,shadow:false});amber.parent=vessel;
 const spills=[[1,11],[30,23],[58,8],[94,47],[136,8],[172,56],[207,15],[240,8]];
 keys(amber.data,'energy',spills,{ease:'BEZIER'});
 const cone=new Geo();
 const beam=material('Light down the street',N=>{
  const d=N.dat(),f=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')));
  const edge=N.map(f,.16,.706,0,1,'SMOOTHSTEP');
  const dust=N.map(N.noise(N.geom(),3.41,4,.65).fac,.24,.76,.61,1.23);
  const fade=N.times(N.pow(N.minus(1,d.b),2.46),N.map(d.b,.56,.939,1,0,'SMOOTHSTEP'));
  N.out(N.adds(N.glass0(),N.emit(white,N.times(N.times(edge,d.c),N.times(fade,dust)))));
 },{blend:true,shadow:false});
 for(let j=1;j<=6;j++){
  cone.push(Geo.along([.44,.92,.38],[.23,1,-.137]));
  cone.surf(22,18,(u,v)=>{let r=.09+v*(1+j*.96);return [r*cos(u*TAU),r*sin(u*TAU),34*v,u,v,.067*exp(-3*(j/6)**2),0]},{wrapU:true});
  cone.pop();
 }
 const beamObj=await toObject(cone,'The searchlight',{mats:[beam]});beamObj.parent=vessel;beamObj.visible_shadow=false;
}

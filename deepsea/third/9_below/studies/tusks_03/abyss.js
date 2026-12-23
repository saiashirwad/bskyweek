import {Geo,material,toObject,rng,V,TAU,noise3,fbm,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
const {sin,cos,abs,PI,max,min,pow,sqrt}=Math;
// Cross-section along the long axis. The head tapers off in shadow.
// Keep a raised saddle under all the foundations of the lit city.
export async function carrier(p){
 const g=new Geo(),m=material('In its own shadow',N=>{
  const [x,y,z]=N.sep(N.geom()),n=N.geom('Normal');
  const lower=N.map(z,-126,-615,.32,.96);
  const fade=N.map(N.abs(N.minus(y,270)),940,1950,.005,1);
  const crease=N.noise(N.vmath('MULTIPLY',N.geom(),[.018,.003,.057]),1,3,.56).fac;
  const amount=N.plus(N.times(.64,fade),N.times(N.times(.44,crease),lower));
  const grooves=N.map(N.noise(N.vmath('MULTIPLY',N.coord(),[.001,.00029,.026]),1,2,.47).fac,.27,.65,.25,1.2);
  const cold=N.mixc(N.plus(N.times(grooves,.042),N.times(amount,.46)),[.00028,.0011,.00184],[.009,.038,.047]);
  const crown=N.times(N.map(z,-187,4,0,.073,'SMOOTHSTEP'),N.map(N.abs(N.minus(y,270)),1124,570));
  const burn=N.vmath('SCALE',[.256,.083,.018],undefined,N.times(crown,crease));
  const falloff=N.map(N.abs(N.minus(y,126)),883,2010,.046,.45,'SMOOTHSTEP');
  const curtain=N.times(N.map(z,466,-415,.093,.238),N.map(crease,.23,.7,.59,1.17));
  const rim=N.map(N.abs(N.vmath('DOT_PRODUCT',n,N.geom('Incoming'))),.47,0,0,.31);
  const tone=N.times(N.plus(rim,N.plus(curtain,falloff)),N.map(grooves,0,1.02,.7,1.37));
  const frost=N.vmath('SCALE',[.012,.051,.057],undefined,tone);
  N.out(N.emit(N.vmath('ADD',frost,N.vmath('ADD',cold,burn))));
 });
 g.surf(130,258,(u,v)=>{
  const y=-1290+v*3220,a=TAU*u,tail=smooth(693,2120,y);
  const w=pow(max(.00003,1-(2*v-1)**4),.43)*(1-.886*tail);
  const x=468*w*sin(a)+tail*297;
  const f=fbm(x*.012,y*.008,cos(a)*8,4);
  const l=cos(a),flute=pow(.5+.5*cos(62*a+.004*y),1.6)*smooth(-.12,-.74,l);
  const z=-314+333*w*l-tail*71+17*f-61*smooth(-639,-1190,y)+11*flute+89*smooth(1676,2098,y)-43*smooth(25,1720,y);


  return [x,y,z];
 },{wrapU:true});
 const finStart=g.n;
 const fin=(side)=>{
  g.surf(32,42,(u,v)=>{
   const a=u*TAU;
   const w=pow(max(0,1-v),.62)*(1-.34*sin(v*PI));
   return [side*(252+364*v+146*sin(v*PI)),-580+943*v+377*w*sin(a),-244-v*419-137*sin(v*PI)+58*w*cos(a)];
  },{wrapU:true});
 };
 fin(1);
 const finEnd=g.n;
 // One unbroken fluke, with a narrow median notch.
 g.surf(32,92,(u,v)=>{
  const a=u*TAU,t=2*v-1,Q=sqrt(t*t+.008)-.089;
  const wing=sqrt(max(.00001,1-t*t))*(1-.4*Q);
  const span=528*t;
  const sweep=1941+441*Q**1.72-103*sin(PI*Q);
  const chord=162*wing*(1-.38*gauss(t,.16));
  return [291+span,sweep+chord*cos(a),-350+151*Q+38*Q*Q+61*wing*sin(a)];
 },{wrapU:true});
 const whale=await toObject(g,'The carrier',{mats:[m]});
 whale.shape_key_add({name:'Weight'});
 // A single downstroke flexes the peduncle before reaching the fluke.
 function stroke(name,fn,rows){
  const sk=whale.shape_key_add({name,from_mix:false}),co=new Float32Array(g.p);
  for(let i=0;i<co.length;i+=3){
   const [dx,dy,dz]=fn(co[i],co[i+1],co[i+2],i/3>=finStart&&i/3<finEnd);
   co[i]+=dx;co[i+1]+=dy;co[i+2]+=dz;
  }
  sk.data.foreach_set('co',co);sk.slider_min=-1;sk.slider_max=1.34;
  keys(whale.data.shape_keys,'key_blocks["'+name+'"].value',rows);
 }
 stroke('Turn',(x,y)=>{const k=smooth(1127,2150,y);return [-153*k,-104*k,449*k]},
  [[1,.35],[173,.35],[194,.91],[206,.95],[240,-.86],[254,-.95],[285,-.28],[312,.24]]);
 stroke('Fluke',(x,y)=>{const k=smooth(1745,2475,y);return [0,-162*k,235*k]},
  [[1,.13],[174,.13],[211,.93],[248,-.82],[269,-.5],[312,.26]]);
 stroke('Arch',(x,y,z,fin)=>{
  const bend=gauss(y-15,850)*smooth(0,-280,z);
  return fin?[24,-72,-268*smooth(329,784,x)]:[0,0,59*bend-67*smooth(911,1306,y)];
 },[[1,0],[175,0],[207,.377],[238,1],[264,.788],[309,.16]]);
}
export async function water(p){
 const g=new Geo();g.box(-6900,2150,0,10,29100,18200);
 const bg=material('Nine leagues',N=>{
  const [u,v]=N.sep(N.coord('Window'));
  const centered=N.minus(u,.5);
  const beam=N.noise(N.comb(N.times(N.plus(u,N.times(v,.078)),19),N.times(v,1.9),4),1,4,.55,.56).fac;
  const soft=N.noise(N.comb(N.times(u,5),N.times(v,2),8),.93,5,.61).fac;
  const tint=N.times(N.map(beam,.2,.78,.74,1.05),N.map(soft,.19,.84,.61,1.09));
  const dim=N.times(N.map(N.abs(centered),.49,0,.212,1),N.map(v,.31,.93,.096,1.28));
  const clear=N.mixc(N.times(tint,dim),[.00028,.0016,.0022],[.019,.097,.125]);
  const radius=N.vmath('LENGTH',N.comb(N.times(centered,2.22),N.minus(v,.788),0));
  const scatter=N.times(N.map(radius,.49,.03,0,.112,'SMOOTHSTEP'),N.map(soft,.22,.79,.22,1.39));
  const wake=N.vmath('SCALE',[.25,.116,.042],undefined,scatter);
  const t=N.attr('seconds','VIEW_LAYER').fac;
  const level=N.map(N.abs(N.minus(v,.392)),.269,.024,0,1,'SMOOTHSTEP');
  const fall=N.map(t,6.75,10.07,1,0,'SMOOTHSTEP');
  const sea=N.vmath('SCALE',[.008,.037,.047],undefined,N.times(N.times(level,fall),tint));
  N.out(N.emit(N.vmath('ADD',N.vmath('ADD',clear,wake),sea)));
 });
 await toObject(g,'Black current',{mats:[bg]});
}

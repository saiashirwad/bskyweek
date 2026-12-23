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
  const falloff=N.map(N.abs(N.minus(y,126)),883,2010,.012,.39,'SMOOTHSTEP');
  const curtain=N.times(N.map(z,466,-415,.025,.161),N.map(crease,.23,.7,.59,1.17));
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
 const fin=(side)=>{
  g.surf(32,42,(u,v)=>{
   const a=u*TAU;
   const w=pow(max(0,1-v),.62)*(1-.34*sin(v*PI));
   return [side*(252+364*v+146*sin(v*PI)),-580+943*v+377*w*sin(a),-244-v*419-137*sin(v*PI)+58*w*cos(a)];
  },{wrapU:true});
 };
 fin(1);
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
 const flick=whale.shape_key_add({name:'Turn',from_mix:false}),co=new Float32Array(g.p);
 for(let i=0;i<co.length;i+=3){
  const y=co[i+1],k=smooth(905,2490,y);
  co[i+2]+=k*312;co[i]-=k*175;
 }
 flick.data.foreach_set('co',co);
 keys(whale.data.shape_keys,'key_blocks["Turn"].value',[[1,.8],[137,.21],[250,.065],[288,.11]]);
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
  N.out(N.emit(N.vmath('ADD',clear,wake)));
 });
 await toObject(g,'Black current',{mats:[bg]});
}

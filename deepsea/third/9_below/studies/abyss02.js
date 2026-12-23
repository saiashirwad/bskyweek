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
  const cold=N.mixc(N.plus(N.times(grooves,.17),amount),[.00028,.0011,.00184],[.009,.038,.047]);
  const crown=N.times(N.map(z,-245,4,0,.104,'SMOOTHSTEP'),N.map(N.abs(N.minus(y,270)),1124,570));
  const burn=N.vmath('SCALE',[.256,.083,.018],undefined,N.times(crown,crease));
  N.out(N.emit(N.vmath('ADD',cold,burn)));
 });
 g.surf(130,258,(u,v)=>{
  const y=-1190+v*3310,a=TAU*u,tail=smooth(693,2120,y);
  const w=pow(max(.00003,1-(2*v-1)**6),.394)*(1-.886*tail);
  const x=493*w*sin(a)+tail*128;
  const f=fbm(x*.012,y*.008,cos(a)*8,4);
  const l=cos(a),flute=pow(.5+.5*cos(62*a+.004*y),1.6)*smooth(-.12,-.74,l);
  const z=-291+288*w*l-tail*74+21*f-79*smooth(-501,-1172,y)+9*flute+144*smooth(1546,2098,y);

  return [x,y,z];
 },{wrapU:true});
 const fin=(side)=>{
  g.surf(32,42,(u,v)=>{
   const a=u*TAU;
   const w=pow(max(0,1-v),.62)*(1-.34*sin(v*PI));
   return [side*(226+428*v),-427+1060*v+263*w*sin(a),-282-v*341-39*sin(v*PI)+41*w*cos(a)];
  },{wrapU:true});
 };
 fin(1);fin(-1);
 // Two lobes, receding together, no lights along the fin.
 for(let side of [-1,1]){
  g.surf(28,32,(u,v)=>{
   const a=TAU*u,w=sqrt(max(.0001,1-v))*(1-.38*sin(v*PI));
   return [123+side*468*v,2028+v*419+153*w*cos(a),-237+164*v+53*w*sin(a)];
  },{wrapU:true});
 }
 await toObject(g,'The carrier',{mats:[m]});
}
export async function water(p){
 const g=new Geo();g.box(-6900,2150,0,10,29100,18200);
 const bg=material('Nine leagues',N=>{
  const [u,v]=N.sep(N.coord('Window'));
  const centered=N.minus(u,.5);
  const beam=N.noise(N.comb(N.times(N.plus(u,N.times(v,.078)),19),N.times(v,1.9),4),1,4,.55,.56).fac;
  const soft=N.noise(N.comb(N.times(u,5),N.times(v,2),8),.93,5,.61).fac;
  const tint=N.times(N.map(beam,.2,.78,.61,1.11),N.map(soft,.19,.84,.59,1.12));
  const dim=N.times(N.map(N.abs(centered),.49,0,.212,1),N.map(v,.31,.93,.096,1.28));
  const clear=N.mixc(N.times(tint,dim),[.00028,.0016,.0022],[.021,.117,.149]);
  const radius=N.vmath('LENGTH',N.comb(N.times(centered,2.22),N.minus(v,.806),0));
  const scatter=N.times(N.map(radius,.49,.03,0,.112,'SMOOTHSTEP'),N.map(soft,.22,.79,.22,1.39));
  const wake=N.vmath('SCALE',[.24,.113,.028],undefined,scatter);
  N.out(N.emit(N.vmath('ADD',clear,wake)));
 });
 await toObject(g,'Black current',{mats:[bg]});
}

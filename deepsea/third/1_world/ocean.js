import bpy from 'bpy';
import {Geo,material,toObject,V,rng,noise3,fbm,TAU,smooth} from 'core.js';
import {keys} from 'motion.js';
// Waves with different true deep-water dispersion, each in two quadratures.
// No texture sequences and no simulation dependency on the previous frame.
const {sin,cos,sqrt,exp}=Math;
const modes=[[28,.41,-.41],[17,.20,.79],[11,.125,-.14],[8.3,.084,1.12],[4.9,.062,-.76],[2.2,.031,.39],[1.83,.024,1.55]];
const tim=f=>(f-1)/24;
function at(x,y,t){
 let z=0;
 for(const [len,amp,a] of modes){
  const k=TAU/len;
  z+=amp*sin(k*(x*sin(a)+y*cos(a))+t*sqrt(k*9.81));
 }
 return z;
}
export function depth(f){
 const t=tim(f);
 return at(-7.47,62,t)+.31-.77*smooth(3,4.93,t)-2.4*smooth(4.04,6.26,t)-4*smooth(5.3,8,t);
}
function surface(p){
 return material('A sea with no shore',N=>{
  const t=N.attr('seconds','VIEW_LAYER').fac,P=N.geom(),[x,y,z]=N.sep(P);
  const uv=N.comb(x,N.plus(y,N.times(t,.71)),N.times(t,.27));
  const small=N.noise(uv,1.38,4,.62,.31).fac;
  const mid=N.noise(N.comb(x,N.plus(y,N.times(t,1.44)),z),.34,3,.58,.43).fac;
  const h=N.plus(N.times(small,.35),mid);
  const n=N.bump(h,.51,.195);
  const incoming=N.geom('Incoming');
  const r=N.vmath('REFLECT',N.vmath('SCALE',incoming,undefined,-1),n);
  const [a,b,c]=N.sep(r);
  const glint=(v,soft,sharp)=>N.map(N.vmath('DOT_PRODUCT',r,V.norm(v)),soft,sharp,0,1,'SMOOTHSTEP');
  const diffuse=N.times(N.map(c,-.017,.198,.003,.094),N.map(a,-.34,.49,.74,.18));
  const path=glint([-.19,1,.164],.975,1);
  const moon=glint([-.326,1,.173],.9983,1);
  const frost=N.map(z,-.8,1.34,.19,1);
  const light=N.plus(N.times(frost,N.plus(diffuse,N.times(path,.312))),N.times(1.39,moon));
  const gleam=N.vmath('SCALE',[.58,.812,.96],undefined,N.plus(.00086,light));
  const far=N.map(y,69,740,0,1,'SMOOTHSTEP');
  const haze=N.mixc(far,gleam,[.047,.073,.086]);
  // The hull leaves a broad pool under the wave, stretched by its ripples.
  const xx=N.plus(N.plus(x,6.63),N.times(N.minus(small,.5),1.71));
  const yy=N.minus(y,61.62);
  const dist=N.vmath('LENGTH',N.comb(xx,N.times(yy,.66),0));
  const fire=N.map(t,3.55,4.74,0,1,'SMOOTHSTEP');
  const spread=N.plus(2.53,N.times(fire,2.69));
  const lamp=N.times(N.map(t,5.15,7.51,1,0,'SMOOTHSTEP'),N.map(dist,spread,0,0,1,'SMOOTHSTEP'));
  const lens=N.times(N.pow(lamp,2.18),N.map(mid,.24,.76,.57,1.45));
  const core=N.mixc(fire,[.95,.97,1],[.042,.84,.49]);
  const patch=N.vmath('SCALE',core,undefined,N.times(lens,N.map(t,4.28,5.92,1.52,.47)));
  const streak=N.times(N.map(N.abs(N.plus(N.over(x,y),.107)),.028,.001),N.times(N.map(y,28,60),N.map(y,66,60)));
  const flick=N.times(streak,N.times(N.map(h,.59,.83,.01,1),N.map(t,3.4,5.39,1,0)));
  const lamp2=N.vmath('SCALE',core,undefined,flick);
  const shade=N.map(t,8.05,8.86,1,0,'SMOOTHSTEP');
  const close=N.map(y,1,11,.024,1);
  const out=N.vmath('ADD',N.vmath('ADD',N.vmath('SCALE',haze,undefined,close),patch),lamp2);
  N.out(N.emit(out,shade));
 });
}
export async function ocean(p){
 const g=new Geo(),m=surface(p);
 g.surf(328,232,(u,v)=>{
  const y=1+86*v*v+990*v**10,x=(u-.5)*(1.15*y+4);
  return [x,y,.066*fbm(x*.41,y*.37,3,3)];
 });
 const water=await toObject(g,'The winds',{mats:[m]});water.shape_key_add({name:'Calm'});
 for(const [len,amp,a] of modes)for(let q=0;q<2;q++){
  const name='Wave '+len+' '+q,b=water.shape_key_add({name,from_mix:false});
  const co=new Float32Array(g.p),k=TAU/len,omega=sqrt(9.81*k);
  for(let i=0;i<co.length;i+=3){
   const x=co[i],y=co[i+1],ph=(x*sin(a)+y*cos(a))*k+q*Math.PI*.5;
   const A=amp*(1-.85*smooth(len*10,len*26,y));
   co[i+2]+=A*sin(ph);co[i]+=.56*A*sin(a)*cos(ph);co[i+1]+=.56*A*cos(a)*cos(ph);
  }
  b.data.foreach_set('co',co);b.slider_min=-1;
  const track=Array.from({length:216},(_,i)=>[i+1,(q?sin:cos)(omega*i/24)]);
  keys(water.data.shape_keys,'key_blocks["'+name+'"].value',track,{ease:'LINEAR'});
 }
 const wave=new Geo();
 wave.surf(371,157,(u,v)=>{
  const x=(u-.5)*96,y=(v-.5)*36,h=y+.135*x+.4*noise3(x*.4,y*.07,17);
  const crest=5.02*exp(-((h*.196)**2));
  return [x,y,crest-1.03+.72*fbm(x*.19,y*.27,6)+.083*sin(2.7*x+.65*y)+.072*noise3(x*2,y*2,34)];
 });
 const crest=await toObject(wave,'The last wave',{mats:[m]});
 keys(crest,'location',[[1,57],[216,1.42]],{index:1,ease:'LINEAR'});
 keys(crest,'location',[[1,-6],[132,-5.4],[162,-3.3],[181,-1.47],[207,0],[216,.35]],{index:2});
}

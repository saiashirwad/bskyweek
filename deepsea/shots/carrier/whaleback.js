// Long axis runs toward +X. a is the meridian in radians from the spine.
import {TAU,V,rng,smooth,gauss,lerp,clamp,fbm,noise3,Geo,material,toObject} from 'core.js';
const {PI,cos,sin,abs,max,min,sqrt,pow,exp}=Math;
export const bend=x=>6*gauss(x-9,49);
export const girth=x=>22.65*(1-.17*gauss(x+104,49)-.61*smooth(-43,-163,x)-.105*smooth(47,123,x))*sqrt(max(.00002,1-smooth(107,143,x)**2));
export const keel=x=>-22.65+bend(x)+.048*x-2.6*gauss(x+74,45)+1.1*gauss(x-70,31);
export const edge=x=>10.65*sqrt(max(.01,1-(x/37)**2))+.94*sin(x*.22)+.46*sin(x*.59);
const sheet=(x,y)=>gauss(max(0,abs(x)-29),6)*gauss(y-edge(x),1.76);
export function point(x,a,off=0){
 const r=girth(x),s=sin(a),c=cos(a),y=r*s*1.14,t=a*22.65;
 const hill=sheet(x,y)*smooth(.39,.76,c),burial=hill*(.8+.38*sin(.9*x)+.81*fbm(x*.24,y*.52,2,3));
 const rip=fbm(x*.072,t*.195,8.2,3),m=fbm(.21*x,.074*t,7,3);
 const folds=smooth(2,14,abs(t))*smooth(46,35,abs(t))*(.63+.6*m);
 const ribs=smooth(27,42,abs(t))*smooth(-81,4,x);
 const w=t+.26*rip+.0022*(x-14)**2+.8*sin(x*.052);
 const pleats=pow(.5+.5*cos(w*5.24),2.15);
 const crease=abs(noise3(x*.26+1.23*rip,t*.12+.6*m,17));
 const displacement=.52*rip+.26*m-.86*folds*crease+.26*ribs*pleats+.11*noise3(x*.74,t*.86,9)+burial;
 const R=r+displacement*smooth(.02,12,r)+off;
 return [x,1.14*R*s,keel(x)+R*c,x,t,c,burial];
}
export const roof=(x,y)=>point(x,Math.asin(y/(girth(x)*1.14)))[2];
export function skin(){
 return material('Cetacean | silt and slate',N=>{
  const d=N.dat(),p=N.comb(d.a,d.b,3),pore=N.noise(p,3.7,4,.68).fac;
  const w=N.noise(p,.11,4,.58).color,warp=N.vmath('ADD',p,N.vmath('SCALE',w,undefined,3.2));
  const crumple=N.noise(N.vmath('MULTIPLY',warp,[1.58,.59,1]),.69,4,.52,.31).fac;
  const line=N.abs(N.minus(crumple,.52));
  const low=N.noise(p,.062,5,.56,.27).fac;
  const folds=N.noise(N.vmath('MULTIPLY',warp,[.22,1.11,1]),1.3,3,.57,.28).fac;
  const crease=N.times(N.map(d.c,.98,.49),N.map(d.c,-.25,.05));
  const h=N.plus(N.times(N.map(d.c,.7,0,.23,.71),folds),N.plus(N.times(pore,.29),N.times(N.math('SQRT',line),crease)));
  const patches=N.plus(N.times(low,.65),N.times(pore,.35));
  const slate=N.mixc(N.map(patches,.35,.67),[.008,.012,.015],[.067,.085,.092]);
  const cap=N.times(N.map(d.c,.66,.99),N.map(N.plus(patches,N.times(folds,.26)),.49,.83,.02,.62));
  const col=N.mixc(cap,slate,[.11,.137,.132]);
  const shaded=N.mixc(N.times(crease,N.map(line,.071,.008,0,.41)),col,[.005,.009,.011]);
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:shaded,Normal:N.bump(h,.52,.25),Roughness:.89}).outputs[0]));
 });
}
export async function ridge(){
 const g=new Geo();
 // Concentrate most vertices on the visible shoulder and flank.
 g.surf(856,372,(u,v)=>{
  const a=v<.74?lerp(-.48,2.66,v/.74):lerp(2.66,TAU-.48,(v-.74)/.26);
  const x=lerp(-163,143,u)+17*sin((u-.5)*-TAU);
  return point(x,a);
 },{wrapV:true});
 const body=await toObject(g,'Ridge',{mats:[skin()]});
 const R=rng(9101),k=new Geo(),l=new Geo();
 // Thin ivory seams, with a dark rim. Old wounds taper out into ragged breaks.
 for(const [x0,a0,length,drift,num] of [[42,.77,22,.34,3],[2,1.07,14,-.18,1],[-48,.81,27,.22,2],[69,1.27,13,.35,1],[21,.64,5,-.08,3],[-9,.66,6,-.28,2],[14,1.37,13,.15,1]]){
  for(let i=0;i<num;i++){
   const x1=x0+R.gauss()*1.13,a1=a0+.022*i,sd=R()*12,b=length*R.range(.54,1.24);
   const rr=R.range(.06,.18);
   k.surf(Math.round(5*b),6,(u,v)=>{
    const x=x1-b*u,sz=sin(PI*u)**.68*(1+.66*fbm(2*x,sd,4,2)),a=a1+drift*u-.043*sin(PI*u)+.008*fbm(x*.31,sd,5,3)+rr*sz*(v-.5)*2.1/22;
    const p=point(x,a,-.044+sz*(.11-.19*(2*v-1)**2));
    return [p[0],p[1],p[2],u,v,sd,sz];
   },{flip:true});
  }
 }
 const scarring=material('Healed scratches',N=>{
  const p=N.coord(),n=N.noise(p,5,4,.61).fac,d=N.dat();
  const c=N.mixc(N.times(N.map(n,.34,.66),N.map(N.abs(N.minus(.5,d.b)),.5,.24)),[.019,.026,.027],[.195,.21,.19]);
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:c,Roughness:.92}).outputs[0]));
 });
 await toObject(k,'Scars',{mats:[scarring]});
 for(let i=0;i<139;i++){
  const x0=R.range(-52,72),a0=R.range(.29,1.56);
  for(let j=0,n=R.int(8,52);j<n;j++){
   const x=x0+R.gauss()*.68,a=a0+R.gauss()*.014,r=R.range(.019,.083),p=point(x,a,-.018).slice(0,3);
   l.push(Geo.along(p,[.04,sin(a),cos(a)],r));
   l.lathe([[1.3,-.43],[1,.58],[.54,.99],[.21,.8],[.14,.27]],6);l.pop();
  }
 }
 await toObject(l,'Barnacle colonies',{mats:[material('Shell dust',N=>N.out(N.fog(N.bsdf({'Base Color':[.14,.15,.129],Roughness:.92,'Specular IOR Level':0}))))],sharp:42});
 return body;
}

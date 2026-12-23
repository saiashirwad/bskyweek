import bpy from 'bpy';
import {V,TAU,fbm,noise3,gauss,smooth,clamp,lerp,material,Geo,toObject} from 'core.js';
import {keys,travel} from 'motion.js';
import {girth,keel,bend} from './whaleback.js';
const {sin,cos,PI,max,min,abs,hypot,atan2,sqrt}=Math,D=bpy.data,C=bpy.context;
export const seq=(fn,step=4)=>{const p=[];for(let i=1;i<240;i+=step)p.push([i,fn((i-1)/24)]);p.push([240,fn(239/24)]);return p};
export const move=(o,fn,path='location')=>travel(o,1,240,(u,f)=>fn((f-1)/24),{path,step:3});
export const shift=t=>1.5*(t-5.5),dive=t=>-25*smooth(8,10.11,t);
const phase=t=>(t-5.76)*.62,span=.023;
const gain=t=>smooth(.45,3.95,t)*(1-.69*smooth(6.7,9.85,t));
const C1=t=>gain(t)*cos(phase(t)),C2=t=>gain(t)*sin(phase(t));
export const wave=(x,t)=>6*(C1(t)*cos(span*x)-C2(t)*sin(span*x))-bend(x);
export function shape(o,name,q,fn){
 const a=o.shape_key_add({name,from_mix:false});a.slider_min=-1;a.slider_max=2;
 a.data.foreach_set('co',q);
 keys(o.data.shape_keys,'key_blocks["'+name+'"].value',seq(fn));
}
function groove(x,t){
 const base=t+.38*sin(.086*x+.11*t)+.97*noise3(.032*x,.097*t,7)+.21*noise3(.11*x,.22*t,4);
 const broad=base+.8*sin(.064*x+.327*t)+.37*sin(t*.48-.031*x);
 const A=sin(.81*broad+.4*sin(t*.25));
 const forms=.34*A+.21*sin(1.43*base+.036*x)+.094*sin(2.4*base+.07*x);
 const valley=abs(sin(.61*base+.6*sin(.5*base)+.0021*x*x));
 const lower=.63*(valley**.56-.65)+.19*sin(.94*base);
 return .56*lerp(forms,lower,smooth(25,38,t))*(.65+.73*noise3(x*.046,t*.123,3))+.23*fbm(x*.11,t*.32,9,4);
}
export function displace(name,rig){
 const o=D.objects.get(name),m=o.data,n=m.vertices.length,q=new Float32Array(n*3);
 m.vertices.foreach_get('co',q);o.parent=rig;
 const u=new Float32Array(q.length),v=new Float32Array(q.length);
 const skin=name==='Ridge',onHide=skin||name==='Scars'||name==='Barnacle colonies';
 // The first spatial harmonic carries the crest and the local contraction of flank folds.
 for(let i=0;i<q.length;i+=3){
  const x=q[i],y=q[i+1],z=q[i+2],k=span*x;
  let dx=0,dz=0,open=0;
  if(onHide&&y>0&&abs(x)<138){
   const center=keel(x),a=atan2(y/1.14,z-center),t=a*22.65;
   const mask=smooth(7,17,t)*smooth(65,49,t)*smooth(136,110,abs(x));
   if(mask>0){
    const amp=groove(x,t),r=hypot(y/1.14,z-center)-girth(x);
    const amount=(amp-.46*r)*mask;
    dx=sin(a)*1.14;dz=cos(a);open=amp*.37*mask;
    q[i+1]+=dx*amount;q[i+2]+=dz*amount;
    if(name==='Scars'||name==='Barnacle colonies'){
     q[i+1]+=.017*dx;q[i+2]+=.017*dz;
    }
   }
  }
  q[i+2]-=bend(x);
  u[i]=v[i]=x;u[i+1]=q[i+1]+open*dx*cos(k);v[i+1]=q[i+1]-open*dx*sin(k);
  u[i+2]=q[i+2]+(6+open*dz)*cos(k);v[i+2]=q[i+2]-(6+open*dz)*sin(k);
 }
 m.vertices.foreach_set('co',q);m.update();o.shape_key_add({name:'Rest'});
 shape(o,'Lift',u,C1);shape(o,'Travel',v,C2);
}
export function hide(){
 const o=D.objects.get('Ridge');
 o.data.materials[0]=material('Whale | blue slate',N=>{
  const d=N.dat(),p=N.comb(d.a,d.b,2);
  const n=N.noise(p,.069,4,.51,.41).fac;
  const t=N.noise(N.comb(N.times(d.a,.31),d.b,1),.47,4,.5,.39).fac;
  const edge=N.times(.37,N.times(N.map(d.c,.7,1),N.map(n,.28,.74)));
  const color=N.mixc(N.map(N.plus(n,N.times(t,.19)),.38,.79),[.014,.019,.025],[.052,.078,.083]);
  const c=N.mixc(edge,color,[.071,.091,.094]);
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:c,Normal:N.bump(t,.35,.139),Roughness:.92}).outputs[0]));
 });
 const shell=D.objects.get('Barnacle colonies');shell.data.materials[0]=material('Drowned shells',N=>N.out(N.fog(N.bsdf({'Base Color':[.042,.051,.048],Roughness:.9,'Specular IOR Level':0}))));
}
export async function pectoral(rig){
 const g=new Geo(),reach=90;
 // Airfoil sections, narrow heel, irregular low tubercles on the leading edge.
 g.surf(76,241,(u,v)=>{
   const th=u*TAU,l=v*reach,r=sin(th),side=cos(th),tip=sqrt(max(.0003,1-v**4));
   const w=tip*(8.6+4.61*gauss(v-.34,.25)-3.8*v*v);
   const crest=.48+.51*sin(64*v+1.6*sin(13*v)+.29*sin(31*v));
   const bumps=(.46+1.19*crest**2)*smooth(.08,.25,v)*smooth(1,.84,v)*smooth(.5,1,side);
   const chord=w*side+bumps+7.2*sin(PI*v)-7*v*v;
   const height=tip*(3.54-2.62*v+.38*cos(v*10))*r*(1+.24*side)+.021*chord+1.8*sin(v*5.85)+.094*noise3(v*21,side*2,5);
   return [chord,l,height,v,side,r,crest];
 },{wrapU:true,flip:true});
 const mat=material('Fin | weathered edge',N=>{
  const d=N.dat(),p=N.coord(),n=N.noise(p,.26,4,.56,.49).fac;
  const front=N.times(N.map(d.b,.37,1),N.map(d.a,.04,.48));
  const top=N.times(N.map(d.c,-.13,.55),N.map(d.a,.03,.29));
  const base=N.mixc(top,[.002,.004,.005],[.009,.016,.019]);
  const color=N.mixc(N.times(front,N.map(n,.2,.74,.44,1)),base,[.053,.074,.078]);
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:color,Normal:N.bump(n,.31,.17),Roughness:.91}).outputs[0]));
 });
 const fin=await toObject(g,'Pectoral',{mats:[mat]});fin.parent=rig;
 const x=52,y=17,z=-24;
 move(fin,t=>[x,y,z+wave(x,t)]);
 const raised=t=>smooth(2.7,6.12,t)*(1-smooth(6.14,9.9,t));
 move(fin,t=>[(-20.7+25*raised(t))*PI/180,.165+.30*raised(t),.702],'rotation_euler');
 const m=fin.data,q=new Float32Array(m.vertices.length*3);m.vertices.foreach_get('co',q);fin.shape_key_add({name:'Still'});
 for(let i=0;i<q.length;i+=3)q[i+2]+=10.1*(q[i+1]/reach)**2;
 shape(fin,'Resistance',q,t=>1.67*(raised(t-.63)-raised(t)));
 return fin;
}

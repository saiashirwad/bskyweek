import bpy from 'bpy';
import {Geo,toObject,material,clamp,V,rng,lerp,smooth,gauss,fbm,noise3,TAU} from 'core.js';
import {shape} from './longwave.js';
import {keel,bend,girth} from './whaleback.js';
const {abs,PI,sin,cos,exp,atan2,hypot,pow,max,min,sqrt}=Math,D=bpy.data,C=bpy.context;
const amplitude=t=>smooth(.45,3.95,t)*(1-.69*smooth(6.7,9.85,t));
export const A=t=>amplitude(t)*cos((t-5.76)*.62),B=t=>amplitude(t)*sin((t-5.76)*.62);
export function fold4(x,t){
 const drift=1.15*noise3(.038*x,.096*t,18)+.24*noise3(.085*x,.19*t,4);
 const roll=t+.77*sin(.072*x+.29*t)+.041*x+drift;
 const core=abs(sin(.539*roll+.46*sin(.193*t+.11*x)+.32*noise3(.06*x,.12*t,8)));
 const valley=sqrt(core+.019)-.73;
 const outer=t+.86*sin(.063*x+.102*t)+.0016*(x-17)**2+.53*noise3(.036*x,.14*t,6);
 const cleft=abs(sin(1.07*outer+.22*sin(.87*t)+.21*sin(.17*x+.22*t)));
 const pleat=.48*(cleft**.66-.69)-.332*gauss(cleft,.22);
 const major=.54*valley*(.76+.58*noise3(.077*x,.12*t,13));
 const k=smooth(27,36,t);
 return [lerp(major,pleat,k)+.145*fbm(.129*x,.34*t,3.17,3),lerp(gauss(core,.106),gauss(cleft,.22),k)];
}
export function cuticles(){
 const m=D.objects.get('Ridge').data,n=m.vertices.length;
 const bases=['Rest','Lift','Travel'].map(k=>{const q=new Float32Array(3*n);m.shape_keys.key_blocks.get(k).data.foreach_get('co',q);return q;});
 const dat=new Float32Array(4*n);m.attributes.get('dat').data.foreach_get('color',dat);
 const [base,u,v]=bases;
 let count=0;
 for(let j=0,i=0;j<dat.length;j+=4,i+=3){
  const x=base[i],t=dat[j+1],a=t/22.65;
  const mask=smooth(8.3,15.1,t)*smooth(61,49,t)*smooth(125,102,abs(x));
  dat[j+3]=0;
  if(mask<=0)continue;
  const z0=keel(x)-bend(x),old=hypot(base[i+1]/1.14,base[i+2]-z0);
  const [h,groove]=fold4(x,t),r=girth(x)+h;
  const mr=lerp(old,r,mask),dy=1.14*sin(a),dz=cos(a),op=h*.36;
  base[i+1]=mr*dy;base[i+2]=z0+mr*dz;
  u[i+1]=lerp(u[i+1],(r+op*cos(.023*x))*dy,mask);v[i+1]=lerp(v[i+1],(r-op*sin(.023*x))*dy,mask);
  u[i+2]=lerp(u[i+2],z0+r*dz+(6+op*dz)*cos(.023*x),mask);
  v[i+2]=lerp(v[i+2],z0+r*dz-(6+op*dz)*sin(.023*x),mask);
  dat[j+3]=groove*mask;count++;
 }
 m.vertices.foreach_set('co',base);['Rest','Lift','Travel'].forEach((k,i)=>m.shape_keys.key_blocks.get(k).data.foreach_set('co',bases[i]));
 m.attributes.get('dat').data.foreach_set('color',dat);m.update();
 return count;
}
export function epidermis(){
 return material('Folded slate',N=>{
  const d=N.dat(),p=N.comb(d.a,d.b,2),x=d.a,t=d.b;
  const stains=N.noise(p,.127,4,.57,.22).fac,marbling=N.noise(p,1.73,3,.61,.13).fac;
  const warp=N.vmath('ADD',p,N.vmath('SCALE',N.noise(p,.25,3,.51,.17).color,undefined,1.24));
  const soft=N.noise(N.vmath('MULTIPLY',warp,[.48,.94,.7]),.69,2,.46,.12).fac;
  const mid=N.abs(N.minus(soft,.495));
  const split=N.map(mid,.044,.003,0,1,'SMOOTHSTEP');
  const grain=N.noise(N.vmath('MULTIPLY',warp,[.76,1.34,1]),1.88,2,.53,.13).fac;
  const fine=N.abs(N.minus(grain,.51));
  const cavity=N.map(fine,.041,.004);
  const detail=N.plus(N.times(.36,N.math('SQRT',mid)),N.times(.13,N.math('SQRT',fine)));
  const height=N.minus(N.plus(detail,N.times(.086,marbling)),N.plus(N.times(.048,split),N.times(.019,cavity)));
  const damp=N.map(N.plus(stains,N.times(.28,marbling)),.4,.9);
  let color=N.mixc(damp,[.015,.022,.029],[.059,.083,.091]);
  color=N.mixc(N.times(.36,N.map(d.c,.73,1)),color,[.068,.088,.094]);
  const shade=N.max(N.times(.39,d.d),N.plus(N.times(.109,split),N.times(.08,cavity)));
  color=N.mixc(shade,color,[.002,.004,.006]);
  // Healed abrasions live in the skin coordinate system, so they cannot lift off or break up in motion.
  let mask=0;
  const edge=N.plus(N.times(.43,N.minus(marbling,.5)),N.times(.65,N.minus(stains,.5)));
  for(const [x0,t0,len,ang,arc,w] of [[26,19.2,18,-.18,1.15,.73],[23.4,20.5,11,-.19,.46,.28],[-13,15.68,9,.54,1.33,.51],[-1,30.2,14,.24,.81,.45]]){
   const u=N.over(N.minus(x,x0),len/2),fade=N.map(N.abs(u),1,.25,0,1,'SMOOTHSTEP');
   const path=N.plus(N.plus(t0,N.times(ang*len*.5,u)),N.times(arc,N.times(u,u)));
   const width=N.plus(.014,N.times(w,fade));
   const delta=N.abs(N.plus(N.minus(t,path),edge));
   const stripe=N.times(fade,N.map(N.over(delta,width),1.33,.06,0,1,'SMOOTHSTEP'));
   mask=N.max(mask,stripe);
  }
  const worn=N.times(N.map(marbling,.28,.73,.51,.95),mask);
  color=N.mixc(worn,color,[.157,.171,.155]);
  const h=N.minus(height,N.times(.22,mask));
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:color,Normal:N.bump(h,.41,.25),Roughness:.94}).outputs[0]));
 });
}
export function place(x,t,r=0){
 const a=t/22.65,[f]=fold4(x,t),R=girth(x)+f+r;
 return [x,1.14*R*sin(a),keel(x)-bend(x)+R*cos(a)];
}
export function attach(ob){
 const m=ob.data,q=new Float32Array(m.vertices.length*3);
 m.vertices.foreach_get('co',q);ob.parent=D.objects.get('Carrier');
 ob.shape_key_add({name:'Rest'});
 for(const j of [0,1]){
  const v=new Float32Array(q);
  for(let i=0;i<q.length;i+=3){
   const x=q[i],a=atan2(q[i+1]/1.14,q[i+2]-keel(x)+bend(x)),k=j===0?cos(.023*x):-sin(.023*x);
   const d=fold4(x,a*22.65)[0]*.36*k;
   v[i+1]+=1.14*sin(a)*d;v[i+2]+=6*k+cos(a)*d;
  }
  shape(ob,j?'Travel':'Lift',v,j?B:A);
 }
}
export async function crust(){
 const g=new Geo(),R=rng(1944);
 for(const [x0,t0] of [[1.8,23.3],[4.8,21.7],[2.9,24.1],[-2.2,22.8],[18,17.5],[22,16.8],[-11,23.7],[33,23],[29,25],[-4,28],[8.9,27],[2,26],[-16,17]]){
  for(let j=0;j<43;j++){
   const x=x0+.53*R.gauss(),t=t0+.28*R.gauss(),r=R.range(.031,.092);
   g.push(Geo.along(place(x,t,-.014),[.04,sin(t/22.65),cos(t/22.65)],r));
   g.lathe([[1.36,-.47],[1,.44],[.76,.96],[.33,.97],[.26,.41]],7);
   g.pop();
  }
 }
 const shell=material('Worn calcite',N=>N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:[.088,.094,.083,1],Roughness:.91}).outputs[0])));
 attach(await toObject(g,'Fouling',{mats:[shell],sharp:36}));
}

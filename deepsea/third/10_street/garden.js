import {Geo,V,TAU,rng} from 'core.js';
const {sin,cos,PI,abs,pow}=Math;
const path=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));
// Gorgonian, in a sheet across the current. Finer branches reunite
// at irregular intervals. The only attachment is a broad holdfast.
function fan(g,R,L){
 g.push(Geo.trs([0,.022,.074],[.28,-.191,.34],L));
 const pt=(u,t)=>{
  const a=u*1.162,r=(.97-.263*u*u+.04*sin(11*u))*t;
  return [r*sin(a)+.017*sin(19*t+u*9)*t,r*cos(a),.124*sin(3*u)*t+.042*sin(t*6+u)*t];
 };
 g.mat=16;
 for(let i=-7;i<=7;i++){
  const u=i/7;
  const top=R.range(.837,1.065);
  g.tube(path(12,t=>pt(u,t*top)),t=>.019-.012*t,4);
  for(let j=1;j<6;j++){
   const t=.18+j*.114+R.range(-.034,.027),a=pt(u,t);
   const b=pt(u+R.range(-.162,.165),t+R.range(.101,.208));
   g.tube([a,V.add(V.mul(V.add(a,b),.5),[.007,-.015,.009]),b],t=>.008-.0045*t,4);
  }
  if(i<7)for(let j=0;j<5;j++){
   if(R()<.26)continue;
   const t=.32+j*.123+R.range(-.066,.043);
   const q=R.range(-.074,.05);
   g.tube(path(3,f=>pt(u+f/7,t+f*q-.027*sin(f*PI))),.0067,4);
  }
 }
 g.pop();
}
export function gardens(g,R,x,y,z,a,h,coral=false){
 g.push(Geo.trs([x,y,z-.056],[0,0,a]));
 // Twisted holdfast gripping the outer stone.
 for(let j=0;j<9;j++){
  const a=j*TAU/9;
  g.mat=j%2?3:2;
  g.tube(path(6,t=>[cos(a+.46*t)*.233*t,sin(a+.46*t)*.233*t,.101-.155*t+.04*sin(t*PI)]),t=>.034*(1-.789*t),5);
 }
 if(coral)fan(g,R,h*.771);
 const n=coral?5:9;
 for(let i=0;i<n;i++){
  const l=h*R.range(.56,1.28)*(coral?.79:1);
  const lean=coral?(i%2?1:-1)*R.range(1.07,1.81):R.range(-1.29,1.36);
  const phase=R.range(0,TAU),bend=R.range(-1.42,1.39);
  const width=R.range(.068,.138);
  const axis=t=>[l*t*sin(lean+t*bend*.58)+.065*t*sin(7*t+phase),l*t*cos(lean+t*bend*.58),.042+.35*t+.131*t*sin(t*6+phase)];
  g.mat=i%4===2?6:3;
  g.surf(5,19,(u,t)=>{
   const [px,py,pz]=axis(t),v=2*u-1;
   const w=width*(.058+sin(PI*t**1.12)**.71)*(1+.151*sin(42*t+phase))*v;
   const roll=1.93*sin(4*t+phase)+.32;
   const d=w*cos(roll),b=lean+bend*t;
   return [px+d*cos(b),py-d*sin(b),pz+w*sin(roll)+.027*abs(v)*sin(t*26+phase)];
  });
  if(i%2===0){
   g.mat=3;g.tube(path(16,axis),t=>.011-.009*t,4);
  }
 }
 g.pop();
}

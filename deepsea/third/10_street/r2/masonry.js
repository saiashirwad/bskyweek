import {TAU,V,Geo,rng,lerp,noise3,smooth,toObject} from 'core.js';
import bpy from 'bpy';
const {abs,min,max,PI,hypot,sin,cos,sqrt,pow,round}=Math;
const D=bpy.data,C=bpy.context;
export const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function loop(g,r,z,w,n=48,mat=1,oval=1){
 g.mat=mat;
 g.surf(n,6,(u,v)=>{
  const t=u*TAU,p=v*TAU,b=r+w*cos(p);return [b*cos(t),b*sin(t)*oval,z+w*sin(p)];
 },{wrapU:true,wrapV:true});
}
// Local +Z points out through a door. The tangent frame turns with the room.
export function onFace(k){
 return [Geo.trs([0,-1.5,0],[PI/2,0,0]),Geo.trs([1.5,0,0],[PI/2,0,PI/2]),
 Geo.trs([-1.5,0,0],[PI/2,0,-PI/2]),Geo.trs([0,0,1.5]),Geo.trs([0,0,-1.5],[PI,0,0]),Geo.trs([0,1.5,0],[PI/2,0,PI])][k];
}
// The aperture is a real hole through an annular wall. The five outer
// skins meet along the rounded arrises of one stone chamber.
function cladding(g,k,r,n,level){
 g.mat=0;
 const profile=level===2?3:level===1?6:13;
 g.surf(n,profile,(u,v)=>{
  const t=TAU*u,x=cos(t),y=sin(t),d=1.5/max(abs(x),abs(y)),s=lerp(r,d,v);
  const p=[x*s,y*s,1.5],b=.936;
  const box=p.map(q=>max(-b,min(b,q))),un=V.norm(V.sub(p,box));
  const q=V.add(box,V.mul(un,.326));
  const rough=(.012*noise3(x*s*3,y*s*3,k)+.019*cos(t*13+v*2))*sin(v*PI);
  return [q[0],q[1],q[2]-1.5+rough-.046*(1-v)];
 },{wrapU:true,flip:true});
}
function ribs(g,r,n,type,lod){
 const R=rng(1731+type*27);
 const count=type%2?11:15;
 const nu=lod===0?count*9:count*4;
 const spread=type%2?.479:.603;
 // Fans echo the fluting of the great shell gate, weathered at each lip.
 g.mat=0;
 g.surf(nu,lod?5:13,(u,v)=>{
  const a=(u-.5)*2.69,f=count*u,flute=sqrt(max(0,1-4*(f-round(f))**2));
  const len=(spread-.184*a*a)*(.84+.16*flute),rad=r+.14+len*v;
  const t=.04+.147*(1-v)+.073*flute+.009*cos(v*47+2*sin(a*4));
  return [sin(a)*rad,cos(a)*rad,t-.106*v**7];
 });
 if(lod)return;
 for(let j=0;j<=count;j++){
  const a=(j/count-.5)*2.69,rad=r+.14+(spread-.184*a*a)*.8;
  g.mat=4;g.sphere(sin(a)*rad,cos(a)*rad,.098,R.range(.012,.027),8,4);
 }
}
function portal(g,k,big,type,lod){
 const n=lod===0?72:lod===1?32:14;
 const r=big?.679:.441;
 cladding(g,k,r+.022,n,lod);
 if(k===5){g.mat=0;g.lathe([[.001,-.054],[r+.05,-.049]],n);return}
 const R=rng(98+37*type+k*211),flux=(big?1:.66)*R.range(.46,1.19);
 // Beaten metal and polished stone in the rim. A recessed passage opens
 // into a much larger lit room with a darker far wall and opposing aperture.
 const prof=lod===2?[[r+.19,-.06,0],[r+.11,.116,0],[r,.12,.07],[r,-.14,.35],[r*1.1,-.37,.03]]:
 [[r+.239,-.066,0],[r+.246,.028,0],[r+.213,.086,0],[r+.176,.079,.003],
 [r+.153,.15,.016],[r+.121,.152,.012],[r+.099,.131,0],[r+.082,.139,.003],
 [r+.07,.205,.007],[r+.03,.224,.034],[r-.013,.192,.106],[r-.025,.119,.114],
 [r-.013,.054,.061],[r+.009,.011,.192],[r+.018,-.059,.051],[r+.026,-.119,.167],
 [r+.031,-.17,.315],[r+.074,-.253,.19],[r+.15,-.35,.082],[r+.18,-.55,.032]];
 g.mat=7;g.surf(n,prof.length-1,(u,v,i,j)=>{
  const [rad,d,l]=prof[j],a=u*TAU;
  const mach=lod?0:.008*sin(8*a+type)+.007*cos(13*a+type)+.005*noise3(4*sin(a),4*cos(a),j*.1);
  return [(rad+mach)*cos(a),(rad+mach)*sin(a),d+mach*.76,0,0,l*flux*(1-.37*sin(a))];
 },{wrapU:true,flip:true});
 g.mat=8;
 g.surf(n,6,(u,v)=>{
  const t=TAU*u,d=r+.21,w=1-v;
  const wash=.18+.77*v;
  const a=t+type*.92;
  const s=(.118+wash*wash*1.51)*(.88+.57*sin(a)*w+.26*cos(a*7)*w*w+.22*v);
  return [w*d*cos(t),w*d*sin(t),-.53-.35*v,0,0,flux*s];
 },{wrapU:true});
 if(lod===2)return;
 if(big||!lod)ribs(g,r,n,type,lod);
 loop(g,r+.149,.159,.016,n,4);
 const shift=R.range(-.091,.091);
 g.push(Geo.trs([shift,.024,-.608]));
 const size=r*R.range(.45,.72);
 // A scalloped vault, partly screened by the carved jambs and furnishings.
 for(let j=0;j<5;j++){
  const a=TAU*j/5+type*.61;
  g.mat=7;
  g.surf(7,7,(u,t)=>{
   const w=TAU*u,b=a+.24*t;
   const len=r*(.998-.365*t),width=(.029+.023*cos(PI*t))*(1+.41*cos(t*TAU*3));
   return [len*cos(b)+width*sin(w),len*sin(b)+width*cos(w),.364-.49*t,0,0,.012+.043*t];
  },{wrapU:true});
 }
 if(!lod&&big){
  // Woven screen near the inner wall, deliberately off centre.
  for(let i=0;i<9;i++){
   const x=(i-4)*.047-.19;
   g.mat=2;g.tube(samples(10,t=>[x+.019*sin(t*4+i*.4),.56-.28*t-.189*sin(i*.26)*t,.229-.051*t]),.007,4);
   g.mat=4;g.sphere(x+.019*sin(4+i*.4),.28-.189*sin(i*.26),.178,.019,6,4);
  }
 }

 g.mat=8;
 g.surf(n/2,3,(u,v)=>[size*v*cos(TAU*u),size*v*sin(TAU*u),-.712,0,0,flux*(2.15-1.226*v+.27*cos(TAU*u))],{wrapU:true,flip:true});
 g.pop();
 if(lod===0){
  // Shadowed alcoves cut into the rear of the room.
  for(let i=0;i<3;i++){
   const a=.48+i*.34;
   g.mat=5;g.sphere(-r*cos(a)*.9,-r*sin(a)*.83,-.382,.061+.018*i,10,8,{sz:1.6});
  }
  for(let j=-1;j<=1;j+=2){
   g.mat=4;g.tube(samples(20,t=>[j*(r+.198+.031*sin(t*PI)),r*(t-.5)*.77,.053+.207*sin(PI*t)**.5]),.021,7);
   for(const s of [-1,1])g.sphere(j*(r+.194),s*.384*r,.097,.047,9,6);
  }
 }
}
export async function house(mats,type,lod){
 const g=new Geo();
 for(let k=0;k<6;k++){
  g.push(onFace(k));
  portal(g,k,k===0||k===type%4+1,type,lod);g.pop();
 }
 const ob=await toObject(g,'Hollow house '+lod+' '+type,{mats});
 return ob;
}
export function copy(ob,name,loc,rot,scale){
 const o=D.objects.new(name,ob.data);C.scene.collection.objects.link(o);
 o.location=loc;o.rotation_euler=rot;o.scale=typeof scale==='number'?[scale,scale,scale]:scale;return o;
}

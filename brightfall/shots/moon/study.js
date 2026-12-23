import {V,Geo,TAU,smooth,clamp,noise3,fbm,rng,lerp,toObject} from 'core.js';
const {sin,cos,abs,sqrt,min,max,atan2,hypot,PI}=Math;
export const rates=[.046,-.074,.093,-.121,.169], radii=[150,129,107,87,68], bore=6;
export function field(style,k,x,y,z){
  const s=1+k*.31, p=2.8*k;
  const n=noise3(x*2.5+p,y*2.5,z*2.5),m=noise3(x*4,y*4+p,z*4);
  let f;
  if(style===0){
    const a=(x+.18*n)*7*s+p,b=(y+.19*m)*7*s,c=(z+.15*n)*7*s;
    f=abs(sin(a)*cos(b)+sin(b)*cos(c)+sin(c)*cos(a))-.69+.24*m;
  }else if(style===1){
    // Competing expanding fronts transported by a dipolar shear
    const angle=z*1.13+.24*n+p, X=(x*cos(angle)-y*sin(angle)),Y=(x*sin(angle)+y*cos(angle));
    let d=3,d2=3;
    for(let i=0;i<9+k*5;i++){
      const h=(i+.5)*2/(9+k*5)-1,r=sqrt(1-h*h),q=i*2.39996+.75;
      const t=2-2*(r*(X*cos(q)+Y*sin(q))+z*h);
      if(t<d){d2=d;d=t}else d2=min(d2,t);
    }
    const phase=sqrt(d+.006)*26*s+1.3*n;
    f=max(cos(phase)+.55*m+.05,(.048-(d2-d))*8,1.8*n-.6);
  }else{
    const q=z*.89+x*.455, a=atan2(y,x*.89-z*.455);
    const ph=q*21*s+3*sin(2*a+q*3+p)*sqrt(max(0,1-q*q))+n*1.3;
    f=cos(ph)+.48*cos(5*a-q*4)+.6*m+.07;
    f=max(f,1.5*sin(a*3+q*4+p)+m-.99);
  }
  const collar=hypot(x,y)*radii[k];
  const pit=noise3(x*25+p,y*25,z*25);
  if(style===1)f=min(f,(.51-pit)*4.2);
  return max(f,(bore+6-collar)*.45,(.034-abs(y))*16*s);
}
export async function shell(style,k,N,mat,study=false){
 const R=radii[k],th=10-k*.88,g=new Geo(), L=2*N, coords=[],val=[],idx=[],crossings=new Map(),edges=[];
 const limit=Math.asin(bore/(R-th));
 for(let j=0;j<=N;j++){
   let b=limit+(PI-2*limit)*j/N;
   for(let i=0;i<L;i++){
     const a=TAU*i/L,x=sin(b)*cos(a),y=sin(b)*sin(a),z=-cos(b);
     coords.push([x,y,z]); val.push(field(style,k,x,y,z));
   }
 }
 function vert(i){
   if(idx[i]!==undefined)return idx[i];
   const [x,y,z]=coords[i], f=val[i], t=smooth(10,25,hypot(x,y)*R);
   let u=noise3(x*2.1,y*2.1,z*2.1), wear=fbm(x*16,y*16,z*16,3);
   let h=R+t*(u*8+wear*2.4+2.8*Math.exp(-abs(f)*3.5)-1.6);
   const a=g.vert(x*h,y*h,z*h,f,0,wear,k);
   h-=th;
   g.vert(x*h,y*h,z*h,f,1,wear,k);return idx[i]=a;
 }
 function cut(i,j){
   const key=min(i,j)*2000000+max(i,j);
   if(crossings.has(key))return crossings.get(key);
   const q=val[i]/(val[i]-val[j]),v=V.norm(V.add(V.mul(coords[i],1-q),V.mul(coords[j],q)));
   const h=coords.length; coords.push(v); val.push(0);const a=vert(h);crossings.set(key,a);return a;
 }
 function tri(a,b,c){
   const A=val[a]>0,B=val[b]>0,H=val[c]>0;
   if(A&&B&&H){let i=vert(a),j=vert(b),l=vert(c);g.face(i,j,l);g.face(l+1,j+1,i+1);return}
   if(!A&&!B&&!H)return;
   let poly=[],start,end;
   for(const [i,j] of [[a,b],[b,c],[c,a]]){
    if(val[i]>0)poly.push(vert(i));
    if((val[i]>0)!=(val[j]>0)){
      const q=cut(i,j);poly.push(q); if(val[i]>0)start=q;else end=q;
    }
   }
   edges.push([start,end]);g.face(...poly);g.face(...poly.reverse().map(i=>i+1));
 }
 for(let j=0;j<N;j++)for(let i=0;i<L;i++){
    const a=j*L+i,b=j*L+(i+1)%L;
    tri(a,b,b+L);tri(a,b+L,a+L);
    if(!j)edges.push([vert(a),vert(b)]);
    if(j===N-1)edges.push([vert(b+L),vert(a+L)]);
 }
 const strips=new Map(),dirs=new Map();
 const point=i=>g.p.slice(i*3,i*3+3);
 for(const [a,b] of edges){
    let d=V.norm(V.cross(V.sub(point(b),point(a)),point(a)));
    for(const i of [a,b])dirs.set(i,V.add(d,dirs.get(i)||[0,0,0]));
 }
 function strip(i){
   if(strips.has(i))return strips.get(i);
   const p=point(i),dir=V.norm(dirs.get(i)),v=[i],d=V.sub(point(i+1),p);
   let prof=study?[[.08,.7],[.82,.7]]:[[.045,.55],[.15,.65],[.18,.08],[.22,.08],[.24,.76],[.31,.76],[.34,.35],[.46,.38],[.52,1.2],[.57,1.2],[.6,.28],[.79,.38],[.81,.91],[.88,.91],[.92,.34]];
   const r=hypot(p[0],p[1]);
   if(r<9)prof=[];
   for(const [t,h] of prof){
     const q=V.add(V.add(p,V.mul(d,t)),V.mul(dir,h));
     v.push(g.vert(...q,0,t,g.dat[4*i+2],k));
   }
   v.push(i+1);strips.set(i,v);return v;
 }
 for(const [a,b] of edges){
   const u=strip(a),v=strip(b);
   for(let j=1;j<u.length;j++)g.face(u[j-1],u[j],v[j],v[j-1]);
 }
 return await toObject(g,'Tide '+style+'.'+k,{mats:[mat],sharp:48});
}

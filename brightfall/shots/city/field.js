import {rng, smooth, clamp, Geo} from 'core.js';
const {sin,cos,hypot,PI,atan2,abs}=Math;
// In each transverse lamina, add radial and circulating solutions of the
// planar potential problem. Cores are softened inside the exclusion zones.
const models=[
 {poles:[[-183,62,162,0],[138,-48,-202,0]],bias:[.12,.1],seeds:[[-24,-367,6,335]]},
 {poles:[[-78,18,-10,275],[246,-68,7,-69]],bias:[1,.23],seeds:[[-78,-410,-78,-106],[-78,142,-78,406],[246,-36,246,266]]},
 {poles:[[-45,57,0,105],[-45,-88,0,109]],bias:[.15,-.24],seeds:[[-45,-400,-45,-90],[-45,-84,-45,52],[-45,61,-45,385]]}
];
function flux(m,x,z){
 let [a,b]=m.bias;
 for(let [u,v,q,i] of m.poles){
  const dx=x-u,dz=z-v,r=1/(dx*dx+dz*dz+16);
  a+=(q*dx-i*dz)*r; b+=(q*dz+i*dx)*r;
 }
 let k=1/hypot(a,b);return [a*k,b*k];
}
function advance(m,x,z,d){
 const n=Math.ceil(abs(d)/2),dt=d/n;
 for(let i=0;i<n;i++){
  const [a,b]=flux(m,x,z),[u,v]=flux(m,x+a*dt*.5,z+b*dt*.5);x+=u*dt;z+=v*dt;
 }
 return [x,z];
}
export function pose(x,y,z,theta,length,width,i,t,tilt=0){
 if(cos(theta)<0)theta+=PI;
 const edge=atan2(z*cos(theta)-x*sin(theta),y);
 return {p:[x,y,z],s:[length,width,width],i,r:[edge-t*(PI*.5+tilt),-theta,0],t};
}
export function layout(id,options={}){
 const R=rng(110+id),m=id===1?{poles:[[-89,32,-17,154],[185,-50,9,-53]],bias:[1,.23],seeds:[[-89,-305,-89,25],[-89,34,-89,330],[185,-43,185,180]]}:models[id],items=[];
 const layers=options.layers||12;
 for(let l=0;l<layers;l++){
  const y=295+l*31,sc=y/512, dx=sin(l*.62)*25, dz=sin(l*.41)*20;
  for(let [a,b,c,d] of m.seeds){
   let h=b+R()*6;
   while(h<d){
    const axis=h; h+=R.range(4,8);
    if(sin(axis*.056)+.47*cos(axis*.11)<-.64&&R()>.1)continue;
    for(let sign of [-1,1]){
     let [x,z]=advance(m,a+(c-a)*(axis-b)/(d-b),axis,sign*R()*16);
     for(let step=0;step<88;step++){
      if(abs(x)>658||abs(z)>515||m.poles.some(([u,v])=>hypot(x-u,z-v)<32))break;
      const size=R.range(12,32),w=R.range(.12,.25)*size;
      const [u,v]=advance(m,x,z,sign*size*.5),[fx,fz]=flux(m,u,v);
      if(abs(u+dx)<424&&abs(v+dz)<252&&R()>.12){
       items.push(pose((u+dx)*sc,y,(v+dz)*sc,atan2(fz,fx),size*sc,w*sc,0,1,R.range(-.47,.32)));
      }
      ;[x,z]=advance(m,u,v,sign*(size*.5+R.range(2,7)));
      if(step>2&&abs(x-a)<size*.6&&abs(z-axis)<size*.6)break;
     }
    }
   }
  }
 }
 return items;
}
export function foil(){
 const g=new Geo();
 g.surf(8,6,(u,v)=>[v-.5,.5*cos(2*PI*u)*(.15+.85*sin(PI*v)**.42),sin(2*PI*u)/120*sin(PI*v)],{wrapU:true});
 return g;
}

// Reserve the entire swept volume. Layers are farther apart than their
// thickest swept diameter. Per layer, cover each axis by overlapping balls.
function spacing(){
 const map=new Map();
 return (x,z,theta,L,W)=>{
  const n=Math.ceil(L/(W*.58)),r=hypot(W*.53,L/(2*n)),points=[];
  for(let j=0;j<=n;j++){
   const t=(j/n-.5)*L,u=x+t*cos(theta),v=z+t*sin(theta);
   let i=Math.floor(u/12),k=Math.floor(v/12);
   for(let a=i-1;a<=i+1;a++)for(let b=k-1;b<=k+1;b++){
    let bucket=map.get(a*10000+b);
    if(bucket)for(let [px,pz,s] of bucket)if((u-px)**2+(v-pz)**2<(r+s)**2)return false;
   }
   points.push([u,v,r,i*10000+k]);
  }
  for(let p of points){if(!map.has(p[3]))map.set(p[3],[]);map.get(p[3]).push(p)}
  return true;
 };
}
export function city(moment){
 const R=rng(2461), m=models[1], first=moment==='before',close=moment==='close';
 const items=[];
 for(let l=0;l<35;l++){
  let extra=l>=23, y=extra?(l<27?217+(l-23)*18:461+(l-27)*22):l<3?107+33*l:l<10?305+19*(l-3):660+26*(l-10),sc=y/512,dx=sin(l*.56)*10+(y-430)*.025,dz=cos(l*.49)*8;
  const fits=spacing();
  for(let [a,b,c,d] of (extra?[[-262,-198,-262,249],[147,-252,147,200]]:m.seeds)){
   for(let h=b+R()*10;h<d;h+=R.range(1.3,3.1)){
    if((sin(h*.065)+.35*cos(h*.131)<-.59&&R()>.08)||R()<.14)continue;
    for(let sign of [-1,1]){
     let [x,z]=advance(m,a,h,sign*R()*12);
     for(let step=0;step<118;step++){
      if(abs(x)>612||abs(z)>455||m.poles.some(([u,v])=>hypot(x-u,z-v)<34))break;
      const length=clamp((l<3?R.range(24,62):l<10?R.range(15,37):R.range(10,23))*(R()<.07?1.4:1),10,79);
      const size=length/sc,width=length*R.range(.068,.095);
      let [u,v]=advance(m,x,z,sign*size*.5),[fx,fz]=flux(m,u,v);
      let X=u+dx,Z=v+dz,A=atan2(fz,fx);
      if((!extra||X<225)&&abs(X)<425&&abs(Z)<258&&hypot(X+78,Z-18)>131+length*.23/sc&&R()>(l<3?.61:.1)&&fits(X*sc,Z*sc,A,length,width)){
       const delay=X+.00065*(Z-20)**2+sin(Z*.026)*21+(y-390)*.084+R.gauss()*6;
       const stuck=R()<.037, t=first||close||stuck?0:smooth(106,-12,delay);
       let tilt=R.range(-.25,.35)+.09*sin(h*.4);
       let item=pose(X*sc,y,Z*sc,A,length,width,R.int(0,9),t,tilt);
       item.r[0]+=R.gauss()*(l<3?.003:.006);
       items.push(item);
      }
      ;[x,z]=advance(m,u,v,sign*(size*.5+R.range(.92,3.6)));
      if(step>2&&abs(x-a)<size*.55&&abs(z-h)<size*.55)break;
     }
    }
   }
  }
 }
 return items;
}

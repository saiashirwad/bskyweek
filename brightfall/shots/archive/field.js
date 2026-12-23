import {rng,TAU, smooth,clamp,V} from 'core.js';
const {sin,cos,sqrt,abs,pow,exp,max,min,hypot}=Math;
export function field(mode){
 const random=rng(731), all=[];
 function add(p,r,f=0){
   r=clamp(r,.15,6);
   const a=random.range(.94,1.065),b=random.range(.94,1.065);
   all.push({p,s:[r*a,r*b,r/(a*b)],r:[random.range(-.12,.12),random.range(-.1,.1),random()*6],rad:r,f,t:random()});
 }
 // smallest row is a broken harmonic centred on the resting place
 for(let sign of [-1,1]){
    let x=0,r=.3;
    for(let j=1;j<37;j++){
      let R=min(5,.29+.016*j*j*(1+.65*sin(.6*j)));
      x+=1.34*(r+R);
      add([sign*x,.08*x**1.38,1.5+.027*x*x/(1+x*.03)],R,1);r=R;
    }
 }
 // sample by local wavelength
 function stream(n,fn,w){
    let last,rad;
    for(let k=0;k<=n;k++){
     let [x,y,z,r]=fn(k/n);const p=[x,y,z]; r=clamp(r,.15,6);
     if(!last||V.len(V.sub(last,p))>w*(rad+r)){add(p,r);last=p;rad=r;}
    }
 }
 if(mode===0){
   for(let j=0;j<110;j++){
     let y=5+2*j+.036*j*j;
     for(let s of [-1,1])stream(700,u=>{
       let x=2+y*.105+u*(17+y*.72),v=sin(x/(8+.075*y)+y*.084);
       let z=1.2+(.4+.32*v)*x;
       return [s*x,y,z,min(.15+y*.008,1.7)*(.85+.5*v)];
     },1.43);
   }
 }
 if(mode===1){
   for(let j=0;j<55;j++)for(let s of [-1,1]){
     let y=6+3.8*j+.15*j*j,d=y+11,w=d*.0065;
     for(let k=0;k<7;k++)stream(360,u=>{
       let a=1-u,b=.47*u**3+.31*a**4+.021*k;
       return [s*(d*(.14+b+.105*sin(j*.31+u*4+s*.56))),y+d*.15*(u-.5),.66+u*d*.54,w*(.57+1.25*(k===0)+.41*sin(u*12+j*.41))];
     },1.32);
   }
 }
 if(mode===2){
   for(let j=0;j<52;j++){
     let y=7+3.6*j+.17*j*j,d=y+11;
     for(let k=0;k<7;k++)stream(770,u=>{
       let a=TAU*u,t=.32*j+.53, b=.24+.028*k;
       let x=b*sin(a),z=.66*b*cos(a);
       let c=.42*sin(t);
       return [d*(x*cos(c)-z*sin(c)+.155*sin(t)), y+d*.14*sin(a),.36+d*(.217+z*cos(c)+x*sin(c)),d*.007*(1.05+.46*cos(3*a+t))];
     },1.34);
   }
 }
 return all;
}
// The third study opened into two asymmetric helices. Distances are in tens of metres.
export function curl(){
 const all=[],rand=rng(7223);
 for(let side of [-1,1])for(let j=0;j<94;j++){
    let phi=side===1?.39:2.79,y=j*3.48+j*j*.058;
    let last,rad;
    for(let i=0;i<=1200;i++){
      let u=i/1200;
      let b=1+(side===1?.49:.36)*j,theta=phi+u*(side===1?.88:-.52)+.009*j*side;
      let r=(side===1?.58:.76)+u*8.8+u**3*16,rho=r*b;
      let x=(side===1?1.67:1.20)*rho*cos(theta) +.027*y*sin(j*.065+u*4.6);
      let z=3.25+rho*(sin(theta)*.72+.2*smooth(8,19,r))+.064*y;
      let p=[x,y+u*u*(side===1?41:-13)*b,z];
      let R=clamp(.21*b**.39*(1+.33*sin(11*u+.21*j)+.1*cos(j*.42))*r**.17,.15,6);
      if(z<R*1.2||last&&V.len(V.sub(p,last))<2.85*(R+rad))continue;
      const a=rand.range(.92,1.08);
      all.push({p,s:[R*a,R,R/a],r:[rand.range(-.2,.2),rand.range(-.1,.1),rand()*6],rad:R,t:rand()});
      last=p;rad=R;
    }
 }
 return all;
}
export function stratified(){
 const rand=rng(912),src=curl(),keep=[],near=[];
 for(let o of src){
   let d=V.len(o.p);
   if(d>120){keep.push(o);continue}
   let t=1-smooth(84,120,d);
   let spread=t*min(4,2.75*o.rad);
   let p=o.p.map(x=>x+spread*rand.range(-1,1)),r=clamp(o.rad*(1+t*rand.range(-.63,1.11)),.15,5.5);
   if(d<4){
     p=o.p[0]<0?[-.727,.021,3.334]:[.789,.152,3.115];r=p[0]<0?.284:.34;
   }else if(d>37&&d<100&&rand()<.034)r=rand.range(2.25,6);
   near.push({...o,p,rad:r,s:o.s.map(x=>x*r/o.rad)});
 }
 near.sort((a,b)=>b.rad-a.rad);
 let good=[];
 for(let o of near){
   if(o.p[2]<1.4*o.rad)continue;
   if(good.some(q=>V.len(V.sub(q.p,o.p))<1.32*(q.rad+o.rad)))continue;
   if(o.p[1]>1&&o.p[1]<120&&abs((o.p[0]-1.95)/(o.p[1]+11)+.177)<.088+o.rad/(o.p[1]+11)&&o.p[2]<(o.p[1]+11)*.25+3.22&&o.p[2]+o.rad>2.65)continue;
   good.push(o)
 }
 return separate([...good,...keep])
}
// Sweep along x and scale down paired nodes where the two far folds converge.
function separate(points){
 const sorted=points.slice().sort((a,b)=>a.p[0]-b.p[0]);
 for(let i=0;i<sorted.length;i++){
   const a=sorted[i];
   for(let j=i+1;j<sorted.length&&sorted[j].p[0]<a.p[0]+14;j++){
     const b=sorted[j],scale=V.len(V.sub(a.p,b.p))/(1.16*(a.rad+b.rad));
     if(scale>=1)continue;
     for(let q of [a,b]){q.rad*=scale;q.s=V.mul(q.s,scale)}
   }
 }
 return points;
}

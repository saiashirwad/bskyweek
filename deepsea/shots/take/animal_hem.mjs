import {point} from './animal_bell.js';
import {take,project,rotate,add} from './take.js';
const {sin,cos,PI,abs,max,min,sqrt}=Math,TAU=PI*2,smooth=(a,b,x)=>{let t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},gauss=(x,w)=>Math.exp(-(x*x)/(w*w)),lerp=(a,b,t)=>a+(b-a)*t;
// Numeric check of the projected overlap between the lower lip and the aperture.
let peak=0;
for(let frame=490;frame<712;frame++){
 const t=(frame-1)/24,pose=take(t),k=t-22,loc=[-185-27*k,-55-32*k,136+1.5*cos(k)+11.5*smooth(24.8,28.3,t)],rot=-.28-.045*k;
 const P=(u,v)=>{
  let p=point(u,v);
  let a=TAU*(p[0]+140)/280+.43*p[2]/58-(t-21)*TAU/7.48,b=p[2]/58;
  p[0]-=6.2*sin(a)*b;p[1]+=-13.3*sin(a)+5.14*b*cos(a);p[2]+=(4+15*smooth(-1,1,b))*cos(a);
  p[0]*=(122+11.7*k)/140;
  return project(pose,add(loc,rotate(p,rot)));
 };
 const [x,y]=project(pose,[0,410,78]),r=y-project(pose,[0,410,122])[1];
 const points=Array.from({length:801},(_,i)=>P(i/800,.94));
 let area=0,sum=0;
 for(let i=-99;i<=99;i++){
  const q=x+i/100*r*9/16,h=r*sqrt(1-i*i*.0001);
  let b=-1;
  for(let j=1;j<points.length;j++){
   const [a,c]=points[j-1],[d,e]=points[j];
   if((q-a)*(q-d)<=0)b=max(b,lerp(c,e,(q-a)/(d-a)));
  }
  area+=max(0,min(2*h,b-y+h));sum+=2*h;
 }
 peak=max(peak,area/sum);
 if([535,583,640].includes(frame))console.log(frame,Math.round(100*area/sum)+'%');
}
console.log('Maximum estimated coverage',Math.round(100*peak)+'%');
if(peak>.5)throw Error('The hem crosses too much of the opening');

import {take,project,rotate,add} from './take.js';
const {sin,cos,PI,hypot,max,min}=Math;
function point(t,u,v,X){
 const p=take(t),[a,b,c]=p.rotation,H=(.5-v)*20.25/p.lens,W=(u-.5)*36/p.lens;
 const w=W*cos(b)+H*sin(b),h=H*cos(b)-W*sin(b),ray=rotate([w,sin(a)+h*cos(a),h*sin(a)-cos(a)],c);
 return add(p.eye,ray.map(x=>x*(X-p.eye[0])/ray[0]));
}
for(let t=34;t<=44.5;t+=.5){
 let q=min(1,max(0,(t-34.5)/6)),s=q*q*(3-2*q),r=max(0,t-40.5);
 const x=-1280+1110*s+65*r;
 const y=.99-.79*q+.076*r;
 const a=point(t,.827-.108*q+.07*r,y,x);
 console.log(t,a.map(Math.round),Math.round(hypot(...a.map((x,i)=>x-[-340,-700,-550][i]))),Math.round(hypot(...a.map((x,i)=>x-take(t).eye[i]))))
}

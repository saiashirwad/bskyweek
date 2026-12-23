import {take,project,rotate,add} from './take.js';
const {sin,cos,PI,hypot,max,min}=Math;
function point(t,u,v,X){
 const p=take(t),[a,b,c]=p.rotation,H=(.5-v)*20.25/p.lens,W=(u-.5)*36/p.lens;
 const w=W*cos(b)+H*sin(b),h=H*cos(b)-W*sin(b),ray=rotate([w,sin(a)+h*cos(a),h*sin(a)-cos(a)],c);
 return add(p.eye,ray.map(x=>x*(X-p.eye[0])/ray[0]));
}
let xs=[-1090,-1110,-1100,-1060,-1000,-917,-805,-679,-550,-430,-325,-236,-172,-137,-117,-96,-76,-53,-29,2,36,75,126,188];
for(let i=0;i<xs.length;i++){
 const t=34+i/2,q=min(1,max(0,(t-34.5)/6)),s=q*q*(3-2*q),r=max(0,t-40.5);
 const x=xs[i];
 const y=1.034-.1365*(t-34.5)+.137*Math.max(0,t-40.5)+.021*r;
 const a=point(t,.777-.057*q+.072*r,y,x);
 console.log([t,...a.map(Math.round),+(.28+.32*s-.08*r).toFixed(3)].join(','),Math.round(hypot(...a.map((x,i)=>x-[-340,-700,-550][i]))),Math.round(hypot(...a.map((x,i)=>x-take(t).eye[i]))))
}

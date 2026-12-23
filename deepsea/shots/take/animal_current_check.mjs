import {drifters} from './animal_current.js';
import {take,project} from './take.js';
for(let [i,q] of drifters.entries()){
 let dist=1e6,when=0,views=[];
 for(let f=440;f<=1040;f++){
  let t=(f-1)/24,p=take(t),x=q.position(t),d=Math.hypot(...p.eye.map((v,i)=>x[i]-v));if(d<dist){dist=d;when=t}
  let [a,b,c]=project(p,x);
  if([491,577,673,829].includes(f)&&a>=-.1&&a<=1.1&&b>=-.1&&b<=1.2&&c>0)views.push([f,Math.round(a*100),Math.round(b*100),Math.round(200*q.r*p.lens/(36*c))].join('/'));
 }
 console.log(i,q.origin.map(Math.round),Math.round(dist),when.toFixed(1),views.join(' '));
}

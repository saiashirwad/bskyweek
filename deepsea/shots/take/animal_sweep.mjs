import {stroke} from './animal_arc.js';
import {take,project} from './take.js';
const {max,min,hypot,PI,sin,sqrt}=Math;
let dist=1e5,near,prev,peak=0,tpeak;
for(let f=817;f<=1117;f++){
 const t=(f-1)/24,g=stroke(t),cam=take(t),pts=[];
 for(let i=0;i<=32;i++){
  const v=i/32,w=sqrt(max(0,1-v**4))*(8.6+4.61*Math.exp(-((v-.34)**2)/.0625)-3.8*v*v)*20;
  for(const a of [-1,0,1]){
   const p=g(v,a*w);
   const d=hypot(...p.map((x,i)=>x-cam.eye[i]));
   if(d<dist){dist=d;near=[t,p.map(Math.round)]}
   if(a===0)pts.push(project(cam,p).slice(0,2).map(x=>x*100));
  }
 }
 let [u,y]=pts.at(-1),speed=prev?24*hypot(u-prev[0],(y-prev[1])*9/16):0;
 if(speed>peak&&u<100&&y<100){peak=speed;tpeak=t}
 prev=[u,y];
 if((f-1)%12===0)console.log(t,pts.filter((_,i)=>i%8===0).map(p=>p.map(Math.round).join(',')).join(' '),speed.toFixed(1));
}
console.log({dist,near,peak,tpeak});

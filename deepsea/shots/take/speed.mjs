import {take,project,diff,GATE,RIM,SEAL} from './take.js';
let max=0,minX=1,maxX=0,dRate=0,fall=0;
for(let i=216;i<=1644;i++){
 const t=i/24,p=take(t),b=take(t+1/24),speed=Math.hypot(...diff(b.eye,p.eye))*24,turn=Math.hypot(...diff(b.rotation,p.rotation))*24*180/Math.PI;
 const [x,y]=project(p,GATE);
 if(t<40){max=Math.max(max,turn);minX=Math.min(x,minX);maxX=Math.max(maxX,x);dRate=Math.max(dRate,24*Math.log(b.gateD/p.gateD))}
 else fall=Math.max(fall,24*Math.log(p.sealD/b.sealD));
 if((t*2)%1===0&&(t>29&&t<=42||t%2===0))console.log(t,...[speed,turn,x,y,p.eye[2],p.sealD,...project(p,p.sub).slice(0,2)].map(v=>+v.toFixed(3)));
}
console.log({max,minX,maxX,dRate,fall})

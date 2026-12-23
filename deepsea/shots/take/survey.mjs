// Run with node survey.mjs. Bounds enclose even the missing bays and statues.
// Distances are lower bounds to the modelled proxies, in kingdom units.
import {take,project,GATE,RIM,SEAL,world,local,rotate,diff,mix,add} from './take.js';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const {hypot,PI,abs,max,min,sin,cos}=Math;
const round=x=>+x.toFixed(3);
const results={},culled={};
function check(name,value,t){
 if(!results[name]||value<results[name][0])results[name]=[value,t].map(round);
 if(value<=0)(culled[name]??=[]).push(round(t));
}
function cylinder(p,x,y,r,z0,z1){
 return hypot(max(0,hypot(p[0]-x,p[1]-y)-r),max(0,z0-p[2],p[2]-z1));
}
const box=(p,b)=>hypot(...p.map((v,i)=>max(0,abs(v)-b[i])));
const radius=z=>152-90*min(1,max(0,-z/400))**.82;
const pier=k=>(k+.35)*2*PI/9;
const bridges=[];
for(const [a,b,z,inset,rise,width,deep,mod,removed] of [
 [1,3,-92,9,13,9,26,6.5,()=>false],[3,8,-226,6,20,10,34,7,t=>t>.55&&t<.72],[0,3,-318,5,12,7,22,5.5,t=>t>.3&&t<.42]]){
 const end=k=>rotate([radius(z)-inset,0,z],pier(k)),start=end(a),finish=end(b),d=diff(finish,start);
 const L=hypot(...d),n=Math.round(L/mod),theta=Math.atan2(d[1],d[0]);
 for(let j=0;j<n;j++){
   const u=(j+.5)/n;if(removed(u))continue;
   const center=start.map((v,i)=>v+u*d[i]),h=abs(2*u-1);
   const top=z+rise*(1-h*h),bottom=top-7-deep*h**2.4*1.4;
   const hi=top+(j%4===1?10:4);
   center[2]=(bottom+hi)/2;
   bridges.push({center,theta,b:[L/n/2+.9,width*.75,(hi-bottom)/2]});
 }
}
const bridgeDistance=p=>min(...bridges.map(({center,theta,b})=>box(rotate(diff(p,center),-theta),b)));
const hero=world([-69.90979,-6.94733,-60.37909]);
// Outer keeps from animal_town, inflated for lean and broken battlements.
const keeps=[[-160,910,95],[156,890,139],[207,807,69],[242,576,109],[259,490,71],[174,360,168],[214,317,98],[114,-64,82],[165,-72,52],[206,-211,48],[-187,833,72],[-224,784,59],[-229,498,67],[-230,-166,45],[-128,-238,52],[22,1034,77],[78,1000,51],[75,-369,47],[-61,-405,35]];
const towers=[[-72,60,2,1],[-98,118,0,1.15],[-66,172,1,.9],[-128,210,3,1.35],[-88,262,2,1.7],[-160,150,1,1.5],[74,44,1,.8],[104,96,2,1.35],[70,140,0,.95],[126,178,3,1.3],[90,236,0,1.5],[168,128,0,1.6],[150,262,2,2],[-190,280,0,2],[205,230,1,1.9],[-120,40,1,1],[140,40,2,1.1]];
// Rounded placements exported from the approved Blender scene; expand
// radii by one to include coordinate quantisation. Several piers are empty.
const manifest=JSON.parse(readFileSync(new URL('../well/surfaces_a.json',import.meta.url))).result.wardens;
const wellStatues=manifest.map(([name,x,y,z],i)=>[x,y,i===19?22:i<19?16:11,z-19,z+(i===19?63:i<19?47:32)]);
wellStatues.push([-76.37,1.70,33,-410,-101]);
const lamps=[];
let seed=77;
function random(){
 seed=(seed+0x6D2B79F5)|0;
 let t=Math.imul(seed^(seed>>>15),1|seed);
 t=(t+Math.imul(t^(t>>>7),61|t))^t;
 return ((t^(t>>>14))>>>0)/4294967296;
}
for(let i=0;i<9;i++)for(const s of [-1,1]){
 if(i>6)random();
 const scale=4.1*(.97+.07*random()),z=1.72*4.1-2.3+random();
 const a=Math.atan2(-.5-.02*i,-s);
 if(['0,-1','1,1','3,-1','4,1','5,1','6,-1','7,-1','7,1'].includes([i,s].join(',')))
  lamps.push([s*33+cos(a)*1.86*scale,-2+i*45+sin(a)*1.86*scale,z+5.62*scale]);
}
function bounds(p,t,which){
 for(let i=0;i<9;i++)for(const s of [-1,1])check(which+' avenue Warden',cylinder(p,33*s,-2+i*45,16,-4,54),t);
 for(const [x,y,type,s] of towers)check(which+' tower',cylinder(p,x*1.22,y*1.22,([13,19,9,26][type]+12)*s,-20,55+120*s),t);
 if(t>16&&t<51){
   for(const [x,y,h] of keeps)check(which+' outer keep',cylinder(p,x,y,26+.32*h,-120,(y< -155?-10:66)+1.3*h),t);
   if(t>43)check(which+' rim breastwork',hypot(max(0,abs(hypot(p[0],p[1]-640)-227)-12),max(0,p[2]-82)),t);
 }
 // Outer fan sweeps forward. The annular aperture behind the moulding is left clear.
 const [x,y,z]=diff(p,GATE),r=hypot(x,z);
 check(which+' gate shell',hypot(max(0,42-r,r-245),max(0,-77-y,y-37)),t);
 if(t<43)return;
 const q=local(p);
 check(which+' shaft wall',hypot(max(0,radius(q[2])-6-hypot(q[0],q[1])),max(0,q[2])),t);
 for(let k=0;k<9;k++){
   const [u,v]=rotate(q,-pier(k));
   check(which+' pier',hypot(max(0,radius(q[2])-18-u),max(0,abs(v)-12),max(0,q[2]-13)),t);
 }
 for(const w of wellStatues)check(which+' well Warden',cylinder(q,...w),t);
 check(which+' bridge',bridgeDistance(q),t);
}
function rim(p){
 // Radius of the furthest corner where the frustum cuts the lip at z=13.
 const {eye,lens,rotation:[a,,b]}=p;
 if(eye[2]<=13)return 0;
 let r=0;
 for(const i of [-1,1])for(const j of [-1,1]){
   const v=j*10.125/lens, ray=rotate([18*i/lens,sin(a)+cos(a)*v,-cos(a)+sin(a)*v],b);
   if(ray[2]>=0)return Infinity;
   const hit=add(diff(eye,RIM),ray.map(x=>x*(13-eye[2])/ray[2]));
   r=max(r,hypot(...hit.slice(0,2)));
 }
 return r;
}
const speed=t=>hypot(...diff(take(t+.001).eye,take(t-.001).eye))/.002;
const growth=(t,k)=>{
 const ratio=u=>{const p=take(u);return p.lens/p[k]};
 return (ratio(t+.001)/ratio(t-.001)-1)/.002;
}
const positions=(p,q)=>project(p,q).map(round);
const visible=([x,y,d])=>x>0&&y>0&&x<1&&y<1&&d>0;
const report=[];
let clearAt,peak=0,shrink=0,grow=0;
for(let i=0;i<=68.5*48;i++){
 const t=i/48,p=take(t);
 assert([...p.eye,...p.rotation,...p.sub,...p.subRotation,p.lens,p.density].every(Number.isFinite));
 if(t<=68.5){
   bounds(p.eye,t,'eye');bounds(p.sub,t,'sub');
   if(t>=44&&t<65){
     const [x,y,d]=project(p,p.sub);
     check('sub screen margin',min(x,y,1-x,1-y),t);
     check('sub depth',d,t);
     check('sub above seal',p.sub[2]+408,t);
     const a=local(p.eye),b=local(p.sub);
     if(t>46&&t<56)for(let k=0;k<=24;k++)
       check('sub sight line to bridges',bridgeDistance(a.map((v,j)=>mix(v,b[j],k/24))),t);
   }
   if(t>=9&&t<=40)assert(visible(project(p,GATE)));
   if(!clearAt&&t>43&&rim(p)<132)clearAt=t;
   if(t>10.3&&t<40)shrink=min(shrink,growth(t,'gateD'));
   if(t>40&&t<=68.5)grow=max(grow,growth(t,'sealD'));
 }
 peak=max(peak,speed(t));
 if(i%2===0){
 const entry={t:round(t),eye:p.eye.map(round),lens:round(p.lens),speed:round(speed(t)),gateDistance:round(p.gateD),sealDistance:round(p.sealD),change:round(growth(t,t<40?'gateD':t<=68.5?'sealD':'focus')),
   gate:positions(p,GATE),lamps:lamps.map(q=>positions(p,q)),shaft:positions(p,RIM),hero:positions(p,hero),seal:positions(p,SEAL),sub:positions(p,p.sub),density:p.density};
 report.push(entry);
 if([0,9,15,17,19,23,26,30,33,34,35,38,40,41,44,48,50,51,52,53,54,55,56.5,59,60,61,62,63,65,66,67,68.5].includes(t))
 console.log(t,Math.round(t<40?p.gateD:t<=68.5?p.sealD:p.focus),entry.speed,entry.change,entry.lamps.filter(visible).length,...['gate','shaft','hero','seal','sub'].map(k=>visible(entry[k])?entry[k].slice(0,2).join(','):'-'));
 }
}
console.log({peak,clearAt,shrink,grow,results});
for(const [k,v] of Object.entries(culled))console.log(k,v[0],v.at(-1));
writeFileSync(new URL('./survey.json',import.meta.url),JSON.stringify({clearAt,peak,shrink,grow,results,report}));
// Test every camera interval on the actual delivery timeline.
let fastest=0,highest=0,descent=0,xMin=1,xMax=0;
for(const [name,[d]] of Object.entries(results))assert(d>0,name+' touches its proxy');
assert(clearAt<50);
for(let i=216;i<1644;i++){
 const t=i/24,p=take(t),q=take(t+1/24);
 const turn=hypot(...diff(q.rotation,p.rotation))*24*180/PI;
 if(t<40){
  const x=project(p,GATE)[0];xMin=min(xMin,x);xMax=max(xMax,x);
  fastest=max(fastest,turn);highest=max(highest,24*Math.log(q.gateD/p.gateD));
  if(t>10.34)assert(q.eye[2]>=p.eye[2],'climb at '+t);
 }else{
  descent=max(descent,24*Math.log(p.sealD/q.sealD));
  if(t>=49.8){
   assert(hypot(...diff(project(p,SEAL).slice(0,2),[.5,.5]))<1e-7);
   assert(turn<3);
  }
 }
}
assert(fastest<5&&highest<.09&&xMin>=.42&&xMax<=.50001&&descent<=.26);
assert(abs(take(49.8).eye[2])<1e-5);
assert(abs(take(56.5).sealD-90)<1e-5&&abs(take(68.5).sealD-25)<1e-5);
assert(abs(local(take(56.5).sub)[2]+401)<1e-5);
console.log({fastest,highest,descent,xMin,xMax});

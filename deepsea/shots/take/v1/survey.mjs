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
 if(t>12.5&&t<34){
   for(const [x,y,h] of keeps)check(which+' outer keep',cylinder(p,x,y,26+.32*h,-120,(y< -155?-10:66)+1.3*h),t);
   if(t>28)check(which+' rim breastwork',hypot(max(0,abs(hypot(p[0],p[1]-640)-227)-12),max(0,p[2]-82)),t);
 }
 // Outer fan sweeps forward. The annular aperture behind the moulding is left clear.
 const [x,y,z]=diff(p,GATE),r=hypot(x,z);
 check(which+' gate shell',hypot(max(0,42-r,r-245),max(0,-77-y,y-37)),t);
 if(t<27)return;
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
for(let i=0;i<=53*48;i++){
 const t=i/48,p=take(t);
 assert([...p.eye,...p.rotation,...p.sub,...p.subRotation,p.lens,p.density].every(Number.isFinite));
 if(t<40.5){
   bounds(p.eye,t,'eye');bounds(p.sub,t,'sub');
   if(t>=29&&t<40.02){
     const [x,y,d]=project(p,p.sub);
     check('sub screen margin',min(x,y,1-x,1-y),t);
     check('sub depth',d,t);
     check('sub above seal',p.sub[2]+408,t);
     const a=local(p.eye),b=local(p.sub);
     if(t>31&&t<38)for(let k=0;k<=24;k++)
       check('sub sight line to bridges',bridgeDistance(a.map((v,j)=>mix(v,b[j],k/24))),t);
   }
   if(t>=9&&t<=24.5)assert(visible(project(p,GATE)));
   if(!clearAt&&t>30&&rim(p)<132)clearAt=t;
   if(t>10.6&&t<19.5)shrink=min(shrink,growth(t,'gateD'));
   if(t>24.5&&t<=40.5)grow=max(grow,growth(t,'sealD'));
 }
 peak=max(peak,speed(t));
 if(i%2===0){
 const entry={t:round(t),eye:p.eye.map(round),lens:round(p.lens),speed:round(speed(t)),gateDistance:round(p.gateD),sealDistance:round(p.sealD),change:round(growth(t,t<24.5?'gateD':t<=40.5?'sealD':'focus')),
   gate:positions(p,GATE),lamps:lamps.map(q=>positions(p,q)),shaft:positions(p,RIM),hero:positions(p,hero),seal:positions(p,SEAL),sub:positions(p,p.sub),density:p.density};
 report.push(entry);
 if([0,9,10.6,12.5,13.5,15,17,19.5,22,24.5,27,29,30.5,31.5,32.5,33,33.5,34,35,36,38,40,40.5,41.5,43.5,48,53].includes(t))
 console.log(t,Math.round(t<24.5?p.gateD:t<=40.5?p.sealD:p.focus),entry.speed,entry.change,entry.lamps.filter(visible).length,...['gate','shaft','hero','seal','sub'].map(k=>visible(entry[k])?entry[k].slice(0,2).join(','):'-'));
 }
}
console.log({peak,clearAt,shrink,grow,results});
for(const [k,v] of Object.entries(culled))console.log(k,v[0],v.at(-1));
writeFileSync(new URL('./survey.json',import.meta.url),JSON.stringify({clearAt,peak,shrink,grow,results,report}));
// Regression checks at both camera space changes, original avenue keys
// and the exact local frame where the approved ending takes over.
import {faceWorld} from './take.js';
const norm=v=>hypot(...v);
for(const [name,[d]] of Object.entries(results))assert(d>0,name+' touches its proxy');
assert(clearAt<33&&shrink>-.334&&grow<.341);
for(let i=0;i<=216;i+=2){
 const u=i/287,e=.75*u+.25*u*u*(3-2*u)-.62;
 const p=take(i/24);
 assert(norm(diff(p.eye,[-9+3.4*e,-76+26*e,5.4+1.4*e]))<1e-8);
 assert(norm(diff(project(p,[3,200,58+3*(u-.62)]).slice(0,2),[.5,.5]))<1e-8);
}
for(const t of [9,10.6,19.5,24.5,30.5,33,40.5,43.5]){
 const h=1e-5,at=take(t),a=take(t-h),b=take(t+h);
 for(const k of ['eye','rotation']){
  const jump=norm(diff(diff(b[k],at[k]),diff(at[k],a[k])))/h;
  assert(jump<.025,'Velocity jump at '+t+' in '+k+' = '+jump);
 }
}
for(let f=109;f<=336;f+=1){
 const t=39+(f-1)/24,p=take(t),u=(f-1)/335,k=u*u*(1.35-.35*u);
 const v=min(1,u/.73),a=v*v*(3-2*v);
 const from=[-5+25*k,-38+126*(.52*u+.48*k),3.8+34.2*k];
 const aim=[3+21.8*a,131-4*a,36+9.8*a];
 assert(norm(diff(p.eye,faceWorld(from)))<1e-8);
 assert(norm(diff(project(p,faceWorld(aim)).slice(0,2),[.5,.5]))<1e-8);
 assert(p.lens===26.5);
}
for(let i=1;i<=1272;i++){
 const a=take((i-1)/24),b=take(i/24);
 assert(norm(diff(a.rotation,b.rotation))<.011);
 if(i<970)assert(norm(diff(a.subRotation,b.subRotation))<.085);
}
console.log('Opening keys, joins, clearance and face alignment passed.');
// Broadside framing and full angular velocity, including yaw during the fall.
const wide=take(19.5),raised=take(24.5);
for(const [p,d,a,h] of [[wide,2200,58,2],[raised,2500,72,30]]){
 const [x,y,z]=diff(p.eye,GATE);
 assert(abs(p.gateD-d)<1e-6);
 assert(abs(Math.atan2(-x,-y)*180/PI-a)<1e-6);
 assert(abs(Math.asin(z/d)*180/PI-h)<1e-6);
 assert(p.lens===32);
}
assert(norm(diff(project(wide,GATE).slice(0,2),[.5,.30]))<1e-6);
const spine=[[0,-2660,-300],[0,3340,-300]];
let closest=Infinity,fastest=0;
for(let i=0;i<=24.5*144;i++){
 const t=16+i/144,p=take(t);
 const turn=norm(diff(take(t+.0001).rotation,p.rotation))*1e4*180/PI;
 assert(turn<9,'Angular speed at '+t);
 for(const end of spine){
   const [x,y,d]=project(p,end);
   if(d<=0)continue;
   const outside=max(-x,x-1,-y,y-1);
   assert(outside>0,'Spine end visible at '+t);
   closest=min(closest,outside);
 }
}
console.log('Far-end x at 19.5s',round(project(wide,spine[1])[0]),'minimum margin',round(closest));
for(let i=0;i<1440;i++){
 const t=30.5+i/144,p=take(t);
 const turn=norm(diff(take(t+1/144).rotation,p.rotation))*144*180/PI;
 fastest=max(fastest,turn);
 assert(turn<7&&visible(project(p,SEAL)));
}
console.log('Peak turn on descent',round(fastest),'degrees/s');
// A single speed peak without a plateau or a last-second brake.
let maxOrbit=0,peakAt=0,prev=-1;
for(let i=0;i<=890;i++){
 const t=10.6+i*.01,a=take(t),b=take(t+.0001);
 const turn=norm(diff(b.rotation,a.rotation))*1e4*180/PI;
 const contraction=-growth(t,'gateD');
 if(contraction>prev)peakAt=t;
 if(t>14.71)assert(contraction<prev);
 assert(contraction<=.33&&turn<9);
 maxOrbit=max(maxOrbit,turn);prev=contraction;
}
assert(peakAt>=14&&peakAt<=15);
console.log('Pullback peak at',peakAt,'s, orbit maximum',round(maxOrbit),'degrees/s');

import {Geo,TAU,rng,lerp} from 'core.js';
const {sin,cos,abs,hypot,PI,exp}=Math;
const chain=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n));
// In local doorway space, z=0 is the front wall. The hanging flame
// sits between a rack of household tools and a ribbed plaster niche.
export const flames=[[.45,.105,-1.13],[-.22,.39,-1.287],[.391,.33,-1.31],[.632,-.24,-.873]];
export function room(g,type){
 const [x,y,z]=flames[type],R=rng(943+type);
 const wall=(u,v,d,m=1)=>{
  const l=hypot(x-u,y-v,z-d),f=(.009+.71/(.143+l*l*l))*m;
  return [u,v,d,0,0,f];
 };
 g.mat=8;
 g.surf(72,24,(u,v)=>{
  const a=u*TAU,r=.808+.28*sin(v*PI)**.57+.069*v;
  const lip=.022*cos(a*18)*sin(v*PI);
  return wall((r+lip)*cos(a),(r+lip)*sin(a),-.483-1.42*v,(.163+.397*v)*(.92+.23*cos(a*18)));
 },{wrapU:true});
 g.surf(72,15,(u,v)=>{
  const a=u*TAU,r=.921*v;
  const fl=.022*cos(a*19+v*.77)*v;
  return wall(r*cos(a),r*sin(a),-2.01+.147*v**3+fl,.85+.29*fl*28+.12*cos(28*v));
 },{wrapU:true,flip:true});
 // Receding courses and narrow joints in a fluted alcove behind the lamp.
 for(let i=0;i<=14;i++){
  const a=TAU*i/15+.015;
  g.mat=14;g.tube(chain(12,t=>{
   const r=.275+.648*t,b=a+.16*t;
   return [r*cos(b),r*sin(b),-1.976+.147*r**3];
  }),.008,4);
 }
 for(const r of [.296,.82]){
  g.mat=14;g.tube(chain(46,t=>[r*cos(TAU*t),r*sin(TAU*t),-1.974+.147*r**3]),.015,6);
 }
 // Narrow reveal in the depth of the room and ribs along the plaster.
 for(let i=0;i<10;i++){
  const a=i*TAU/10;
  g.mat=4;g.tube(chain(16,t=>{
   const r=.798+.28*sin(PI*t)**.57+.069*t;
   return [r*cos(a),r*sin(a),-.483-1.42*t];
  }),.018,6);
 }
 g.push(Geo.trs([x,y,z],[-PI/2,0,0],.78));
 g.mat=9;g.lathe([[.012,-.164],[.058,-.13],[.113,-.057],[.105,.046],[.049,.135],[.008,.152]],22,{mod:a=>1+.048*cos(a*8)});
 // Lamp suspended on its face-local vertical, turned with the whole room.
 g.pop();
 g.push(Geo.trs([x,y,z],[-PI/2,0,0],.78));
 g.mat=4;
 for(const s of [-1,1]){
  g.sphere(0,0,s*.129,.057,12,6,{sz:.68});
  g.tube([[0,0,s*.132],[0,0,s*(s<0?.228:1.68)]],.011,6);
 }
 for(let i=0;i<6;i++){
  const a=i*TAU/6;
  g.tube(chain(8,t=>{const r=.056+.066*sin(t*PI);return [cos(a)*r,sin(a)*r,.262*(t-.5)]}),.006,4);
 }
 g.mat=10;g.sphere(0,0,0,.72,16,12);g.pop();
 // Clay vessels inside the handrail of a curved shelf.
 const h=[-.336,-.219,-.19,-.458][type];
 const d=[-.87,-.74,-.66,-.539][type];
 g.mat=2;
 const shelf=t=>[1.55*t-.758,h-.059*sin(PI*t),d+.123*sin(t*PI)];
 g.tube(chain(24,shelf),.035,8);
 for(const t of [.083,.92])g.tube([shelf(t),[shelf(t)[0],.83,d]],.011,5);
 for(let i=0;i<4;i++){
  const v=shelf(.296+i*.157+R.range(-.023,.023));
  g.push(Geo.trs(v,[-PI/2,0,0],R.range(.064,.122)));
  g.mat=i%2?2:4;
  g.lathe(i%2?[[.06,0],[.52,.18],[.93,.87],[.78,1.34],[.43,1.51],[.38,2.11],[.54,2.22],[.34,2.31],[.36,1.96]]:[[.03,0],[.46,.16],[1,.93],[.8,.93],[.05,.15]],16);g.pop();
 }
 if(type===0||type===1){
  // A loom in partial silhouette. Loose threads continue below the bar.
  g.push(Geo.trs([type===0?-.182:.32,-.025,-.476],[.05,.39,.094]));
  for(const s of [-1,1]){
   g.mat=4;g.tube([[s*.179,-.46,0],[s*.179,.59,0]],.022,6);
   g.tube([[-.21,s*.294,0],[.21,s*.294,0]],.024,6);
  }
  for(let j=-5;j<=5;j++){
   const x=j*.029;g.mat=2;
   g.tube([[x,.32,.01],[x,-.299,.025],[x+.039,-.38-R()*.12,.043]],.005,4);
  }
  for(let j=0;j<12;j++){
   g.mat=j%4===0?4:6;
   g.tube(chain(20,t=>[.346*(t-.5),.262-.014*j-.05*t+.02*sin(PI*t),.017+.009*cos(t*TAU*6+PI*j)]),.0085,4);
  }
  g.pop();
 }else{
  g.mat=2;
  for(const s of [-1,1])for(let j=0;j<6;j++){
   g.tube(chain(8,t=>[(type===2?-.344:.127)+.067*j+s*.159*t,.73-.828*t-.142*sin(PI*j/5),-1.033+.148*sin(PI*t)]),.006,4);
  }
 }
}

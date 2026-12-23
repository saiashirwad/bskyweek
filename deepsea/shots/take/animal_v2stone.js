import {Geo,TAU,rng,lerp,fbm,smooth,gauss} from 'core.js';
import {bay} from 'ruins.js';
const {PI,cos,sin,abs,min,max,hypot,sqrt}=Math;
// Eight corner blocks share vertices, so hundreds of small openings cost less than the old solid houses.
function slab(g,x,y,z,w,l,h,t=1,fall=0){
 const a=g.n;
 for(const i of [0,1])for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const s=(i?t:1)*.5;
  g.vert(x+w*u*s,y+l*v*s,z+h*(i-.5)+i*u*fall,x+w*u*s,z+h*(i-.5),0,.25);
 }
 for(let i=0;i<4;i++){const k=(i+1)%4;g.face(a+i,a+k,a+k+4,a+i+4);}
 g.face(a+4,a+5,a+6,a+7);g.face(a+3,a+2,a+1,a);
}
const Q=rng(3107);
export function tenement(u,a,b,v,j){
 const y=b*.459,c=Q.range(-.19,.19)*a,slot=j===2?3.1:2.4;
 const h=max(2,v*Q.range(.86,1.1));
 const ends=[-.495*a,c-slot*.5,c+slot*.5,a*.495];
 const fracture=Q.range(-.11,.11)*v;
 for(const k of [0,2]){
  const l=ends[k+1]-ends[k],r=.5*(ends[k+1]+ends[k]);
  const height=h*(Q()<.17?Q.range(.32,.8):1);
  slab(u,r,y,height/2-3,l,2.44,height+6,.94,fracture);
 }
 if(h>5.9){
  const level=j===2?0:max(.2,h*.26-1.3);
  const roof=h-level-4.4;
  if(level>0)slab(u,c,y,level*.5-2,slot+.3,2.6,level+4);
  if(roof>0&&Q()<.88)slab(u,c,y,h-roof*.5,slot+.46,2.46,roof);
  if(Q()<.55)slab(u,c,y,level+4.42,slot+2,3,.65,.97,Q.gauss()*.17);
  if(h>13&&Q()<.56){
   const n=Q.int(2,4),u0=-.37*a;
   for(let i=0;i<n;i++){
    const x=u0+i*4.3;
    if(x+.7>c-slot/2&&x-.7<c+slot/2)continue;
    const old=u.mat;u.mat=2;
    slab(u,x,y+1.17,h*.64,1.47,.43,2.86,.91);u.mat=old;
   }
  }
 }
 const top=h*Q.range(.77,1.29);
 slab(u,a*.427,y,top*.5-3,3.7,4.2,top+6,.74,.54*Q.gauss());
 if(Q()<.22)slab(u,a*.418,y,top,3.56,4.29,.97);
 if(Q()<.39)slab(u,-.34*a,y,h*.23-2,2.49,6.2,h*.47+3,.55);
}
function rubble(g,x,y,z,w,h){
 g.push(Geo.trs([x,y,z],[Q.gauss()*.4,.37*Q.gauss(),Q()*PI]));
 slab(g,0,0,0,w*Q.range(.96,1.86),w*Q.range(.72,1.4),h,Q.range(.33,.89),Q.gauss()*h*.17);g.pop();
}
export function litter(g,w,l){
 const n=Q.int(2,6);
 for(let j=0;j<n;j++){
  g.mat=Q()<.23?1:0;const s=Q.range(.59,2.47);
  rubble(g,Q.range(-w,w)*.34,Q.range(-l,l)*.33,.5*s-.46,s,s*1.16);
 }
}
export function district(g,land){
 // Low stepped alleys cut between parcels, running towards the water.
 for(let i=0;i<65;i++){
  if(!(i%5===0||i%13===6))continue;
  const a=TAU*(i+.52)/65;if(sin(a)<-.77)continue;
  for(let j=0;j<26;j++){
   const d=168+j*4.9,t=a+.00139*j,x=d*cos(t),y=640+d*sin(t);
   if(y<476)continue;
   const z=max(-1.1,land(x,y))*smooth(168,199,d)+min(0,land(x,y))*.6*smooth(219,285,d);
   const w=7+.018*d;
   g.push(Geo.trs([x,y,z],[Q.gauss()*.023,.013*Q.gauss(),t-PI*.5]));
   if(Q()<.91){
    g.mat=0;slab(g,0,0,-5,w,4.75,11,.97,Q.gauss()*.43);
    if(j%3===2)slab(g,0,0,.84,w+.4,1.4,1.1);
   }
   for(const side of [-1,1]){
    const q=Q.range(.7,3.4);
    if(Q()<.74)slab(g,side*w*.52,0,-2.4+q*.5,1.8,5.2,q+7,.79);
    if(j%6>3)rubble(g,side*w*.46,2,1.6,q,.9*q);
   }
   g.pop();
  }
 }
 // Remains of a covered gallery on the circular processional road.
 for(let i=0;i<116;i++){
  const a=TAU*(i+.5)/116,x=215*cos(a),y=640+215*sin(a),z=land(x,y);
  if(y<491||i%13<4||i%17===5)continue;
  g.push(Geo.trs([x,y,z-1],[Q.gauss()*.08,Q.gauss()*.067,a-PI/2]));
  g.mat=0;bay(g,11.74,13.4,3.2,{seg:3,col:false,back:false});
  slab(g,0,-1,12.7,11.9,5,1,.95);g.pop();
 }
 // Rubble fans at the ends of the streets and where the broken foundation overhangs the hide.
 for(let k=0;k<159;k++){
  const a=Q.range(.1,4.28),r=Q.range(184,329);
  if(sin(a)<-.61)continue;
  const n=Q.int(7,25),burst=Q.range(1.24,4.3);
  for(let j=0;j<n;j++){
   const t=a+Q.gauss()*.045,d=r+Q.gauss()*11.3;if(d<172)continue;
   const x=d*cos(t),y=640+d*sin(t),w=Q.range(.31,1.27)*burst;
   g.mat=Q()<.16?1:0;
   rubble(g,x,y,max(d<207?0:-390,land(x,y))-.12*w,w,w*1.35);
  }
 }
}
export function fallenVault(g,crest,back,rent){
 // Scour cuts a continuous slate roof at two breaks in its load-bearing walls.
 const roof=(x,t)=>crest(x)+19.7-17*t+4.9*sin(PI*t)+4*fbm(x*.067,t*4,43,4)-18*rent(x)*t;
 const yAt=(x,t)=>410+(back(max(0,abs(x)-2))-410-20*rent(x))*t;
 g.mat=0;
 g.surf(154,26,(a,b)=>{
  const x=(a-.5)*390,y=yAt(x,b);
  return [x,y,roof(x,b)+2*fbm(x*.24,y*.22,6,3),x,y];
 });
 g.surf(154,6,(a,b)=>{
  const x=(a-.5)*390,y=yAt(x,1);
  return [x,y+.67*sin(PI*b),roof(x,1)-b*32,x,y];
 });
 for(let j=0;j<50;j++){
  const x=(j-24.5)*7.66,y=yAt(x,1),z=roof(x,1)-4;
  if(rent(x)>.72)continue;
  g.push(Geo.trs([x,y,z],[Q.gauss()*.072,Q.gauss()*.073,0]));
  const a=Q.range(6,16);
  slab(g,0,0,-2,7.98,6.2,11,.96,Q.gauss());
  if(j%8!==1&&j%9!==5){
   g.push(Geo.trs([0,0,2]));bay(g,7.8,11.5,4.6,{seg:3,back:false,col:false});g.pop();
  }
  if(j%4===1)slab(g,0,2,-12,4.73,8,a+27,.81);
  else slab(g,0,2,-13,2.44,4,34,.76);
  g.pop();
 }
 // Western pier. An exterior stair once connected the two levels of the roof.
 for(let j=0;j<17;j++){
  const x=-189+j*3.2,y=485-1.26*j,h=27+2.1*j;
  g.push(Geo.trs([x,y,0],[0,.025,-.36]));
  slab(g,0,0,h*.5-8,3.35,18,h+16,.97);
  slab(g,0,0,h,3.3,18.52,1.36,.84);
  if(j%5!==3)slab(g,0,8.6,h,3.44,3.3,9,.91,1.03*Q.gauss());
  g.pop();
 }
 for(let i=0;i<5;i++){
  const y=435+i*12,x=-161+Q.gauss();
  g.push(Geo.trs([x,y,0],[.09,-.12,PI/2]));
  slab(g,0,0,17,13,30,58,.91);
  if(i!==3){
   g.push(Geo.trs([0,13,45]));bay(g,12,17,5.5,{seg:5,col:false,back:false});g.pop();
  }
  slab(g,-5,13,18,4.6,12,65,.71,2*Q.gauss());
  g.pop();
 }
 // Fallen parapet and blocks lying in clusters, not continuous bright stripes.
 for(let n=0;n<53;n++){
  const a=Q.range(-180,180),t=Q.range(.18,.95);
  for(let j=0;j<13;j++){
   const x=a+Q.gauss()*7.1,b=min(.97,max(.02,t+.09*Q.gauss())),z=roof(x,b);
   const w=Q.range(1.3,4.4);rubble(g,x,yAt(x,b),z+.33*w,w,w*1.27);
  }
 }
}

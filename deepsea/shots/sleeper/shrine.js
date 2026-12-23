import {TAU,V,clamp,lerp,smooth,rng,fbm,Geo,toObject,material,scatter,library,pad} from 'core.js';
import {bay,tower,column,stair,rock,arcadeMat} from 'ruins.js';
import {light} from 'sea.js';
export async function shrine({bed,block,anchor,cold,limestone}){
 const R=rng(312),g=new Geo(),shrines=new Geo();
 // The causeway was built in five flights. The sea took the centre of the lowest two.
 for(let j=0;j<5;j++){
  let y=83.2+8.1*(j+1),z=2.4+3.62*j;
  g.push(Geo.trs([-.7,y,z]));stair(g,5.5-j*.34,3.62,8.1,44);
  for(const sign of [-1,1])for(let k=0;k<9;k++){
   const h=(k+1)*.402+.33;
   g.box(sign*(3.9-j*.23-.07*k),.9*k-7.7,h/2-2,.59,.9,h+4);
   if(k%4===0){g.box(sign*(3.9-j*.23-.07*k),.9*k-7.7,h,.85,.85,.24);g.sphere(sign*(3.9-j*.23-.07*k),.9*k-7.7,h+.28,.27,10,6)}
  }
  g.pop();
 }
 function walk(x,y,n,w,h,angle,broken=false){
  let z=bed(x,y)-.24;
  for(let j=0;j<n;j++){
   const u=(j-(n-1)*.5)*w,px=x+u*Math.cos(angle),py=y+u*Math.sin(angle),dz=bed(px,py)-z;
   if(R()<.1||broken&&j>n*.64)continue;
   g.push(Geo.trs([px,py,z],[0,.022*Math.sin(j*.6),Math.PI+angle]));
   if(R()<.13)column(g,R,h,w*.1,1);
   else{bay(g,w,h,.48*w,{seg:7,back:false});g.box(0,-.26*w,-1.75,w,.64*w,3.55);g.box(0,-.2*w,h,w,.77*w,.1);if(j%4===0)g.lathe([[.22*w,h],[.2*w,h+.15],[.18*w,h+.42],[.05*w,h+.63],[0,h+.84]],9)}
   g.pop()
  }
 }
 for(let a of [[-19,94,13,2.1,3,-.21],[18,97,14,1.8,2.9,.26,true],[-32,109,17,1.8,2.56,-.31],[15,113,11,1.76,2.67,.1],[-11,118,9,1.5,2.39,-.12],[40,102,13,2.6,3.6,.31],[35,78,15,2.25,3.1,.36,true],[-46,84,15,2.45,3.2,-.1],[-21,52,13,2.5,4.1,-.43,true],[22,50,10,2.07,3.4,.12],[-16,12,8,2,3.6,-.3,true],[10,7,6,1.85,2.9,.41,true]])walk(...a);
 for(let [x,y,r,n] of [[-32,93,3.1,3],[-42,98,2.1,2],[-48,108,3.1,3],[-14,107,1.75,2],[-19,101,2.06,3],[-23,104,1.8,3],[10,102,2.45,2],[19,100,1.8,2],[28,92,2.4,3],[39,89,3.1,4],[49,93,2.1,2],[59,99,3.16,3],[-52,81,2.84,3],[-56,84,2.47,1],[-29,55,3.5,2],[27,60,2.87,2],[-19,20,2.4,2],[14,28,2,1]]){
   shrines.push(Geo.trs([x,y,bed(x,y)-1.5],[.03*R.gauss(),.09*R.gauss(),R()*TAU]));
   shrines.lathe([[r*1.3,-3],[r*1.3,.4],[r,.8]],20);
   tower(shrines,R,{r,tiers:n,tierH:r*.92,bays:12,ruin:.42,crown:R()<.56?'dome':'fallen'});shrines.pop()
 }
 for(let s of [-1,1])for(let i=0;i<17;i++){
   if(R()<.18) continue;
   let y=48+4*i,x=-.7+s*(11-i*.31);
   g.push(Geo.trs([x,y,bed(x,y)-.15],[.09*R.gauss(),.12*R.gauss(),0]));column(g,R,4.5,.33,R()<.62);g.pop()
 }
 await toObject(g,'Processional stair | sea cloisters',{mats:[block],smooth:false});
 await toObject(shrines,'Chapels of the missing',{mats:[arcadeMat('Funerary niches',{...limestone,scale:1.6,lit:0})],sharp:42});
 const lib=library('Tablets'),marks=[];
 for(let j=0;j<4;j++){
  let m=new Geo();
  m.box(0,0,.07,.5,.36,.14);m.box(0,0,.49,.31,.16,.77,{taper:.84});
  m.box(0,0,.82,.37,.23,.08);m.sphere(0,0,.842,.144,10,6,{sz:1.1});
  m.push(Geo.trs([0,.085,.62],[Math.PI/2,0,0]));m.lathe([[.11,0],[.11,-.045],[.086,-.052],[.08,0]],12);m.pop();
  for(let k=0;k<=j;k++)m.box(0,.08,.43-k*.061,.15,.023,.023);
  await toObject(m,'Supplicant '+j,{mats:[block],coll:lib,smooth:false});
 }
 for(let j=0;j<39;j++){
  let x0=R.pick([-1,1])*R.range(5,35),y0=R.range(24,116);
  if(j<5){x0=R.pick([-1,1])*R.range(4,9)-3;y0=R.range(-3,21)}
  for(let i=0;i<44;i++){
    let x=x0+(i%11)*.83-4+.12*R.gauss(),y=y0+Math.floor(i/11)*1.05+.17*R.gauss();if(Math.abs(x)<4&&y>80||R()<.21)continue;
    marks.push({p:[x,y,bed(x,y)-.06],s:R.range(.31,.98),i:R.int(0,3),r:[R.gauss()*.14,R.gauss()*.19,Math.atan2(x-anchor[0],anchor[1]-y)],t:R()});
  }
 }
 scatter('Votive field | '+marks.length,marks,lib);
 const rubble=library('Revetment'),bits=[];
 for(let i=0;i<7;i++){let k=new Geo();rock(k,R,1,10);await toObject(k,'Talus '+i,{mats:[block],coll:rubble,sharp:21})}
 for(let i=0;i<1680;i++){
  let y=R.range(-15,120),x=R.gauss()*(13+y*.22);
  if(fbm(x*.16,y*.16,1,3)<-.035) continue;
  let r=.06+R()**6*(.3+1.9*smooth(3,31,Math.abs(x)));
  bits.push({p:[x,y,bed(x,y)-r*.16],r:[R.gauss()*.14,R.gauss()*.19,TAU*R()],s:[r*1.55,r,r*R.range(.4,.94)],i:R.int(0,6),t:R()});
 }
 scatter('Avalanche',bits,rubble);
 light('SPOT','Cold current',[-63,120,60],{to:[-8,79,4],energy:173000,color:cold,angle:64,blend:1,vol:0,size:4});
}

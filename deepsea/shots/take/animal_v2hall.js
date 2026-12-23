import {fallenVault} from './animal_v2stone.js';
// The sanctuary behind the fan has a deep continuous vault and two rents in the outer envelope.
import {Geo,rng,TAU,smooth,fbm,lerp,gauss} from 'core.js';
import {bay} from 'ruins.js';
const {sin,cos,max,min,abs,sqrt,PI,hypot}=Math;
export function sanctuary(g,skin){
 const R=rng(1293);
 const rent=(x)=>max(gauss(x-98,15),gauss(x+132,23));
 const back=x=>min(504,640-sqrt(max(0,172**2-x**2)))-2;
 const crest=x=>182-125*(abs(x)/198)**1.64+7*sin(.046*x)+6*fbm(.082*x,2,11,3)-68*rent(x);
 // Upper vault, each voussoir has a recessed undersurface.
 for(let j=0;j<43;j++){
  const x=(j-21)*9.1,d=abs(x),end=back(max(0,d-4.55)),top=crest(x),hole=sqrt(max(0,49**2-max(0,d-4.55)**2));
  const loss=rent(x);
  g.mat=0;
  const h=d<54?78+hole:-30;
  if(top<=h)continue;
  const front=411,depth=end-front-27*loss;
  g.box(x,front+depth/2,(top+h)*.5,9.2,depth,top-h,{taper:.996});
  if(d<54&&hole<48)g.box(x,front+depth/2,(-30+78-hole)/2,9.2,depth,108-hole);
 }
 fallenVault(g,crest,back,rent);
 // Continuous archivolt. No alternating bright courses.
 for(let i=0;i<48;i++){
  const a=TAU*i/48,r=55,x=r*sin(a),h=78+r*cos(a),end=back(max(0,abs(x)-7));
  g.push(Geo.trs([x,0,h],[0,a,0]));g.mat=0;
  g.box(0,(411+end)/2,0,8.2,end-411,14);
  g.box(0,end,0,8.3,5,17);
  g.pop();
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const x=s*(65+j*39),y=back(abs(x)-14)-12,z=crest(x)*R.range(.77,.94);
   g.push(Geo.trs([x,y,-18],[.183,-s*.057,0]));
   g.box(0,0,z*.5,24,43,z+32,{taper:.56});
   g.box(0,10,z*.27,33,41,z*.57+32,{taper:.62});
   g.pop();
  }
  // Two buried extensions and a curtain of collapsed arches.
  const X=s*184;
  for(let j=0;j<8;j++){
   const t=(j+.5)/8,y=391+t*112,h=46-29*t+R.gauss()*4;
   g.push(Geo.trs([X,y,-8],[.05,-s*.24,s<0?PI*.5:-PI*.5]));
   g.box(0,-4,h*.5-15,15,24,h+28,{taper:.87});
   if(j!==3&&j!==4){
    g.push(Geo.trs([0,10,h-1]));bay(g,14,18,9,{seg:4,back:false,col:false});g.pop();
   }
   g.pop();
  }
  skin.mat=4;
  skin.surf(76,42,(a,b)=>{
   const y=321+221*b,x=s*(141+124*a+8*sin(11*b)+7*cos(17*b));
   const m=fbm(x*.038,y*.029,61,4),u=a+.049*m+.05*sin(18*b);
   const z=-16+32*gauss(u-.40,.18)+18*gauss(u-.61,.078)+7.2*m+9*sin(12*b);
   return [x,y,z-42*(smooth(.76,1,b)+smooth(.25,0,b)+smooth(.71,1,a)),17-y/20,-x/20,.21,.4];
  },{flip:s<0});
 }
}
export const landmarks=[
 [-227,755,2.65,72,49,43,'hall'],[82,867,1.19,61,61,46,'dome'],
 [229,695,.3,84,51,55,'hall'],[-24,922,1.61,68,52,31,'dome'],
 [-143,77,-1.48,72,45,42,'hall'],[131,-16,-1.27,56,56,37,'dome'],
 [-130,301,-1.52,85,43,48,'hall']
];
export function monuments(g,land){
 const R=rng(596);
 for(const [x,y,t,w,l,h,kind] of landmarks){
  const z=y>500?max(-23,land(x,y)):13;
  g.mat=0;
  g.push(Geo.trs([x,y,z],[.04,.057,t]));
  g.box(0,0,-28,w+4,l+4,59,{taper:.94});
  g.box(0,0,1,w+3,l+3,4);
  g.mat=2;g.box(0,0,3,w-5,l-5,1);g.mat=0;
  if(kind==='hall'){
   for(let side=0;side<4;side++){
    const a=side%2?l:w,b=side%2?w:l,n=Math.round(a/11),gap=a/n;
    g.push(Geo.trs([0,0,0],[0,0,side*PI/2]));
    for(let i=0;i<n;i++){
     const v=(i+.5)/n,q=h*(.87+.12*sin(6*v+side)-.62*gauss(v-.31*side,.25));
     g.push(Geo.trs([a*(v-.5),b*.47,0],[.024*R.gauss(),.042*R.gauss(),0]));
     g.box(-.44*gap,0,q*.5,gap*.49,8,q,{taper:.76});
     if(q>.55*h&&R()>.14){
      g.push(Geo.trs([0,1,h*.55]));bay(g,gap,h*.42,5,{seg:4,col:false,back:false});g.pop();
     }
     g.box(0,0,q*.19,gap*1.02,4,q*.41);
     if(i%2===1)g.box(gap*.32,2,q*.43,6,13,q*.86,{taper:.48});
     g.pop();
    }g.pop();
   }
   for(let i=-2;i<=2;i++)for(const s of [-1,1]){
    const H=h*R.range(.19,.69);g.box(i*11,s*l*.24,H/2,3.4,4,H,{taper:.79});
   }
  }else{
   const r=.456*w;
   for(let i=0;i<22;i++){
    const a=TAU*i/22,k=R.range(.34,.51)*h;
    g.push(Geo.trs([r*cos(a),r*sin(a),0],[0,0,a-PI/2]));
    g.box(0,0,k/2,r*.3,5,k,{taper:.97});
    g.box(0,0,h*.29,3,10,h*.62,{taper:.72});
    g.pop();
    if(i===8||i===9||i===14)continue;
    const n=i<7?R.int(5,9):i<12?R.int(1,4):i<18?R.int(1,3):R.int(4,8);
    for(let j=0;j<n;j++){
     const b=(j+.5)*PI/18,rad=r*cos(b),Z=h*.4+r*sin(b);
     g.push(Geo.trs([rad*cos(a),rad*sin(a),Z],[b,0,a-PI/2]));
     g.box(0,0,0,rad*.3,i%3===1?5.3:3.4,r*.19,{taper:.96});g.pop();
    }
   }
  }
  g.pop();
 }
 // A broken, double-tiered causeway, crossing two streets.
 for(let j=0;j<13;j++){
  const a=2.91+j*.079,x=238*cos(a),y=640+238*sin(a),z=land(x,y);
  g.push(Geo.trs([x,y,0],[j>8?.16:0,0,a-PI/2]));
  g.box(-8,0,z*.5-8,5,13,41-z,{taper:.75});
  for(let k=0;k<(j===6||j===7||j===10?0:j<4||j>8?1:2);k++){
   g.push(Geo.trs([0,4,9+k*20]));bay(g,19,20,8,{seg:5,col:false,back:false});g.pop();
  }
  g.pop();
 }
}

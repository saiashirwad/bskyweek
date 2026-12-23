import bpy from 'bpy';
import {Geo,material,toObject,TAU,rng,clamp,fbm,gauss,lerp,smooth} from 'core.js';
import {edge,roof} from './whaleback.js';
import {displace} from './longwave.js';
const {hypot,max,min,cos,sin,abs,PI,sqrt,floor}=Math,D=bpy.data,C=bpy.context;
export async function housing(){
 // No surviving roof lines. Worn masonry rises from the silt in shared party walls and isolated splinters.
 const R=rng(7124),g=new Geo(),rubble=new Geo(),rig=D.objects.get('Carrier');
 const base=(x,y)=>roof(x,y)+.11+.52*fbm(x*.42,y*.58,2.4,4)+.21*gauss(y-6,1.45)-.48*smooth(.78,1,hypot(x/35,y/10));
 const wall=material('Drowned ashlar',N=>{
  const p=N.coord(),n=N.noise(p,.86,3,.56).fac,f=N.noise(p,5.2,4,.64).fac;
  const top=N.map(N.sep(N.geom('Normal'))[2],.28,.88);
  const c=N.mixc(N.map(N.plus(n,N.times(f,.29)),.37,.94),[.024,.041,.049],[.121,.149,.143]);
  const dark=N.mixc(top,c,[.022,.032,.034]);
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:dark,Roughness:.88,Normal:N.bump(f,.31,.094)}).outputs[0]));
 });
 const inner=material('Interior | buried rooms',N=>N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:[.004,.007,.008,1],Roughness:1}).outputs[0])));
 D.objects.get('Drowned arcade').data.materials[0]=wall;
 D.objects.get('Tradesmen').hide_render=true;
 const bounds=[[-30,1,.85],[-25,-2.2,1.15],[-21,2.5,1.36],[-17,4,.86],[-11,1,1.3],[-7,1.8,1.7],[-4,1.1,1.5],[-2,-2.5,1.1],[3,2,1.02],[5,-3,.88],[19,-2,.96],[21.6,1.1,1.25],[23,4,.93],[26,2,.92],[29.5,-1,.87]];
 const broken=[[-15,4,3.45],[6,-2,3.2],[25,4,2.3],[-26,-2,2.24],[1,7,2.5],[11,5,2.01]];
 let count=0;
 const block=(x,y,z,w,h,d,r=0)=>{
  rubble.push(Geo.trs([x,y,z],[R.gauss()*r,R.gauss()*r,R()*PI]));
  rubble.box(0,0,0,w,h,d,{taper:R.range(.42,.98)});rubble.pop();
 };
 // Stone ends follow a stair-step fracture and a few pitched courses still project above the rubble.
 const fragment=(X,Y,Z,length,height,thick,burial,door,lean)=>{
  const n=max(3,Math.round(length/.267)),seed=R()*9,phase=R()*TAU;
  const c=R.range(-.32,.32),dip=R.range(.16,.73),slope=R.range(-.71,.71),w=thick*.5;
  let prev;
  for(let i=0;i<n;i++){
   const u=i/n-.5,x=u*length,x1=(u+1/n)*length;
   let H=height*(.87+u*slope+.15*sin(phase+9*u)-dip*gauss(u-c,.23)+.056*R.gauss());
   if(door&&abs(u+.5/n)<.166)H*=.096;
   H=max(.045,floor(H/.159)*.159+.028*R.gauss());
   const h0=H+R.range(-.025,.025),h1=H+R.range(-.042,.063);
   const q=(xx,h,side)=>g.vert(X+xx,Y+side*w*(1-.1*h)+h*lean,Z+h);
   const a=q(x,-burial,-1),b=q(x1,-burial,-1),d=q(x,-burial,1),e=q(x1,-burial,1);
   const A=q(x,h0,-1),B=q(x1,h1,-1),D=q(x,h0,1),E=q(x1,h1,1);
   g.mat=0;g.face(d,D,E,e);g.face(A,B,E,D);g.face(a,A,D,d);g.face(b,e,E,B);
   g.mat=1;g.face(a,b,B,A);g.mat=0;
  }
 };
 const curved=(x,y)=>y+.62*sin(x*.19)+.51*sin(x*.088);
 for(let j=-5;j<=5;j++){
  const cy=j*1.73+(j>2?.33:0)+(j< -1?-.29:0),d=R.range(1.22,1.64);
  let left=-35+R.range(-.5,.5),group=0;
  while(left<34){
   const w=R.range(1.33,2.65),x=left+w*.5,y=curved(x,cy);
   group++;left+=w+R.range(.016,.19);
   if(group%4===0)left+=R.range(.71,1.35);
   if(y>edge(x)-.67||hypot(x/35.8,y/10.16)>1||abs(x-.43*y-12)<1.78||hypot(x-15.3,y-7.6)<2)continue;
   if(bounds.some(([a,b,r])=>hypot(a-x,b-y)<r+.19))continue;
   const z=base(x,y),a=.105*cos(.19*x)+.053*cos(.088*x)+R.gauss()*.021;
   const ruin=broken.some(([a,b,r])=>hypot(a-x,b-y)<r)||R()<.14;
   const neighbourhood=.95+.31*fbm(x*.21,y*.13,12,2)+.28*gauss(x+6,7);
   const height=ruin?R.range(.19,.63):R.range(1.06,3.1)*neighbourhood;
   const buried=height*R.range(.34,.5),h=height-buried;
   const t=R.range(.17,.28),lean=.048*R.gauss(),door=R.int(0,3);
   g.push(Geo.trs([x,y,z],[0,0,a]));
   // Floor of a dark, silted courtyard. A doorway and occasional interior partition preserve the plan.
   g.mat=1;g.box(0,0,.023,w-.11,d-.09,.054);g.mat=0;
   for(let i=0;i<4;i++){
    const side=i%2?d:w,out=(i%2?w:d)*.5;
    const hh=h*(i===0?R.range(.26,.82):R.range(.43,1.31));
    g.push(Geo.trs([0,0,0],[0,0,PI*.5*i]));
    fragment(0,out,0,side,hh,t,buried+.1,i===door,lean);
    if(hh>.95&&R()<.42){
     g.box(side*.41,out+.081,hh*.27,t*1.43,t*1.17,hh*1.13,{taper:.63});
    }
    g.pop();
   }
   if(w>1.93&&R()<.53){
    g.push(Geo.trs([.14,0,0],[0,0,PI/2]));fragment(0,0,0,d,h*.54,t*.7,buried,true,lean);g.pop();
   }
   g.pop();count++;
   for(let i=0;i<(ruin?17:6);i++){
    const X=x+R.range(-.65,.65)*w,Y=y+R.range(-.62,.62)*d,r=R.range(.055,.23);
    block(X,Y,base(X,Y)+r*.25,r*R.range(1.12,2.27),r,r*R.range(.74,1.21),.64);
   }
  }
 }
 for(let i=0;i<600;i++){
  const x=R.range(-34,34),y=R.range(-7,9);
  if(hypot(x/35,y/10)>1)continue;
  const r=R.range(.061,.19);
  block(x,y,base(x,y)+r*.14,r*1.83,r*.96,r,.54);
 }
 const home=await toObject(g,'Rooms without roofs',{mats:[wall,inner],smooth:false}),ash=await toObject(rubble,'Rubble in the lanes',{mats:[wall],smooth:false});
 displace(home.name,rig);displace(ash.name,rig);
 return {count,home:g.n,rubble:rubble.n};
}

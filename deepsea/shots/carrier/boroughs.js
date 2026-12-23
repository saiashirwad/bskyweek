import bpy from 'bpy';
import {TAU,V,rng,Geo,gauss,noise3,fbm,toObject,library,scatter,pad,material,lerp,clamp} from 'core.js';
import {bay} from 'ruins.js';
import {back,surface} from './anatomy.js';
const D=bpy.data,C=bpy.context,{PI,cos,sin,abs,max,min,hypot,atan2}=Math;
export async function streets(){
 const R=rng(2624),lib=library('Houses'),rig=D.objects.get('Cetus'),wall=D.objects.get('Processional streets').data.materials[0],items=[];
 for(let i=0;i<7;i++){
   const g=new Geo(),r=.69+.26*R(),n=1+i%4,h=1.33;
   if(i===5||i===6){
    g.lathe([[1.07,-1.5],[.86,1.4],[.93,1.6],[.81,1.67],[.79,2.94],[1,3.13],[.84,3.26],[.64,3.68],[.4,3.85],[.04,3.94]],11);
    for(let j=0;j<7;j++){const a=j*TAU/7;g.push(Geo.trs([.82*sin(a),.82*cos(a),-1.2],[0,0,-a]));g.box(0,0,2.19,.19,.29,4.35,{taper:.56});g.pop();}
   }else{
    g.box(0,0,-.81,2*r,2*r,1.85,{taper:.9});
    for(let j=0;j<n;j++){
     g.box(0,0,(j+.5)*h,r*1.46,r*1.46,h);
     for(let s=0;s<4;s++){
      g.push(Geo.trs([r*sin(s*PI/2),r*cos(s*PI/2),j*h],[0,0,-s*PI/2]));
      bay(g,r*2,h,.39,{col:false,seg:3,id:j*4+s});g.pop();
     }
     if(j===n-1||j%2===0)g.box(0,0,(j+1)*h,2.22*r,2.22*r,.22);
    }
    if(i%2===0)g.box(.16,0,n*h+.33,1.6*r,1.65*r,.63,{taper:.45});
    if(i===3)g.lathe([[r,n*h],[r,n*h+.22],[r*.55,n*h+.99],[.07,n*h+1.18]],10);
   }
   await toObject(g,'House '+pad(i),{coll:lib,mats:[wall],sharp:39});
 }
 const point=(x,y,z,i,r,a)=>{
   if(abs(x)>38.2||y>48||y< -52||abs(x)>30&&y>31||abs(x)>31&&y< -24)return;
   if(items.some(q=>hypot(x-q.p[0],y-q.p[1])<.99*(r+q.s[0])))return;
   items.push({p:[x,y,z-.4],s:[r,r,r*R.range(.76,1.54)],i,t:R(),r:[.016*R.gauss(),.036*R.gauss(),a]});
 };
 for(let j=0;j<9;j++){
   const n=132-10*j,r=1.22-j*.097;
   for(let k=0;k<n;k++){
    const a=(k+R.range(-.11,.11))*TAU/n,jump=fbm(2.8*sin(a),2.8*cos(a),.53*j,3);
    if(R()<.12||jump>.2||abs(sin(a*7))<.14)continue;
    const x=34.22*cos(a)*(r+jump*.12),y=-9+44.4*sin(a)*(r+jump*.19),floor=j<=2?.43:j<=4?4.5:j<=6?8.6:12.4;
    const scale=R.range(.43,1.11)*(j===0?.7:1);
    point(x,y,back(x,y)+floor,R.int(0,6),scale,a-PI/2);
   }
 }
 for(let j=0;j<510;j++){
  const x=R.pick([-1,1])*R.range(17,38),y=R.range(-26,40),a=atan2(y+9,x);
  if(hypot(x/36,(y+9)/43)<.87||abs(sin(a*7))<.14)continue;
  point(x,y,back(x,y)+.16,R.int(0,6),R.range(.38,.88),a-PI/2);
 }
 scatter('Saltmarket',items,lib,{parent:rig});
 // Lower statues on their existing bastions while keeping lamp origins between the palms.
 for(let i=0;i<8;i++){
   const o=D.objects.get('Guardian '+i),orb=D.objects.get('Ember '+i);
   const s=o.scale[0],u=orb ? .94 : .655;
   o.location[2]+=1.72*(u-s);o.scale=[u,u,u];
   if(!orb)continue;
   const a=o.rotation_euler[2],p=[o.location[0]-sin(a)*1.86*u,o.location[1]+cos(a)*1.86*u,o.location[2]+5.62*u];
   orb.location=p;orb.scale=[u/([1.24,1,1.48,1,1.31][i]),u/([1.24,1,1.48,1,1.31][i]),u/([1.24,1,1.48,1,1.31][i])];
 }
 return items.length;
}

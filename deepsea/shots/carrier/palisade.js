import bpy from 'bpy';
import {Geo,V,material,toObject,smooth,fbm,gauss,rng,TAU,lerp} from 'core.js';
import {roof} from './whaleback.js';
import {bay} from 'ruins.js';
const D=bpy.data,C=bpy.context,{abs,sin,cos,hypot,max,min,PI,pow}=Math;
export async function palisade(){
 const R=rng(191),g=new Geo(),wall=D.materials.get('Marl');
 const old=D.objects.get('The high ward');D.objects.remove(old,{do_unlink:true});
 const ward=[[-30,1,6,2.58],[-25,-2.2,4,4.4],[-21,2.5,1,5.4],[-17,4,7,2.9],[-11,1,3,5.2],[-7,1.8,1,8],[-4,1.1,0,6.1],[-2,-2.5,5,4.35],[3,2,4,3.9],[5,-3,7,2.8],[19,-2,4,3.48],[21.6,1.1,2,4.55],[23,4,7,3.28],[26,2,4,2.46],[29.5,-1,1,3.3]];
 // Spalled, tapering walls. Each parapet has a deep missing wedge and a ragged sloping fracture.
 for(const [id,[x,y,j,h]] of ward.entries()){
  const n=R.pick([6,7,9,10,12]),r=.31+h*R.range(.096,.156),seed=R()*67,broken=R()*TAU;
  const tilt=id===2?-.24:id===11?.219:id===8?.134:R.gauss()*.026;
  g.push(Geo.trs([x,y,roof(x,y)-.1],[.014*R.gauss(),tilt,R()*TAU]));
  const crown=a=>h*(.94+.071*sin(3*a+seed)+.11*fbm(4*cos(a),4*sin(a),seed,3)-.31*smooth(-.17,.89,cos(a-broken)));
  const rad=(a,z)=>r*(1.02-z*.23/h+.052*fbm(3*cos(a),3*sin(a),z,3));
  const p=(a,z,t)=>[t*rad(a,z)*sin(a),t*rad(a,z)*cos(a),z];
  const tiers=R.int(2,4);
  for(let k=0;k<n;k++){
   const a=k*TAU/n,b=(k+1)*TAU/n;
   const L=crown(a),M=crown(b);
   const notch=R()<.16?.3*h:0,top=Math.min(L,M)-notch;
   g.surf(4,9,(u,v)=>{
    const z=lerp(-1,lerp(L,M,u)-notch,v);
    return V.add(V.mul(p(a,z,.87),1-u),V.mul(p(b,z,.87),u));
   });
   for(const j of [0,1])g.surf(4,2,(u,v)=>{
    const z=lerp(L,M,u)-notch-.26*v;
    return V.add(V.mul(p(a,z,.85-.23*j),1-u),V.mul(p(b,z,.85-.23*j),u));
   });
   g.surf(4,2,(u,v)=>{
    const z=lerp(L,M,u)-notch;
    return V.add(V.mul(p(a,z,.87-.31*v),1-u),V.mul(p(b,z,.87-.31*v),u));
   });
   const A=(a+b)/2,H=top*R.range(.62,1.05);
   g.push(Geo.trs([0,0,0],[0,0,-a]));
   const thick=R.range(.12,.28)*r;
   g.push(Geo.trs([0,.92*r,-.46],[.182*r/h,0,0]));
   g.box(0,0,.5*H,thick,thick*2.31,H+.89,{taper:.45});
   if(k%3===0)g.box(0,.128*r,H*.28,.33*r,.79*r,H*.76,{taper:.29});
   g.pop();g.pop();
   const levels=top>h*.84?tiers:tiers-1;
   for(let m=0;m<levels;m++){
    const z=.39+h*(.14+.55*m/tiers),height=h*.19;
    if(z+height>top||R()<.32)continue;
    const radius=.93*rad(A,z);
    g.push(Geo.trs([radius*sin(A),radius*cos(A),z],[.18*r/h,0,-A]));
    bay(g,TAU*radius/n*.9,height,.31*r,{seg:4,col:false,back:false});g.pop();
   }
  }
  g.pop();
 }
 // A single broken bridge. Left springer stands open where the centre stones fell away.
 for(let i=0;i<21;i++){
  if(i===8||i===9)continue;
  const arc=(u,v,w)=>{
   const a=PI*(i+.02+.96*u)/21;
   return [-9+(2+.27*v)*cos(a),1.42+.39*cos(a)+w,roof(-9,1.4)+1.89+(1.59+.42*v)*sin(a)];
  };
  for(const s of [-.31,.31])g.surf(2,1,(u,v)=>arc(u,v,s),{flip:s<0});
  for(const v of [0,1])g.surf(2,1,(u,w)=>arc(u,v,w*.62-.31),{flip:v===1});
  for(const u of [0,1])g.surf(1,1,(v,w)=>arc(u,v,w*.62-.31));
 }
 const district=D.objects.get('Tradesmen'),me=district.data,co=new Float32Array(me.vertices.length*3),s=new Float32Array(co.length);
 me.vertices.foreach_get('co',co);me.attributes.get('scl').data.foreach_get('vector',s);
 const holes=[[-15,4,3.45],[6,-2,3.2],[25,4,2.3],[-26,-2,2.24],[1,7,2.5],[11,5,2.01]];
 for(let i=0;i<co.length;i+=3){
  const x=co[i],y=co[i+1];
  if(!holes.some(([a,b,r])=>hypot(x-a,y-b)<r))continue;
  s[i+2]*=.083;
  for(let j=0;j<5;j++){
   const a=x+.37*R.gauss(),b=y+.37*R.gauss();
   g.push(Geo.trs([a,b,roof(a,b)+.12],[R(),R(),R()*PI]));
   g.box(0,0,0,.39,.25,R.range(.14,.42),{taper:.62});g.pop();
  }
 }
 me.attributes.get('scl').data.foreach_set('vector',s);me.update();
 const town=await toObject(g,'Broken towers',{mats:[wall],sharp:27});
 const silt=D.objects.get('Windrows of silt');
 silt.data.materials[0]=material('Silt | wet basalt',N=>{
  const h=N.noise(N.coord(),.73,4,.53).fac;
  const col=N.mixc(N.map(h,.28,.69),[.011,.019,.022],[.04,.063,.062]);
  N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:col,Roughness:.89,Normal:N.bump(h,.26,.077)}).outputs[0]));
 });
 return town.data.vertices.length;
}

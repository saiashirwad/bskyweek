import bpy from 'bpy';
import {Vector} from 'mathutils';
import {Geo,toObject,material,rng,V,TAU,clamp,lerp,smooth} from 'core.js';
import {light,beam} from 'sea.js';
import {EYE} from './anatomy.js';
const D=bpy.data,C=bpy.context,{sin,cos,PI,abs}=Math;
export const cold=[.42,.8,.95],gold=[1,.62,.26],warm=[1,.86,.66];
export const keys=(o,n,p)=>{for(const [f,v] of p){o[n]=v;o.keyframe_insert(n,{frame:f});}};
export const vec=(a,b,t)=>V.add(a,V.mul(V.sub(b,a),t));
export const prop=(k,p)=>{C.scene[k]=.5;for(const [f,v] of p){C.scene[k]=v;C.scene.keyframe_insert('["'+k+'"]',{frame:f});}};
export const link=(name,data=null)=>{const o=D.objects.new(name,data);C.scene.collection.objects.link(o);return o;};
export const aim=(p,q,axis='-Z')=>Vector(V.sub(q,p)).to_track_quat(axis,axis==='Y'?'Z':'Y').to_euler();
export function drift(o,level=1){
 const m=o.data,n=m.vertices.length,co=new Float32Array(n*3),a=new Float32Array(n*4);
 m.vertices.foreach_get('co',co);m.attributes.get('dat').data.foreach_get('color',a);o.shape_key_add({name:'Still'});
 for(let j=0;j<2;j++){
  const k=o.shape_key_add({name:'Current '+j,from_mix:false});k.slider_min=-1;
  const q=new Float32Array(co);
  for(let i=0;i<n;i++){
   const u=a[4*i+1],p=.074*co[i*3]-.23*co[i*3+1]+.17*co[i*3+2]+j*PI/2;
   q[i*3]+=1.41*u*u*cos(p)*level;q[i*3+2]+=(1.2*sin(p)+1.6*cos(j*PI/2-2*u))*u*level;
  }
  k.data.foreach_set('co',q);
  for(let f=-7;f<=249;f+=8){k.value=sin((f-121)*TAU/192-.98+j*PI/2);k.keyframe_insert('value',{frame:f});}
 }
}
import {surface,stroke,scroll,tail} from './anatomy.js';
export async function pod(){
 const R=rng(91);
 const bodyMat=material('Silhouette',N=>N.out(N.fog(N.bsdf({'Base Color':[.018,.028,.029],Roughness:.64}))));
 const out=[];
 for(const j of [0,1]){
  const g=new Geo(),group=link('Witness '+j);
  for(const side of [-1,1]){
   g.surf(182,44,(u,v)=>surface(280*u-140,v,side),{flip:side>0});
   scroll(g,side);
  }
  tail(g);
  const body=await toObject(g,'Leviathan in haze '+j,{mats:[bodyMat]});
  body.parent=group;stroke(body,j?1.8:-1.5);
  const a=new Geo();
  a.lathe([[36,5],[31,18],[27,22],[18,26],[.03,27]],36);
  for(let b=0;b<37;b++){
   const x=R.range(-28,28),y=R.range(-22,22),h=R.range(9,30)-abs(x)*.33;
   a.push(Geo.trs([x,y,17],[.02,R.range(-.09,.09),0]));
   a.lathe([[3,0],[3.6,h*.61],[2.35,h*.62],[2.08,h],[.03,h+1.7]],10);
   a.pop();
  }
  const skyline=await toObject(a,'Sunken city '+j,{mats:[bodyMat]});skyline.parent=group;out.push(group);
 }
 return out;
}
// Diver tracks the oblique sweep of the near eye.
export async function diver(root){
 const sub=D.libraries.load(root+'/assets/vessel.blend',{objects:['vessel']}).objects[0];
 C.scene.collection.objects.link(sub);
 const m=sub.data.materials;
 for(const i of [0,1,2,3,4,5]){
  m[i]=material('Bathyscaphe '+i,N=>{
   const surface=i===0?N.bsdf({'Base Color':[.66,.64,.56],Roughness:.29,Metallic:.19}):i===1?N.bsdf({'Base Color':[.03,.042,.046],Roughness:.39,Metallic:.62}):i===4?N.mixs(.18,N.glass0(),N.bsdf({'Base Color':[.016,.043,.069],Roughness:.21})):N.emit(warm,i===2?44:i===3?13:2);
   N.out(N.fog(surface));
  },{blend:i===4});
 }
 const spots=[];
 for(const s of [-1,1])for(const h of [.486,-.333]){
  const x=(h>0?.36:.421)*s,y=h>0?.91:.915;
  const p=[x,y+.032,h],t=[x+s*.046,1.96,h-(h>0?.102:.214)];
  const l=light('SPOT','Forward array',p,{to:t,energy:7400,angle:26,blend:.81,size:.31,color:warm,range:60,shadow:false});
  l.parent=sub;spots.push(l);
 }
 light('POINT','Cabin',[0,1.13,.04],{energy:19,size:.52,color:warm,range:3,shadow:false}).parent=sub;
 await beam('Dive',[0,1.01,0],[0,1,-.16],{len:27,r0:.43,r1:6.21,soft:1.93,fall:1.48,grain:.24,color:warm,strength:.34,parent:sub});
 return sub;
}

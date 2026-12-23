import {Geo,V,material,toObject,smooth,fbm,gauss,rng,TAU,lerp} from './core.js';
import {roof} from './whaleback.js';
import {bay} from './ruins.js';
const {abs,sin,cos,hypot,max,min,PI,pow}=Math,R=rng(191),g=new Geo(),breaks=[];
 const ward=[[-30,1,6,2.58],[-25,-2.2,4,4.4],[-21,2.5,1,5.4],[-17,4,7,2.9],[-11,1,3,5.2],[-7,1.8,1,8],[-4,1.1,0,6.1],[-2,-2.5,5,4.35],[3,2,4,3.9],[5,-3,7,2.8],[19,-2,4,3.48],[21.6,1.1,2,4.55],[23,4,7,3.28],[26,2,4,2.46],[29.5,-1,1,3.3]];
 // Spalled, tapering walls. Each parapet has a deep missing wedge and a ragged sloping fracture.
 for(const [id,[x,y,j,h]] of ward.entries()){
  breaks.push(g.n);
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

breaks.push(g.n);
const m=D.libraries.load(params.dir+'/animal_base.blend',{meshes:['Broken towers']}).meshes[0];
if(!m)throw Error('Missing original tower mesh');
const p=new Float32Array(m.vertices.length*3);m.vertices.foreach_get('co',p);
const out=ward.map(([x,y],j)=>{
 let z0=100,z1=-100,d=0;
 for(let i=breaks[j]*3;i<breaks[j+1]*3;i+=3){z0=min(z0,p[i+2]);z1=max(z1,p[i+2]);d=max(d,hypot(p[i]-x,p[i+1]-y))}
 return [breaks[j],x,y,+d.toFixed(2),+z0.toFixed(2),+z1.toFixed(2)];
});
return {out,last:g.n,vs:m.vertices.length,mesh:m.name};

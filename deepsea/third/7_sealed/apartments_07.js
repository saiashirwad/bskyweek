// The shutters were pushed outwards one by one, against the inside lip
// of each opening. Each one jams on a different pair of contact points.
import {V,TAU,Geo,rng,lerp,smooth,noise3} from 'core.js';
import {light} from 'sea.js';
const {sin,cos,PI,hypot,min,max,abs,atan2}=Math;
export function seal({g,j,w,h,broken,at,seed,active,room,spills}){
 const R=rng(seed),count=108;
 const pivot=R()*TAU,lean=R.range(-.04,.04),rock=R.range(-.039,.039);
 const face=(x,z)=>.349+rock*x+lean*(z-h*.51);
 const power=broken?.43:active??R.pick([.013,.044,.145,.74,.81,.97,1.23,1.42,2.04]);
 // Signed clearance at both jambs, head and sill. A high spot on the
 // slate occludes the spill along both adjoining edges.
 let path=[];
 const add=(x,z,nx,nz)=>{
  const t=path.length/count*TAU;
  const nick=noise3(x*1.74,z*1.74,seed*.13);
  const gap=max(-.033,min(.115,.038+.068*sin(t+pivot)+.043*cos(2*t+pivot*1.71)+.061*nick));
  const dx=gap*nx,dz=gap*nz;
  path.push({x,z,nx,nz,gap,X:x-dx,Z:z-dz,t});
 };
 for(let i=0;i<22;i++)add(lerp(-w,w,i/22),0,0,-1);
 for(let i=0;i<21;i++)add(w,h*i/21,1,0);
 for(let i=0;i<44;i++){const a=PI*i/44;add(w*cos(a),h+w*sin(a),cos(a),sin(a))}
 for(let i=0;i<21;i++)add(-w,h*(1-i/21),-1,0);
 for(const k of [0,22,43,87]){
  const q=path[k],prev=path[(k+count-1)%count],next=path[(k+1)%count];
  if(k===0||k===22){q.X=q.x-(k===0?-1:1)*(k===0?prev.gap:next.gap);q.Z=k===0?next.gap:prev.gap;}
 }
 // A shallow bevel, the broken edge of a chipped stone and the deep
 // reveal behind it. All outlines are formed by actual aperture geometry.
 const cx=broken?.015:0,cz=broken?2.44:(h+w)*.5;
 for(const p of path){
  const a=atan2(p.Z-cz,p.X-cx),n=noise3(4*cos(a),4*sin(a),4.8);
  const r=broken?.64+.147*sin(3*a+.36)+.072*sin(5*a)+.11*n+.052*R.gauss():.021;
  p.a=a;p.aX=cx+r*cos(a);p.aZ=cz+r*sin(a)*.93;
 }
 g.mat=1;
 // The panels are warped slightly as whole objects, with a battered
 // corner and a rounded bevel at the actual contact with the reveal.
 const points=(p,b,s)=>{
  const x=lerp(p.X,p.aX,b),z=lerp(p.Z,p.aZ,b);
  return [x,face(x,z)+s,z];
 };
 const shape=[[0,.212],[0,.04],[.012,.006],[.03,0],[.38,0],[.73,0],[.97,0],[1,broken?.036:0]];
 g.surf(count,shape.length-1,(u,v,i,k)=>points(path[i],...shape[k]),{wrapU:true});
 if(!broken){
  g.mat=1;g.sphere(0,face(0,cz)+.015,cz,.047,8,6);
  if(R()<.65){
   const rr=min(.29,w*R.range(.11,.22));
   j.mat=R.pick([0,2,3]);j.push(Geo.trs([0,face(0,cz),cz],[PI/2,0,R()*.26-.13]));
   j.lathe([[0,-.133],[rr*.96,-.08],[rr,.032],[rr*.82,.06],[rr*.76,.06],[rr*.71,.022],[rr*.52,.025],[rr*.47,.054],[0,.057]],24);j.pop();
  }
 }else{
  g.mat=8;
  g.surf(count,3,(u,v,i,k)=>{
   const p=path[i],x=p.aX+.12*v+.043*sin(p.a*9)*v,z=p.aZ+.055*v*cos(p.a*7);
   return [x,face(p.aX,p.aZ)+.036+.38*v,z];
  },{wrapU:true});
  // Intact stone on either side of the fracture. Branches taper to a
  // point. The two beams cross in front of the remaining patch of light.
  function split(points,r,offset=0){
   const f=[];
   for(let i=0;i<points.length-1;i++){
    const [x,z]=points[i],[X,Z]=points[i+1];
    for(let k=0;k<4;k++){
     const u=k/4,t=k===0?0:.033;
     const a=lerp(x,X,u)+R.gauss()*t,b=lerp(z,Z,u)+R.gauss()*t;
     f.push([a,face(a,b)-.015-offset,b]);
    }
   }
   const [x,z]=points[points.length-1];f.push([x,face(x,z)-.015-offset,z]);
   j.mat=8;j.tube(f,t=>r*(1-.96*t),6);
  }
  split([[-.04,2.81],[-.26,3.16],[-.18,3.43],[-.47,3.88],[-.41,4.29],[-.83,4.67]],.067);
  split([[-.23,3.27],[-.02,3.53],[.31,3.55],[.5,3.77],[.92,3.86]],.042);
  split([[-.4,3.89],[-.84,4.08],[-1.27,3.94],[-1.76,3.96]],.029);
  split([[-.2,2.16],[-.63,1.82],[-.56,1.66],[-1.04,1.28],[-.97,.95],[-1.27,.39],[-1.18,.04]],.076);
  split([[-1.04,1.28],[-1.41,1.24],[-1.6,.96],[-1.94,.88]],.038);
  split([[.25,2.1],[.5,1.77],[.89,1.69],[1.32,1.23],[1.67,1.16]],.05);
  split([[.51,1.77],[.49,1.45],[.68,1.14],[.43,.84]],.041);
  split([[.32,2.67],[.84,2.8],[1.04,3.09],[1.63,3.23],[1.94,3.58]],.037);
  g.mat=8;
  for(const [y,angle] of [[.864,-.72],[1.058,.669]]){
   g.push(Geo.trs([.42,y,cz],[0,angle,0]));
   g.box(0,0,0,3.91,.185,.156);
   g.pop();
  }
 }
 // The back of each room is warm plaster. Keeping it smaller than the
 // bay prevents any light bleeding into the neighbouring apartment.
 g.mat=4;
 g.surf(24,7,(u,v)=>[w*cos(PI*u)+.052,1.32,(h+w*sin(PI*u))*v,power*.82,0,0,0],{flip:true});
 if(broken){
  g.mat=4;g.surf(1,1,(u,v)=>[cx-.75+2.54*u,1.27,cz-1.18+v*2.33,2.52,0,0,0]);
 }
 // Light must pass through a recessed aperture in the slate. The thin
 // return on the outside catches the light on its rough inward surface.
 g.mat=0;
 g.surf(count,2,(u,v,i,k)=>{
  const p=path[i],d=[.077,.011,-.015][k];
  return [p.x+d*p.nx,[.234,.39,1.4][k],p.z+d*p.nz];
 },{wrapU:true,flip:true});
 // Light in the gap behind the front arris, cut out by the fitted
 // slate. Brightest alongside the actual light sources.
 g.mat=4;
 g.surf(count,1,(u,v,i)=>{
  const p=path[i],a=.062-v*.212;
  const fall=smooth(.003,.076,p.gap)*(.36+.64*sin(p.t*1.61+pivot)**2);
  return [p.x+p.nx*a,face(p.x,p.z)+.018,p.z+p.nz*a,power*fall*(.62+.38*noise3(2.35*p.x,2.35*p.z,seed)),0,0,0];
 },{wrapU:true});
 if(room&&power>.16){
  const candidates=path.filter(p=>p.gap>.045&&p.z<h+w-.05&&p.x> -w+.012);
  const best=candidates.sort((a,b)=>b.gap-a.gap)[0];
  if(best){
   const x=best.x-.058*best.nx,z=best.z-.034*best.nz;
   const a=at(x,face(x,z)+.024,z);
   light('POINT','Still burning '+seed,a,{energy:18.9*power,color:[1,.47,.117],size:.084,range:2.47,shadow:true});
   // Secondary bounce off the sill or jamb. This only exists at a
   // real open gap. The source itself is still on the inside.
   light('POINT','Jamb return '+seed,at(x,-.054,z+.044),{energy:1.67*power,color:[1,.355,.079],size:.31,range:1.68,shadow:false});
   const floor=path.slice(1,21).sort((l,r)=>r.gap-l.gap)[0];
   if(floor.gap>.033&&best.z>.38){
    light('POINT','Silt return '+seed,at(floor.x,-.092,.144),{energy:power*1.27,color:[1,.39,.069],size:.35,range:1.38,shadow:false});
   }
  }
 }
 if(broken)light('POINT','Room behind the fault',at(.45,1.21,cz+.4),{energy:16,size:.146,color:[1,.49,.128],range:2.6,shadow:true});
}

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
 const cx=broken?-.53:0,cz=broken?2.39:(h+w)*.5;
 // Rays from the break meet the sides of a single sheared-out flake.
 // A common outline keeps the chipped reveal welded to the face.
 const lip=[[-.72,-.25],[-.54,-.48],[-.56,-.77],[-.26,-.91],[.07,-.84],
  [.31,-.96],[.42,-.59],[.64,-.43],[.58,-.14],[.77,.18],[.48,.42],
  [.55,.62],[.26,.8],[.05,1.05],[-.44,.95],[-.53,.53],[-.64,.39],[-.57,.14]];
 for(const p of path){
  const a=atan2(p.Z-cz,p.X-cx),u=cos(a),v=sin(a);
  let r=.021;
  if(broken){
   for(let i=0;i<lip.length;i++){
    const [x,z]=lip[i],[X,Z]=lip[(i+1)%lip.length];
    const k=(x*v-z*u)/((Z-z)*u-(X-x)*v);
    if(k>=0&&k<=1){r=hypot(lerp(x,X,k),lerp(z,Z,k));break}
   }
   r+=.027*R.gauss()+.057*noise3(5*u,5*v,4.8);
  }
  p.a=a;p.aX=cx+r*u;p.aZ=cz+r*v;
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
  g.mat=12;
  g.surf(count,5,(u,v,i,k)=>{
   const p=path[i],a=p.a,t=[0,.13,.3,.63,.88,1][k],b=[0,.05,.094,.069,.06,-.021][k];
   const bite=b+.044*sin(11*a+3*t)*sin(PI*t);
   const x=p.aX+.111*t-bite*cos(a),z=p.aZ+.042*t*cos(7*a)-bite*sin(a);
   return [x,face(p.aX,p.aZ)+.036+.51*t+.045*sin(PI*t)*sin(8*a),z,t*(.49-.43*sin(a))*(.78+.22*sin(13*a)),0,0,0];
  },{wrapU:true});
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
  split([[-.82,3.19],[-1.01,3.55],[-.91,3.72],[-.99,4.18],[-1.26,4.51]],.034);
  split([[.11,2.6],[.46,2.79],[.73,2.71],[1.02,2.95],[1.32,3.02],[1.63,3.41],[1.98,3.52]],.029);
  split([[-.79,1.58],[-.91,1.32],[-.86,1.01],[-1.23,.65],[-1.31,.33],[-1.61,.05]],.039);
  // A dry brace on the room side of the seal. The three bars have
  // different bearings in the sidewalls, and crushed, bevelled arrises.
  g.mat=11;
  for(const [y,z,angle,d] of [[1.18,-.503,.05,.275],[1.34,-.038,-.068,.286],[1.16,.467,.039,.25]]){
   g.push(Geo.trs([0,y,cz+z],[0,angle,0]));
   const section=[[-.16,.82],[-.16,-.81],[-.127,-1],[.14,-1],[.18,-.76],[.18,.85],[.13,1],[-.13,1]];
   g.surf(32,8,(u,v,i,k)=>{
    const [yy,zz]=section[k%8],x=(u-.5)*4.68;
    return [x,yy+.018*sin(x*7.1),zz*d*.5+.013*noise3(x*8,y,zz)];
   },{flip:true});
   g.pop();
  }
  // A shelf end and a jar silhouetted in the far corner.
  j.mat=2;j.box(1.51,1.88,cz+.204,1.64,.51,.059);
  j.box(1.038,2.04,cz-.128,.081,.32,.69);
  j.mat=7;j.push(Geo.trs([.868,1.79,cz+.251]));
  j.lathe([[.092,0],[.163,.074],[.165,.16],[.078,.251],[.09,.285],[.058,.285]],15);j.pop();
  // Debris is confined to the actual sill. The wall plan has its own RNG.
  const rubble=rng(132);
  for(let i=0;i<19;i++){
   const r=i<4?rubble.range(.128,.21):rubble.range(.022,.09);
   const x=cx+rubble.gauss()*.46,y=rubble.range(-.154,.161);
   j.mat=i%3===0?10:1;
   j.push(Geo.trs([x,y,.39*r],[rubble.range(-.3,.3),rubble.range(-.46,.46),rubble()*PI]));
   j.box(0,0,0,1.47*r,r*1.28,r,{taper:rubble.range(.38,.91)});j.pop();
  }
 }
 // The back of each room is warm plaster. Keeping it smaller than the
 // bay prevents any light bleeding into the neighbouring apartment.
 g.mat=4;
 g.surf(24,7,(u,v)=>[w*cos(PI*u)+.052,broken?2.39:1.32,(h+w*sin(PI*u))*v,power*.82,0,0,0],{flip:true});
 if(broken){
  g.mat=4;g.surf(16,8,(u,v)=>[cx-.74+3.16*u,2.27,cz-1.28+v*2.56,
    1.49*(1-.84*smooth(.41,.786,u))*(.55+.45*v)*(.91+.139*cos(22*u)+.183*noise3(u*22,v*17,2)),0,0,0]);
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
 if(broken){
  light('POINT','Room behind the fault',at(.32,1.68,cz+.19),{energy:12,size:.21,color:[1,.46,.096],range:2.66,shadow:true});
  light('POINT','Returned gold',at(cx+.17,.62,cz-.42),{energy:4.8,size:.26,color:[1,.38,.06],range:1.55,shadow:true});
  light('POINT','Foot of the breach',at(cx-.13,.092,cz-.88),{energy:1.1,size:.19,color:[1,.37,.056],range:1.28,shadow:false});
  light('POINT','The fallen chips',at(cx,-.101,.367),{energy:3.7,size:.27,color:[1,.39,.069],range:1.26,shadow:false});
 }
}

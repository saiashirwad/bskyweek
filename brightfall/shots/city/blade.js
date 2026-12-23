import {Geo,fbm,noise3,rng,smooth,clamp,gauss,TAU} from 'core.js';
const {sin,cos,abs,PI,pow,sqrt}=Math;
// u, v parameterise the long axis and the section across it. Coordinates
// are relative to length, width and width respectively. End cuts follow
// the same material coordinates as the ribs, even across the fracture.
function section(i,u,v,side,fine){
 const tip=u*2-1,dist=abs(v);
 const loss=i===7||i===9;
 const bite=loss?smooth(.59,1,u)*(.13+.17*v+.064*noise3(8*v,i,32)+.04*noise3(31*v,i,2)) : 0;
 const tipCut=(.009+.035*(1+v)*.5+.038*gauss(v+.34,.14)+.009*noise3(8*v,i,1)+.005*noise3(35*v,i,8));
 const x=u-.5-bite-(loss?0:tipCut*smooth(.72,1,u));
 const taper=pow(Math.max(.00001,1-abs(tip)**(5.6+(i%4)*.77)),.19);
 const w=(.85+.096*sin(6*u+i)+.045*cos(13*u+i*3))*(loss&&tip>0?1:taper);
 const tooth=smooth(.68,1,dist)*(.013*noise3(u*77,i,v)+.008*noise3(u*182,i+14,v)+.007*noise3(u*395,i,v));
 const y=(.5*v+tooth)*w+sin(4*u+i*.7)*.032*taper;
 const q=sqrt(Math.max(0,1-v*v))*w;
 const vein=v+.21*sin(13*u+v*2+i*.65)+.24*cos(19*u+i)+.17*gauss(u-.898,.032)*sin(3*v);
 const growth=vein*6+.08*sin(u*24+v*5);
 let relief=.00036*sin(TAU*growth)-.00068*gauss(vein+.3,.044)+.00057*gauss(vein-.31,.1);
 if(fine)relief+=.00043*fbm(u*85,v*9,i,4)-.00023*cos(growth*TAU*4);
 const z=side*(.00833+relief)*q;
 return [x,y,z,u,v*.5+.5,vein*.42+.5,dist];
}
export function blade(i,detail){
 const g=new Geo(),R=rng(413+i);
 const fine=detail===2,s=detail===0?8:fine?320:36,n=detail===0?8:fine?440:52;
 g.surf(s,n,(a,u)=>section(i,u,cos(a*TAU),a<.5?1:-1,fine),{wrapU:true});
 for(let upper=0;upper<=1;upper++){
  let indices=Array.from({length:s},(_,k)=>s*n*upper+k);
  g.face(...(upper?indices:indices.reverse()));
 }
 if(!fine)return g;
 // Copper-filled furrows buckle in the same pattern as the casting.
 for(let j=0;j<29;j++){
  let v0=R.range(-.89,.9),u0=R.range(.58,.95),u1=Math.min(.99,u0+R.range(.04,.62));
  const rad=R.range(.00068,.0032);
  for(let k=0;k<R.int(1,4);k++){
   let points=[];
   for(let a=0;a<=130;a++){
    let u=u0+(u1-u0)*a/130,v=v0+k*.019-.09*sin(5*u+2*v0)-.18*cos(3*u);
    if(abs(v)>.976)continue;
    const [x,y,z]=section(i,u,v,-1,true);points.push([x*12,y,z]);
   }
   g.mat=j%4===2?2:1;
   if(points.length>2)g.tube(points,t=>rad*(.19+.81*sin(t*PI)**.25),6);
  }
 }
 // Mineral dross nucleates on the worn margins in broken clusters.
 for(let j=0;j<112;j++){
  const u0=R.range(.73,.999),v0=(R()>.5?1:-1)*R.range(.65,.996);
  for(let k=0;k<36;k++){
   let u=u0+.016*R.gauss(),v=v0+.035*R.gauss();
   if(abs(v)>.997||u>=1)continue;
   const [x,y,z]=section(i,u,v,-1,true);
   g.mat=R()<.19?1:2;g.sphere(x*12,y,z,.00042+.008*R()**4,5,3,{sz:R.range(.3,1.2)});
  }
 }
 // Reinforcement crossing a fault at irregular intervals.
 for(let j=0;j<68;j++){
  let v=-.89+j*.026;if(R()<.19)continue;
  let u0=.899+.034*sin(v*6)+.006*sin(v*19),size=R.range(.004,.017);
  let pts=[];
  for(let k=0;k<=12;k++){
   let [x,y,z]=section(i,u0+size*(k/6-1),v,-1,true);pts.push([x*12,y,z]);
  }
  g.mat=1;g.tube(pts,.0048,7);
 }
 for(let k=(n+1)*s*3;k<g.p.length;k+=3)g.p[k]/=12;
 return g;
}

import {Geo,rng,TAU,toObject} from 'core.js';
import {keys} from 'motion.js';
import bpy from 'bpy';
const {sin,cos,abs,min,max,exp}=Math;
// Each crooked block has its own angle. There may be several dark
// storeys between one illuminated household and its neighbours.
export async function distance(mats){
 const sc=bpy.context.scene,R=rng(47151),g=new Geo();
 if(sc['distantTime']==null){
 sc['distantTime']=.001;
 keys(sc,'["distantTime"]',[[1,0],[240,1]],{ease:'LINEAR'});
 }
 for(let k=0;k<86;k++){
  const y=R.range(63,176),x=R.range(-.168,.168)*y;
  const a=R.range(2.53,5.98),start=R.range(-.32,.32)*y;
  let lo=start-R.range(8,37),hi=start+R.range(8,37);
  if(abs(x)<.08*y){
   if(start>0)lo=max(.035*y,lo);
   else hi=min(-.033*y,hi);
  }
  if(hi-lo<2)continue;
  g.push(Geo.trs([x,y,(lo+hi)/2],[0,R.range(-.095,.095),R.range(-.37,.37)]));
  const h=(hi-lo)/2;
  g.mat=15;g.box(0,0,0,a,3.3,2*h);
  for(let z=-h+R.range(.68,2.62);z<h-.65;z+=R.range(2.97,5.89)){
   const n=R.int(2,7),cols=n>4?Math.ceil(n/2):n;
   const slope=R.range(-.361,.36),b=R.range(.58,.81)*a;
   const drift=R.range(-.37,.37)*(a-b),phase=R.range(.04,.567);
   const floor=R.range(.64,1.44);
   g.mat=11;
   for(let j=0;j<n;j++){
    const t=j%cols,level=j<cols?0:1;
    const dx=drift+b*((t+R.range(-.18,.18))/(cols-1)-.5);
    const dz=z+dx*slope+level*floor+R.range(-.17,.17);
    if(abs(dz)>h-.14)continue;
    const r=R.pick([.062,.106,.141,.183]),power=(.101+1.75*R()**1.57)*exp((84-y)*.012);
    const change=R()>.18?0:R()<.5?.5:1;
    // Advance the two former palette draws to preserve every window position.
    R();R();
    g.surf(10,1,(u,v)=>[dx+2.45*r*cos(TAU*u)*v,-1.705,dz+2.45*r*sin(TAU*u)*v,power,2.45*v,change,phase],{wrapU:true});
   }
  }
  g.pop();
 }
 const far=await toObject(g,'Rooms vanishing into water',{mats,smooth:false});far.visible_shadow=false;
}

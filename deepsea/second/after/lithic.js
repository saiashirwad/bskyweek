import bpy from 'bpy';
import {Geo,toObject,material,TAU,rng} from 'core.js';
export async function base(){
 const g=new Geo(),R=rng(3845);bpy.data.objects.get('Gate stair').hide_render=true;
 // A raised causeway beneath the gate ties the lowest flutes into the ground.
 for(let i=0;i<28;i++){
  const w=76-i*1.34;
  g.box(0,390+2*i,1.26*i,w*2,67,2.7);
 }
 for(const side of [-1,1])for(let j=0;j<6;j++){
  const x=side*(31+9*j),y=379+R.range(-6,6),h=R.range(42,54)+j*6.8;
  g.box(x,y,h*.5,8.7,30,h);
  for(let k=0;k<5;k++)g.box(x,y,h*.19*k,10.2,32,1.5);
 }
 const m=material('Under the gate',N=>{
  const h=N.map(N.sep(N.geom('Position'))[2],-4,73,.47,1);
  const fog=N.map(N.noise(N.geom('Position'),.043,4).fac,.3,.74,.77,1.14);
  N.out(N.emit([.009,.028,.037],N.times(h,fog)));
 });
 const ramp=await toObject(g,'Causeway in the haze',{mats:[m],smooth:false});ramp.visible_shadow=false;
}

// Optional lighting proxy only. No character files are read here.
import bpy from 'bpy';
import {Geo,toObject,scatter,library,material,rng} from 'core.js';
import {keys} from 'motion.js';
import {light} from 'sea.js';
const D=bpy.data,C=bpy.context;
export async function blocks(){
 const wool=material('Proxy slate',N=>N.out(N.bsdf({'Base Color':[.011,.018,.021],Roughness:.9})));
 const lamp=material('Proxy ember',N=>N.out(N.emit([1,.55,.18],6)));
 const make=(near=false)=>{
  const g=new Geo();
  g.lathe([[.071,0],[.054,.145],[.055,.29],[.069,.343],[.036,.375],[.01,.38]],near?24:7);
  g.sphere(0,0,.404,.046,near?20:6,near?12:4);
  g.tube([[.045,0,.33],[.085,.025,.24],[.124,.098,.29]],.024,near?12:5);
  g.tube([[.124,.098,.16],[.124,.098,.414]],.007,near?10:5);
  g.mat=1;
  if(!near)g.sphere(.124,.098,.435,.04,8,5);
  return g;
 };
 const bank=library('Test dummies');
 await toObject(make(),'Proxy long',{mats:[wool,lamp],coll:bank});
 const body=await toObject(make(true),'Proxy near',{mats:[wool,lamp]});
 const g=new Geo();g.sphere(0,0,0,.04,20,12);
 const glass=await toObject(g,'Temporary lamp',{mats:[lamp]});
 glass.location=[.124,.098,.435];glass.parent=body;glass.visible_shadow=false;
 const source=light('POINT','Temporary light',[0,0,0],{color:[1,.52,.19],size:.05,energy:1.4,shadow:false,range:1.12});
 source.parent=glass;
 return {person:()=>({body}),procession:({items,name})=>{
  const R=rng(892);
  const field=items.map(q=>({p:[q.x+.4*Math.sin(q.s*.064)+.36*Math.sin(q.s*.097),354-q.s,0],r:[0,0,Math.PI+R.range(-.16,.16)],s:q.scale,t:R()}));
  const o=scatter(name,field,bank);
  keys(o,'location',[[1,0],[288,-.285*287/24]],{index:1,ease:'LINEAR'});
  return o;
 }};
}

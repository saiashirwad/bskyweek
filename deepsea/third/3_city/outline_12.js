import bpy from 'bpy';
import {dsl,Geo,TAU,rng,toObject} from 'core.js';
import {light} from 'sea.js';
const {sin,cos,PI}=Math,D=bpy.data;
export async function outline(){
 const stone=D.objects.get('Basilica | vaulted body').data.materials[0];
 const g=new Geo(),R=rng(4092);
 // Dark ribbed observatories and the slender fins of the tide gauges
 // rise behind the old blocks. Keep the avenue central and the fan tallest.
 for(const [x,y,r,h] of [[-21,4,1.77,10.2],[-16,-4,1.03,9.7],[-11,8,1.25,8.1],[-5,-7,1.4,10.6],[11,-4,1.84,10.7],[16,4,1.33,9.8],[22,0,1.46,8.4],[25,2,.84,7.8],[18,-6,.91,8.9]]){
  g.push(Geo.trs([x,y,h], [0,R.gauss()*.033,R()*6]));
  g.lathe([[.91*r,-11],[r,-6],[r,-2.1],[r*1.02,-1.9],[r*.93,-1.84],[r*.93,-.41],[r*1.02,-.33],[r*1.04,-.19],[r*.87,0],[r*.81,.32*r],[r*.68,.58*r],[r*.54,.74*r],[r*.3,.96*r],[r*.078,1.12*r],[r*.035,1.63*r],[r*.007,1.81*r]],36);
  for(let j=0;j<14;j++){
   const a=TAU*j/14;
   g.push(Geo.trs([0,0,0],[0,0,a]));
   g.box(.95*r,0,-2.96,.23*r,.096*r,6.4,{taper:.5});
   g.tube([[r*.92,0,-.17],[r*.86,0,.27*r],[.736*r,0,.565*r],[.52*r,0,.812*r],[.05*r,0,1.19*r]],.051*r,6);
   g.pop();
  }
  g.pop();
 }
 const city=await toObject(g,'City | Observatory crowns',{mats:[stone],sharp:42});
 const l=light('AREA','Northern skylight',[-19,29,31],{to:[-3,0,5],size:16,energy:29300,color:[.41,.75,.92],shadow:true,range:69});
 const cut=light('SPOT','Through the ruined apse',[-22,18,16],{to:[2,0,6],size:3,angle:29,blend:.95,color:[.37,.74,.9],energy:8300,range:38,shadow:true});
 const nt=D.objects.get('Ridge').data.materials[0].node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(o=>o.type==='OUTPUT_MATERIAL');
 const [x,y,z]=N.sep(N.geom('Position')),edge=N.map(N.abs(x),36,95,0,1,'SMOOTHSTEP');
 const haze=N.emit([.0028,.033,.047],N.map(z,-29,7,.21,1));
 N.put(out,0,N.mixs(edge,out.inputs[0].links[0].from_socket,haze));
}

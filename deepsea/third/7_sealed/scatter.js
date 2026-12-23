// Integrate a soft radial profile along the camera ray. The outer hull
// only bounds the computation. The last third vanishes into the water.
import bpy from 'bpy';
import {Geo,material,toObject,TAU} from 'core.js';
import {keys} from 'motion.js';
export async function scatterLamp(parent,len,angle,strength,last){
 const s=bpy.context.scene;s['current_age']=.5;
 keys(s,'["current_age"]',[[1,0],[last,(last-1)/24]],{ease:'LINEAR'});
 const end=Math.tan(angle*Math.PI/360)*len*.98;
 const mist=material('Sounding | scattered light',N=>{
  const p=N.coord('Object'),[x,y,z]=N.sep(p);
  const d=N.add('ShaderNodeVectorTransform',{vector_type:'VECTOR',convert_from:'WORLD',convert_to:'OBJECT'},{Vector:N.geom('Incoming')}).outputs[0];
  const [dx,dy,dz]=N.sep(d);
  const k=N.max(N.plus(N.times(dx,dx),N.times(dy,dy)),.001);
  const t=N.over(N.plus(N.times(x,dx),N.times(y,dy)),k);
  const reach=N.minus(z,N.times(t,dz)),u=N.over(reach,len);
  const radial=N.over(N.abs(N.minus(N.times(dx,y),N.times(dy,x))),N.math('SQRT',k));
  const ratio=N.over(radial,N.max(.11,N.plus(.15,N.times(u,end))));
  const age=N.attr('current_age','VIEW_LAYER').fac;
  const here=N.vmath('ADD',N.geom('Position'),N.vmath('SCALE',[-.068,-.025,.167],undefined,age));
  const broad=N.noise(here,.85,5,.54).fac, fine=N.noise(here,8,3,.68).fac;
  const sn=N.plus(N.times(.74,broad),N.times(.26,fine));
  const dust=N.map(sn,.27,.72,.52,1.52,'SMOOTHSTEP');
  const edge=N.map(N.plus(ratio,N.times(.39,N.minus(broad,.48))),.085,.96,1,0,'SMOOTHERSTEP');
  const penumbra=N.times(N.map(ratio,0,.77,1,.64),edge);
  const extinction=N.times(N.exp(N.times(-2.42,u)),N.times(N.map(u,.59,.98,1,0,'SMOOTHERSTEP'),N.map(u,.002,.074)));
  const sh=N.times(N.times(N.times(penumbra,extinction),dust),N.times(strength*3.5,N.clear()));
  N.out(N.adds(N.glass0(),N.emit([1,.903,.744],sh)));
 },{blend:true,cull:true});
 const g=new Geo();
 g.surf(48,3,(u,v)=>[Math.cos(u*TAU)*(.26+v*end*1.16),Math.sin(u*TAU)*(.26+v*end*1.16),len*v],{wrapU:true});
 const o=await toObject(g,'White lamp | silt',{mats:[mist]});o.parent=parent;o.visible_shadow=false;
 o.location=[0,1,.1];o.rotation_euler=[-Math.PI/2,0,0];
}

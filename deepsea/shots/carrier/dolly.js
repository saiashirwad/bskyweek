import {dsl,V,smooth,clamp,lerp,gauss} from './core.js';
import {move,seq,shift,dive,wave} from './longwave.js';
import {light} from './sea.js';
import {keel,girth} from './whaleback.js';
import {keys} from './motion.js';
import {Vector} from 'mathutils';
const {dir}=params,{sin,cos,PI,sqrt}=Math;
await ba.session.open({path:dir+'/motion_03.blend'});
const sc=C.scene,obj=k=>D.objects.get(k),cam=sc.camera;
const T=t=>t*24/239;
const eye=t=>{
 const u=T(t),a=.45,d=230-160*(u+.72*u*(1-u)),h=-21+51*u,L=sqrt(d*d-(h-5)**2);
 return [L*sin(a)+7.3*u,L*cos(a),h];
};
const focus=t=>[-4.75+12*T(t),0,-9.3+3.8*T(t)+.57*dive(t)];
const aim=(a,b,axis='-Z')=>Vector(V.sub(b,a)).to_track_quat(axis,axis==='Y'?'Z':'Y').to_euler().toArray();
cam.animation_data_clear();move(cam,eye);move(cam,t=>aim(eye(t),focus(t)),'rotation_euler');
['eye_x','eye_y','eye_z'].forEach((k,i)=>{
 const fc=sc.animation_data.action.fcurve_ensure_for_datablock(sc,'["'+k+'"]');
 for(const p of Array.from(fc.keyframe_points))p.co[1]=eye((p.co[0]-1)/24)[i];
 fc.update();
});
const sub=obj('vessel');
const local=t=>-10.8+3.5*(t-5.5);
const station=t=>[local(t)+shift(t),37+.75*sin(.53*t)-2.7*smooth(5,8,t),-11.6+.34*(t-1.5)+1.21*sin(.61*t)+6.3*smooth(4.3,8.3,t)-1.8*smooth(7,10,t)];
const target=t=>{
 const x=local(t)+6.26+.54*cos(.51*t),rise=keel(x)+wave(x,t)+.32*dive(t),angle=1.28+.079*sin(.77*t)-.24*smooth(4.3,8.3,t);
 return [x+shift(t),1.14*girth(x)*sin(angle),rise+girth(x)*cos(angle)+.096*dive(t)];
};
sub.animation_data_clear();move(sub,station);move(sub,t=>aim(station(t),target(t),'Y'),'rotation_euler');
const white=[1,.86,.66];
const fade=t=>(1-smooth(8.08,9.45,t))*(1-.24*smooth(5,8,t));
const l=obj('Sounding light').data;
l.animation_data_clear();l.spot_size=.263;l.spot_blend=1;l.shadow_soft_size=.24;l.color=white;
keys(l,'energy',seq(t=>9700*fade(t)));
for(const [name,angle,energy] of [['Lamp | penumbra',31,6400],['Lamp | scatter',55,3400]]){
 const spot=light('SPOT',name,[0,1.1,0],{color:white,energy,size:.48,shadow:false,angle,to:[0,2.1,0],range:48,blend:1});
 spot.parent=sub;keys(spot.data,'energy',seq(t=>energy*fade(t)));
}
const b=obj('Beam Cone');b.scale=[.69,.48,.69];b.location[1]=.53;
const nt=b.data.materials[0].node_tree;nt.nodes.get('Emission').inputs[0].default_value=[...white,1];
const N=dsl(nt);const em=nt.nodes.get('Emission');
N.put(em,1,N.times(1.26,em.inputs[1].links[0].from_socket));
for(const [k,w] of [['Pale shaft',1.44],['Shallow water',2.12],['Shoulder',1.6]]){
 const l=obj(k).data;l.spot_size*=w;l.spot_blend=1;
 const fc=l.animation_data.action.fcurve_ensure_for_datablock(l,'energy');
 for(const p of Array.from(fc.keyframe_points))p.co[1]*=k==='Pale shaft'?.75:k==='Shoulder'?.64:.73;
 fc.update();
}
sc.frame_set(187);
await ba.session.save({path:dir+'/dolly.blend'});
return {eye:eye(7.75),aim:focus(7.75)};

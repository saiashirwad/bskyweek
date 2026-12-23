import {dsl,V,smooth,clamp,lerp,gauss,TAU} from './core.js';
import {light} from './sea.js';
import {keys,driftSnow} from './motion.js';
import {Vector} from 'mathutils';
import {seq,move,shift,dive,wave,shape} from './longwave.js';
import {keel,girth} from './whaleback.js';
const {sin,cos,abs,PI,sqrt,max,min}=Math,{dir,id}=params;
await ba.session.open({path:dir+'/swimback.blend'});
const sc=C.scene,cam=sc.camera,obj=k=>D.objects.get(k);
const prop=(key,fn)=>{sc[key]=.5;keys(sc,'["'+key+'"]',seq(fn,2));};
const T=t=>t*24/239;
const eye=t=>{
 const u=T(t),a=.45,d=230-115*u,h=-21+55*u,L=sqrt(d*d-(h-5)**2);
 return [L*sin(a),L*cos(a),h];
};
const focus=t=>[-1+.75*t-.75*5.5,0,-7.9+5.35*T(t)];
const aim=(a,b,axis='-Z')=>Vector(V.sub(b,a)).to_track_quat(axis,axis==='Y'?'Z':'Y').to_euler().toArray();
move(cam,eye);move(cam,t=>aim(eye(t),focus(t)),'rotation_euler');
['eye_x','eye_y','eye_z'].forEach((k,i)=>prop(k,t=>eye(t)[i]));
// Refraction falls off behind the city. Track clarity to the same layer through the push.
const fog=D.node_groups.get('DeepFog');
const nodeKey=(tree,node,i,fn)=>keys(tree,'nodes["'+node+'"].inputs['+i+'].default_value',seq(fn));
for(const name of ['Map Range','Map Range.003'])for(const i of [1,2]){
 const start=fog.nodes.get(name).inputs[i].default_value;
 nodeKey(fog,name,i,t=>start+54*(1-smooth(-.4,5.6,t)));
}
nodeKey(fog,'Math',1,t=>114+41*(1-smooth(-.4,5.6,t))-31*smooth(5.63,10,t));
const hyd= t=>1-.94*smooth(7.95,9.93,t);
const sub=obj('vessel');
const local=t=>-10.8+3.5*(t-5.5);
const station=t=>[local(t)+shift(t),37+.75*sin(.53*t),-11.6+.34*(t-1.5)+1.21*sin(.61*t)-1.8*smooth(7,10,t)];
const target=t=>{
 const x=local(t)+6.26+.54*cos(.51*t),rise=keel(x)+wave(x,t)+.32*dive(t),angle=1.28+.079*sin(.77*t);
 return [x+shift(t),1.14*girth(x)*sin(angle),rise+girth(x)*cos(angle)+.096*dive(t)];
};
move(sub,station);move(sub,t=>aim(station(t),target(t),'Y'),'rotation_euler');
const white=[1,.921,.765];
const sound=obj('Sounding light').data;sound.color=white;sound.spot_blend=1;sound.spot_size=.56;sound.shadow_soft_size=.89;sound.energy=17900;
const source=obj('Pale shaft');
const finLight=light('SPOT','Shallows | leading edge',[19,68,35],{color:[.42,.8,.95],energy:136000,size:11,angle:58,blend:.97,shadow:false,spec:0,to:[18,48,-26]});
const flight=t=>smooth(2.25,5.55,t)*(1-smooth(6.25,8.35,t));
const wake=t=>smooth(2.16,4.62,t)*(1-smooth(7.34,9.82,t));
const subFade=t=>1-smooth(8.08,9.45,t);
const lampFade=t=>1-smooth(9.34,10.09,t);
for(const k of ['Pale shaft','Shoulder','Shallow water','Under ice','Refraction','Shallows | leading edge','Sounding light','Glint on the hull','Cabin','Votive']){
 const l=obj(k).data,E=l.energy;
 const fn=k==='Votive'?lampFade:k==='Shallows | leading edge'?flight:['Sounding light','Cabin','Glint on the hull'].includes(k)?subFade:hyd;
 keys(l,'energy',seq(t=>E*fn(t)));
}
prop('burial',wake);prop('submerged',subFade);prop('vigil',lampFade);
const fade=(name,attr,level=1,color=null)=>{
 const m=D.materials.get(name),nt=m.node_tree,N=dsl(nt),n=nt.nodes.get('Emission'),i=n.inputs[1];
 if(color)n.inputs[0].default_value=[...color,1];
 const str=i.is_linked?i.links[0].from_socket:i.default_value;
 N.put(n,1,N.times(str,N.times(level,N.attr(attr,'VIEW_LAYER').fac)));
};
fade('Beam Cone','submerged',.73,white);
for(const k of ['Searchlights','Running lights','Filament','Bathyscaphe 5'])fade(k,'submerged',.85);
fade('Ember','vigil',1.1);fade('Scattering in silt','vigil',1.02);
fade('Sliding silt','burial',.94);fade('Silt motes','burial',.36);
for(const name of ['Spilling silt','Grains']){
 const ob=obj(name),m=ob.data,q=new Float32Array(m.vertices.length*3),d=new Float32Array(m.vertices.length*4);
 m.vertices.foreach_get('co',q);m.attributes.get('dat').data.foreach_get('color',d);
 const grains=name==='Grains';
 for(let i=0,j=0;i<q.length;i+=3,j+=4){
   const x=q[i],z=q[i+2],v=grains?smooth(0,-15,z):d[j+1],w=.14+.91*v;
   q[i]-=(grains?6.8:4.83)*w;q[i+1]+=w*(grains?4.1:2.79);
   q[i+2]-=w*(grains?9.25:7.2);
 }
 shape(ob,'Slough',q,t=>smooth(2.11,9.56,t)-.427);
}
driftSnow(obj('Seston'),{center:[55,114,1],size:[139,123,83],vel:[-.21,.04,-.11],wander:.41});
const nt=sc.world.node_tree;
for(const n of Array.from(nt.nodes))if(n.bl_idname==='ShaderNodeBackground'){
 const k=n.inputs[1].default_value;nodeKey(nt,n.name,1,t=>k*(1-.81*smooth(8.24,10.19,t)));
}
keys(sc,'view_settings.exposure',seq(t=>-1.85*smooth(8.6,10.11,t)));
sc.frame_set(133);sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;sc.eevee.taa_render_samples=16;
await ba.session.save({path:dir+'/migration.blend'});
return {ok:await ba.scene.validate({}),eye:eye(5.5),sub:station(5.5)};

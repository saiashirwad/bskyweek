import {V,TAU,lerp,smooth,clamp} from './core.js';
import {Vector} from 'mathutils';
import {aim,drift,keys,prop,vec} from './tide.js';
import {EYE} from './anatomy.js';
const {dir,id}=params;
if(params.reload)await ba.session.open({path:dir+'/lit.blend'});
const sc=C.scene,rig=D.objects.get('Cetus'),cam=sc.camera,sub=D.objects.get('vessel'),snow=D.objects.get('Marine snow');
const {PI,sin,cos,pow,abs}=Math;
const phase=f=>(f-133)*TAU/192;
const eye=[-97,155,-8];
const at=f=>{
 const t=(f-133)/24,z=3.52*(sin(phase(f)+.77)-sin(.77));
 return [t*(-9.8-.387*t),t*(36.1+.636*t),z+19*smooth(161,233,f)];
};
const roll=f=>-.092-.053*sin(phase(f));
const pitch=f=>-.018+.021*sin(phase(f))+.094*smooth(153,224,f);
const world=(p,f)=>{
 const [x,y,z]=p,cy=cos(roll(f)),sy=sin(roll(f)),cx=cos(pitch(f)),sx=sin(pitch(f)),z1=y*sx+z*cx;
 return V.add(at(f),[x*cy+z1*sy,y*cx-z*sx,-x*sy+z1*cy]);
};
const station=f=>{
 const t=(f-133)/24;
 return [-32.5-3*t-16.8*smooth(123,163,f),91+1.9*t+8*smooth(141,181,f),-7+5.9*smooth(121,145,f)-30*smooth(142,182,f)];
};
const target=f=>{
 const eye=V.add(EYE,[-1.99,1.98,.22]);
 const p=vec([-10,58,2.8],eye,smooth(109,148,f));
 const q=vec(p,[-52,31,-2],smooth(146,177,f));
 const d=V.sub(world(q,f),station(f));return V.add(station(f),V.add(d,[0,0,.159*V.len(d)]));
};
const keyPose=(o,point,f)=>{o.location=point;o.keyframe_insert('location',{frame:f});};
const keyRot=(o,rot,f)=>{o.rotation_euler=rot;o.keyframe_insert('rotation_euler',{frame:f});};
const distant=[D.objects.get('Witness 0'),D.objects.get('Witness 1')];
distant[0].scale=[.77,.77,.77];distant[1].scale=[.61,.61,.61];
const start=[[202,-59,60],[-43,-326,121]];
const near=D.objects.get('Sargassum');if(!near.data.shape_keys)drift(near);
for(let f=-3;f<=245;f+=4){
 const t=(f-133)/24;
 keyPose(rig,at(f),f);keyRot(rig,[pitch(f),roll(f),0],f);
 keyPose(sub,station(f),f);keyRot(sub,aim(station(f),target(f),'Y'),f);
 keyPose(snow,[-.67*t,-1.36*t,-.55*t],f);
 for(let i=0;i<2;i++)keyPose(distant[i],V.add(start[i],[t*(i?-3:5),t*(i?20:16),2.1*sin(phase(f)+i)]),f);
 const r=.498+.05*smooth(143,207,f),tilt=.143+.083*smooth(148,181,f)+1.21*smooth(177,244,f);
 keyRot(cam,[PI*.5+tilt,0,PI+r],f);
}
keys(cam.data.dof,'focus_distance',[[1,324],[73,219],[133,128],[169,67],[193,51],[219,26],[240,20]]);
for(const o of Array.from(D.objects)){
 if(o.type==='LIGHT'&&o.name.startsWith('Forward array'))keys(o.data,'energy',[[1,0],[80,1050],[116,17400],[130,22200],[135,24350],[145,7050],[155,2150],[171,390],[181,0]]);
}
keys(sc.view_settings,'exposure',[[1,-.78],[54,-.4],[112,0],[187,0],[203,-.29],[219,-.8],[240,-3.46]]);
const beam=D.objects.get('Beam Dive');
for(const [f,v] of [[1,1],[101,1.65],[135,1.65],[149,1.2],[159,.74],[180,.15]]){beam.scale=[1,v,1+.144*(v-1)];beam.keyframe_insert('scale',{frame:f});}
sc.frame_set(133);sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.eevee.taa_render_samples=16;
await ba.session.save({path:dir+'/scene.blend'});
return {validation:await ba.scene.validate({}),n:D.objects.length};

import {scatterLamp} from './scatter.js';
import bpy from 'bpy';
import {Vector} from 'mathutils';
import {dsl,material,Geo,V,smooth,toObject} from 'core.js';
import {light,grade,snow} from 'sea.js';
import {keys,driftSnow} from 'motion.js';
import {vessel} from 'vessel.js';
const D=bpy.data,C=bpy.context;
export const gold=[1,.48,.125],ivory=[1,.9,.71];
export function pose(ob,last,fn,cam=false){
 const L=[[],[],[]],R=[[],[],[]];let prev;
 for(let f=1;f<=last;f++){
  const [p,q]=fn((f-1)/24),d=V.sub(q,p);
  const a=cam?Vector(d).to_track_quat('-Z','Y').to_euler().toArray():[Math.atan2(d[2],Math.hypot(d[0],d[1])),0,Math.atan2(-d[0],d[1])];
  for(let i=0;i<3;i++){
   while(a[i]-prev?.[i]>Math.PI)a[i]-=Math.PI*2;
   while(a[i]-prev?.[i]<-Math.PI)a[i]+=Math.PI*2;
   L[i].push([f,p[i]]);R[i].push([f,a[i]]);
  }
  prev=a;
 }
 ob.rotation_mode='XYZ';
 for(let i=0;i<3;i++){
  keys(ob,'location',L[i],{index:i,ease:'LINEAR'});
  keys(ob,'rotation_euler',R[i],{index:i,ease:'LINEAR'});
 }
}
export function start({last,lens,eye,density=.028,water=[.007,.04,.052],bloom=.39,exposure=0,keep=[]}){
 const s=C.scene,cam=s.camera;
 s.animation_data_clear();s.frame_start=1;s.frame_end=last;s.render.fps=24;s.frame_set(1);
 for(const o of Array.from(s.objects)){
  if(o.name===cam.name||o.name==='Cliff'||keep.includes(o.name))continue;
  D.objects.remove(o,{do_unlink:true});
 }
 for(const mat of Array.from(D.materials))if(/^(Sub |Beam vessel|Silt for)/.test(mat.name))mat.name='old '+mat.name;
 const cliff=D.objects.get('Cliff');cliff.animation_data_clear();cliff.hide_render=false;
 s.render.engine='BLENDER_EEVEE';s.render.resolution_x=1920;s.render.resolution_y=804;s.render.resolution_percentage=100;
 const e=s.eevee;e.taa_render_samples=8;e.use_overscan=false;e.use_raytracing=false;e.shadow_ray_count=1;e.light_threshold=.003;
 s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=exposure;
 cam.animation_data_clear();cam.data.animation_data_clear();cam.parent=null;
 cam.data.sensor_fit='HORIZONTAL';cam.data.lens=lens;cam.data.sensor_width=36;cam.data.shift_x=cam.data.shift_y=0;
 cam.data.dof.use_dof=false;cam.data.clip_start=.1;cam.data.clip_end=630;pose(cam,last,eye,true);
 const fog=D.node_groups.get('DeepFog');fog.animation_data_clear();fog.nodes.clear();
 const N=dsl(fog),inp=N.add('NodeGroupInput'),out=N.add('NodeGroupOutput');
 const dist=N.add('ShaderNodeCameraData').outputs.get('View Distance');
 const a=N.exp(N.times(-density,N.max(N.minus(dist,6),0)));
 const z=N.sep(N.geom('Incoming'))[2],h=N.map(z,-.42,.33,1.55,.16,'SMOOTHSTEP');
 const hue=N.vmath('SCALE',water,undefined,h);
 N.put(out,'Shader',N.mixs(a,N.emit(hue,1),inp.outputs[0]));N.put(out,'Clear',a);
 s.world=bpy.data.worlds.new('Hadal water');s.world.use_nodes=true;
 const nt=s.world.node_tree;nt.nodes.clear();const W=dsl(nt);
 const up=W.map(W.sep(W.coord('Generated'))[2],-.33,.42,.16,1.55,'SMOOTHSTEP');
 W.put(W.add('ShaderNodeOutputWorld'),'Surface',W.add('ShaderNodeBackground',{}, {Color:[...water,1],Strength:up}).outputs[0]);
 cliff.data.materials.clear();cliff.data.materials.append(material('Cold basalt',M=>{
  const n=M.noise(M.coord(),.52,5,.63).fac;
  M.out(M.fog(M.bsdf({'Base Color':M.mixc(n,[.004,.015,.023],[.047,.082,.09]),Roughness:.94,Normal:M.bump(n,.4,.2)})));
 }));
 grade({bloom,bloomSize:.5,threshold:.75,vignette:.56,disperse:0,sat:1.05});
 return s;
}
export async function craft(last,aim,{power=6600,angle=39,len=18,strength=.24,scale=1}={}){
 const root=await vessel({lamp:ivory,aim:[0,1,0],angle,power,beamLen:len,beamK:0,scale});
 pose(root,last,aim);
 await scatterLamp(root,len,angle,strength,last);
 const fill=D.objects.get('Vessel glow').data;fill.energy=8.3;fill.color=ivory;
 for(const i of [0,1]){
  const spot=D.objects.get('Vessel spot '+i).data;
  spot.use_shadow=false;spot.shadow_soft_size=.23;spot.spot_blend=.79;spot.cutoff_distance=1.8*len;spot.use_custom_distance=true;
 }
 const rim=light('AREA','Port rim',[-2.1,-1.3,2.3],{to:[0,0,0],color:[.45,.88,1],size:3.3,energy:48,shadow:false});rim.parent=root;
 return root;
}
export async function silt(center,size,count){
 const o=await snow('Silt for the well',{center,size,count,r:[.004,.024],color:[.59,.81,.83],strength:.35,seed:450});
 driftSnow(o,{center,size,vel:[.085,.014,-.177],wander:.18});
}
export async function deliver(ba,params){
 const s=C.scene;s.frame_set(1);C.view_layer.update();
 const validation=await ba.scene.validate({});if(!validation.ok)throw Error(JSON.stringify(validation));
 await ba.session.save({path:params.dir+'/stage.blend'});
 return {count:s.objects.length,validation};
}

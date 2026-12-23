import {smooth} from './core.js';
const sc=C.scene,cam=sc.camera,nt=sc.world.node_tree;
const fc=cam.animation_data.action.fcurve_ensure_for_datablock(cam,'rotation_euler',{index:0});
for(const p of Array.from(fc.keyframe_points)){
 const t=(p.co[0]-1)/24;
 p.co[1]-=.093*smooth(7.95,10.04,t);
}
fc.update();
for(const n of Array.from(nt.nodes))if(n.bl_idname==='ShaderNodeBackground'){
 const f=nt.animation_data.action.fcurve_ensure_for_datablock(nt,'nodes["'+n.name+'"].inputs[1].default_value');
 for(const p of Array.from(f.keyframe_points)){
  const t=(p.co[0]-1)/24;
  p.co[1]/=1+.52*smooth(8,9,t)*(1-smooth(9.02,9.7,t));
  p.co[1]*=1+.29*smooth(8.53,9.28,t)*(1-smooth(9.32,9.93,t));
 }
 f.update();
}
sc.frame_set(217);
await ba.session.save({path:params.dir+'/descent.blend'});
return {rot:cam.rotation_euler.toArray()};

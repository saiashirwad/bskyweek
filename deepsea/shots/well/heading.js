import {visitor,bearing} from './path.js';
import {travel} from 'motion.js';
const o=D.objects.get('Descent');
for(let i=0;i<3;i++){
 const fc=o.animation_data.action.fcurve_ensure_for_datablock(o,'location',{index:i});
 for(const k of Array.from(fc.keyframe_points))k.co[1]=visitor((k.co[0]-1)/24)[i];
 fc.update();
}
travel(o,1,240,(_,f)=>{
 const d=bearing((f-1)/24);
 return [Math.asin(d[2])+Math.atan(.17),0,Math.atan2(-d[0],d[1])];
},{path:'rotation_euler',step:2});
C.scene.frame_set(1);
return o.location.toArray();

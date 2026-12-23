import {channel} from 'rig.js';
const v=D.objects.get('vessel');
const fc=v.animation_data.action.fcurve_ensure_for_datablock(v,'location',{index:2});
const keys=Array.from(fc.keyframe_points).map(p=>[p.co[0],p.co[1]-4.63*Math.max(0,1-(p.co[0]-1)/159)]);
channel(v,'location',keys,2);
for(const [o,n] of [['Ridge','The first breath'],['The long fall','Lift']]){
 const k=D.objects.get(o).data.shape_keys,path='key_blocks["'+n+'"].value';
 const f=k.animation_data.action.fcurve_ensure_for_datablock(k,path);
 for(const p of Array.from(f.keyframe_points))p.co[1]*=.78;
 f.update();
}
return keys[0];

import {pose,visitor} from './path.js';
const sc=C.scene,c=sc.camera;
const update=(o,path,fn,index=-1)=>{
 const fc=o.animation_data.action.fcurve_ensure_for_datablock(o,path,index>=0?{index}:{});
 for(const k of Array.from(fc.keyframe_points)){
  if(k.co[0]>97)continue;
  k.co[1]=fn((k.co[0]-1)/24);
 }
 fc.update();
};
for(let i=0;i<3;i++){
 update(c,'location',s=>pose(s).eye[i],i);
 update(c,'rotation_euler',s=>pose(s).rotation[i],i);
 update(D.objects.get('Descent'),'location',s=>visitor(s)[i],i);
}
for (const [path,k] of [['lens','lens'],['shift_x','dx'],['shift_y','dy']])update(c.data,path,s=>pose(s)[k]);
sc.frame_set(1);
return [c.location.toArray(),c.data.lens,D.objects.get('Descent').location.toArray()];

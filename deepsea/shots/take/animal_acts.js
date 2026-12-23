await ba.session.open({path:params.dir+'/animal_approved.blend'});
const names=[];
for(const a of Array.from(D.actions)){
 if(!a.users)continue;
 const fc=Array.from(a.layers[0].strips[0].channelbags[0].fcurves);
 const count=fc[0].keyframe_points.length;
 names.push([a.name,fc.length,count,fc[0].data_path,fc[0].keyframe_points[0].co[0],fc[0].keyframe_points[count-1].co[0]]);
}
return names;

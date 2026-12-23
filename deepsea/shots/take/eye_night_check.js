const sc=C.scene,animated=[];
function audit(label,id){
 if(!id?.animation_data)return;
 const anim=id.animation_data;
 for(const d of Array.from(anim.drivers))animated.push([label,'driver',d.data_path]);
 if(anim.action)for(const layer of Array.from(anim.action.layers))for(const strip of Array.from(layer.strips))
  for(const bag of Array.from(strip.channelbags))for(const fc of Array.from(bag.fcurves))
   if(fc.keyframe_points.length)animated.push([label,fc.data_path,fc.keyframe_points.length]);
}
for(const m of Array.from(D.materials).filter(m=>m.users)){
 audit(m.name,m);audit(m.name,m.node_tree);
}
for(const g of Array.from(D.node_groups).filter(g=>g.users&&g.bl_idname==='ShaderNodeTree'))audit(g.name,g);
audit('sky',sc.world.node_tree);
const frames=[1201,1213,1225,1228,1255,1280,1285,1310,1344,1345,1356,1401,1460,1590,1605,1645];
const coverage=[];
for(const f of frames){
 sc.frame_set(f);
 const row=['fin_strength','shaft_daylight','fin_distance','bell_return','deck_light','veil_wet'].map(key=>+sc[key].toFixed(5));
 if((f<=1228||f>=1345)&&(row[0]!==0||row[1]!==0))throw Error('Shadow outside cue');
 if((f<=1213&&row[3]!==0)||(f>=1285&&row[3]!==1))throw Error('Medusae outside cue');
 if((f<=1344||f>=1605)&&row[4]!==0)throw Error('Pilot light outside cue');
 coverage.push([f,...row]);
}
sc.frame_set(1201);C.view_layer.update();
return {animated,coverage,validation:await ba.scene.validate({})};

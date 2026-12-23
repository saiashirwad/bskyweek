import {light} from 'sea.js';
import {keys} from 'motion.js';
const sc=C.scene;
const scale=(name,mul)=>{
 const data=D.lights.get(name),fc=data.animation_data.action.fcurve_ensure_for_datablock(data,'energy');
 for(const k of Array.from(fc.keyframe_points))k.co[1]*=mul;
 fc.update();
};
scale('Cleft',1.83);scale('Zenith',1.33);scale('Waterline',2.3);
const rim=light('AREA','Sub | reflected sky',[-1.9,.25,3],{to:[0,0,0],energy:39,color:[.44,.82,.95],size:1.9,range:5.5,shadow:false});
rim.parent=D.objects.get('Descent');
keys(rim.data,'energy',[[1,4],[51,33],[193,39],[220,12],[235,0]]);
const fog=D.node_groups.get('DeepFog').nodes;
fog.get('Map Range').inputs.get('To Min').default_value=1.12;
fog.get('Map Range').inputs.get('To Max').default_value=2.49;
fog.get('Math.112').inputs[1].default_value=.11;
D.lights.get('Lamp 019').energy=21300;
D.materials.get('Warden lamp').node_tree.nodes.get('Emission').inputs.get('Strength').default_value=2.5;
for(const name of ['Lantern bell Nacre','Oral folds Nacre','Threads Nacre']){
 const n=D.materials.get(name).node_tree.nodes;
 const t=Array.from(n).find(o=>o.bl_idname==='ShaderNodeMapRange'&&Math.abs(o.inputs.get('To Max').default_value-.97)<.001);
 t.inputs.get('To Min').default_value=1.19;t.inputs.get('To Max').default_value=2.94;
}
sc.view_settings.exposure=-.06;
sc.frame_set(97);
await ba.session.save({path:params.dir+'/scene.blend'});
return {exp:sc.view_settings.exposure};

import {cuticles,epidermis,crust} from './folds4.js';
const {dir,id}=params;
await ba.session.open({path:dir+'/dolly.blend'});
for(const name of ['Scars','Barnacle colonies','Grains','Spilling silt'])D.objects.get(name).hide_render=true;
const n=cuticles();D.objects.get('Ridge').data.materials[0]=epidermis();await crust();
for(const [name,e] of [['Sounding light',1.74],['Lamp | penumbra',1.33],['Lamp | scatter',1.18]]){
 const l=D.objects.get(name).data,fc=l.animation_data.action.fcurve_ensure_for_datablock(l,'energy');
 for(const p of Array.from(fc.keyframe_points))p.co[1]*=e;fc.update();
}
C.scene.frame_set(187);
await ba.session.save({path:dir+'/body4.blend'});
return {n};

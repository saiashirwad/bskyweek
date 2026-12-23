import {pour} from './cascade.js';
import {epidermis} from './folds4.js';
import {keys} from './motion.js';
import {seq} from './longwave.js';
import {smooth} from './core.js';
const {dir}=params;
await ba.session.open({path:dir+'/body4.blend'});
D.objects.get('Ridge').data.materials[0]=epidermis();
C.scene['eddies']=.5;keys(C.scene,'["eddies"]',seq(t=>smooth(2,9.8,t)));
await pour();
for(const [name,e] of [['Sounding light',1.47],['Lamp | penumbra',1.23]]){
 const l=D.objects.get(name).data,fc=l.animation_data.action.fcurve_ensure_for_datablock(l,'energy');
 for(const p of Array.from(fc.keyframe_points))p.co[1]*=e;fc.update();
}
C.scene.frame_set(187);
await ba.session.save({path:dir+'/mud.blend'});
return {ok:true};

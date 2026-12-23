import {keys} from 'motion.js';
const sc=C.scene;
const c=sc.animation_data.action.fcurve_ensure_for_datablock(sc,'["tide_of_light"]');
c.keyframe_points.clear();
keys(sc,'["tide_of_light"]',[[1,-.04],[28,.047],[34,.094],[64,.213],[114,.403],[161,.635],[193,.815],[205,.956],[214,1.07],[264,1.07]],{ease:'LINEAR'});
sc.frame_set(217);
await ba.session.save({path:params.dir+'/waking_09.blend'});
return sc.tide_of_light;

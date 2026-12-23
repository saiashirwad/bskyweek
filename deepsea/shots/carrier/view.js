import {aim} from './tide.js';
const {dir,id,frame=133,w=960,samples=8}=params,sc=C.scene;
sc.frame_set(frame);sc.render.resolution_x=w;sc.render.resolution_y=w*9/16;sc.eevee.taa_render_samples=samples;
const f=await ba.render.frame({path:dir+'/look_'+id+'.png'});
return {ms:f.render_ms,luma:f.stats.mean_luma,clipped:f.stats.clipped_pct,frame};

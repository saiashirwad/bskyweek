import {threshold} from 'threshold.js';
await ba.session.open({path:params.dir+'/crossing.blend'});
const n=threshold(params.root),scene=C.scene;
scene.frame_set(params.frame??37);
await ba.session.save({path:params.dir+'/landing.blend'});
const pic=await ba.render.frame({path:params.dir+'/'+params.id+'.png',width:1920,height:804,samples:params.samples??12});
return [n,pic.render_ms,pic.stats.mean_luma];

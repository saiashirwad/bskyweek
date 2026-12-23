import {ridge} from './whaleback.js';
import {water,setup} from './sea.js';
await ba.session.reset({width:960,height:540,fps:24});
setup({width:960,height:540,fps:24,gi:false,samples:8});
const sc=C.scene;sc.frame_end=240;sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;
water({low:[.0006,.0015,.0021],low2:[.001,.004,.006],mid:[.003,.017,.025],high:[.006,.032,.048],top:[.01,.042,.056],
 density:.0081,start:125,ambient:.32,murk:[.54,1.37],eye:[65,152,6],
 glows:[{dir:[-.44,-.84,.39],color:[.009,.046,.052],power:14}],
 lamps:[{pos:[-86,-104,94],color:[.19,.69,.85],k:1.72,soft:49}]});
const body=await ridge();
sc.frame_set(133);
await ba.session.save({path:params.dir+'/spine.blend'});
return body.data.vertices.length;

// Rehearse in actual well space without changing the well artist's camera in the saved handoff.
import {lamplight} from './lamplight.js';
import {mount,channel,sceneKey} from './rig.js';
import {pivot,fog} from './water.js';
import {take,local,WELL_ANGLE} from './take.js';
const sc=C.scene;
if(!D.objects.get('Kingdom')){
 await ba.snapshot.save({name:'handoff'});
 const k=pivot();
 k.location=local([0,0,0]);k.rotation_euler=[0,0,-WELL_ANGLE];
 mount(k,D.objects.get('Descent'),1201,1645,0,{angle:Math.atan(.17)});
 fog([[1201,0],[1357,16],[1645,0]]);
 D.objects.get('Carrier | shadow above the rim').hide_render=true;
 for(const [name,val] of [['opal',1],['nose',9999],['surface',0],['openSea',1],['lampPower',1],['tracery',1]])sceneKey(name,[[1201,val],[1645,val]]);
 for(let j=0;j<3;j++)D.objects.get('Swimmer 00'+j).hide_render=true;
 for(const name of ['Lamp 019','Cleft','Zenith','Waterline','Refracted light','Sub | reflected sky','Sounding']){
  let l=D.lights.get(name);if(!l)continue;
  sc.frame_set(110);let e=l.energy;
  channel(l,'energy',[[1201,e],[1645,e]]);
 }
}
lamplight();
if(params.views){
 const cam=sc.camera;cam.animation_data_clear();cam.data.animation_data_clear();
 cam.rotation_euler=[0,0,-65*Math.PI/180];cam.data.lens=22.5;
}
let results=[];
for(let f of params.frames){
 sc.frame_set(params.views?(f===90?1414:f===35?1459:f):f);
 if(params.views){let d=f>1000?take((f-1)/24).sealD:f;sc.camera.location=[0,640,-408+d];sc.camera.data.dof.focus_distance=d;C.view_layer.update();}
 let r=await ba.render.frame({path:params.dir+'/eye_'+params.id+'_'+f+'.png',width:1280,height:720,samples:params.s??16});
 results.push([f,r.stats.mean_luma,r.render_ms])
}
return results;

import {descent} from './animal_descent.js';
import {shaftLook} from './shaft_look.js';
const {dir,id}=params;
await ba.session.open({path:dir+'/animal_pre_fin.blend'});
const tracks=descent(),join=await shaftLook(dir);
const times=[];
for(const [i,f] of (params.frames??[1201,1213,1225]).entries()){
 C.scene.frame_set(f);C.view_layer.update();
 const r=await ba.render.frame({path:dir+'/animal_'+(+id+i)+'.png',width:640,height:360,samples:5});
 times.push([f,r.render_ms]);
}
return {tracks,join,times};

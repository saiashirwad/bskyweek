import {passage} from './passage.js';
import {city} from './city.js';
import {placeLight,leaving} from './return.js';
import {eye,lamp,project} from './camera.js';
const {dir,root,id,moving=false}=params;
await ba.session.open({path:root+'/concepts/avenue_video.blend'});
const pair=await city();
C.scene['road_root']=root;
passage(root);
if(moving)await leaving(root);else await placeLight();
C.scene.frame_set(339);C.view_layer.update();
const check=await ba.scene.validate({});
if(!check.ok)throw Error(JSON.stringify(check));
const path=dir+(moving?'/road.blend':'/stone.blend');
await ba.session.save({path});
const still=await ba.render.frame({path:dir+'/look_'+id+'.png',width:1920,height:804,samples:16});
return {lamp:project(lamp),left:project(pair[0].center),render:still.render_ms,path,check};


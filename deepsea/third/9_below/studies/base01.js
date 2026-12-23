import {place} from 'sea_frame.js';
import {carrier,water} from 'abyss.js';
import {below} from 'fault.js';
import {grade} from 'sea.js';
import {keys} from 'motion.js';
import {proof} from 'proof.js';
await ba.session.open({path:params.dir+'/city.blend'});
const sc=C.scene;
sc.frame_end=288;sc.frame_set(217);C.view_layer.update();
for(const n of ['The long back','Water over the far slope'])D.objects.remove(D.objects.get(n),{do_unlink:true});
D.objects.remove(sc.camera,{do_unlink:true});
const cam=place([9620,-2420,2660],[0,260,-980],params.lens??36,288,[0,0,0],32000);
cam.data.clip_start=9;
sc.animation_data_clear();sc.tide_of_light=1.1;
sc.seconds=.5;keys(sc,'["seconds"]',[[1,0],[288,287/24]],{ease:'LINEAR'});
grade({bloom:params.bloom??.63,bloomSize:.67,threshold:.34,vignette:.45,disperse:0,sat:1.02});
const ship=D.objects.get('Survey vessel');ship.animation_data_clear();ship.location=[-55,232,213];ship.scale=[15,15,15];
const pane=D.objects.get('Homes | a light in every hand'),me=pane.data,co=new Float32Array(me.vertices.length*3);
me.vertices.foreach_get('co',co);
for(let i=0;i<co.length;i+=12)for(let k=0;k<3;k++){
 const m=(co[i+k]+co[i+k+6])*.5;
 for(let j=i+k;j<i+12;j+=3)co[j]=m+(co[j]-m)*(params.gain??1.72);
}
me.vertices.foreach_set('co',co);me.update();
await water(params);await carrier(params);await below(params);
return await proof(params,217);

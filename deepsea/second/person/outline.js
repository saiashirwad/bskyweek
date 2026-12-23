import {people} from './crowd.js';
import {material} from 'core.js';
import {camera,setup} from 'sea.js';
import {Vector} from 'mathutils';
await ba.session.reset({width:1920,height:804,fps:24});
setup({width:1920,height:804,fps:24,samples:12,gi:false});
const sc=C.scene,cast=people(params.root);
const w=D.worlds.new('White proof');sc.world=w;w.color=[3,3,3];w.use_nodes=true;w.node_tree.nodes.get("Background").inputs[0].default_value=[3,3,3,1];
const ink=material('Ink',N=>N.out(N.emit([0,0,0],0)));
for(const [i,theta] of [0,.81,.33].entries()){
 const {body,robe,lamp}=cast.person({name:'Outline '+i,power:0,mode:'stand',last:4});
 const pitch=[0,.11,1.23][i];body.rotation_mode='ZXY';body.rotation_euler=[pitch,0,theta];
 body.location=[(i-1)*.505,0,.226*(1-Math.cos(pitch))];
 for(const o of [robe,lamp])for(const slot of Array.from(o.material_slots)){slot.link='OBJECT';slot.material=ink;}
}
const cam=camera({from:[0,-6,.23],to:[0,0,.23],lens:110});cam.data.type='ORTHO';cam.data.ortho_scale=1.49;
sc.frame_set(1);
return (await ba.render.frame({path:params.dir+'/outline_'+params.id+'.png',width:1920,height:804,samples:12})).render_ms;

import {people} from 'crowd.js';
import {stage,prop,move} from './stage.js';
import {keys} from 'motion.js';
import {light} from 'sea.js';
await ba.session.open({path:params.dir+'/source.blend'});
const {z}=await stage(true),sc=C.scene;
const raft=D.objects.new('Bearer | drift',null);sc.collection.objects.link(raft);
const glow=[[1,.2],[41,.14],[52,.28],[61,.17],[75,.28],[85,.12],[97,.19],[112,.12],[118,.17],[121,0],[264,0],[268,1.25],[281,.95],[345,1.03],[408,.98]];
const bow=[[1,0],[289,0],[312,1],[350,0]];
prop('lamp_alive',glow);
const {body,lamp}=people(params.root).person({name:'Gift',mode:'float',lod:'near',glow,bow,power:1.37});
body.parent=raft;
const rim=light('AREA','Gift | rim',[-.48,.11,-.19],{to:[0,0,0],energy:1.1,size:.39,range:1.5,color:[1,.58,.29],shadow:false});rim.parent=raft;
keys(rim.data,'energy',[[1,1.45],[246,1.45],[273,.44],[344,.06]]);
const blue=light('AREA','Gift | cold',[.49,.24,.31],{to:[0,0,0],energy:1.5,size:.32,range:1.5,color:[.25,.64,.86],shadow:false});blue.parent=raft;
const x=params.x??.688,d=z-5.62;
move(raft,'location',[[1,.64,1.84,d+.45],[44,.61,.41,d+.26],[77,x-.02,-.268,d+.048],[97,x,-.369,d],[143,x+.008,-.367,d-.026],[192,x-.004,-.361,d+.014],[248,x+.014,-.373,d],[304,x,-.365,d+.032],[372,x+.03,-.368,d+.03],[390,x+.042,.136,d+.31],[408,x-.02,2.05,d+1.13]]);
move(raft,'rotation_euler',[[1,-.94,.01,-.07],[95,-1.138,0,-.036],[164,-1.17,.01,-.041],[216,-1.158,-.02,-.025],[302,-1.17,-.01,-.017],[375,-1.12,.03,-.015],[408,-1.32,.08,-.15]]);
keys(body,'rotation_euler',[[1,1.05],[92,1.17],[175,1.19],[244,1.15],[338,1.16],[383,.96],[408,.55]],{index:2});
// A soft return from the carried light catches the hood and forearms.
// The reflected pool follows the lamp ray across the curved wet skin.
const back=light('POINT','Gold on the hood',[-.173,.217,.343],{energy:.64,size:.09,range:.42,shadow:false,color:[1,.49,.153]});
back.parent=body;keys(back.data,'energy',glow.map(([f,v])=>[f,1.47*v]));
const cx=[],cy=[];
for(let f=310;f<=408;f+=2){
 sc.frame_set(f);C.view_layer.update();
 const m=lamp.matrix_world.toArray(),k=(z+404)/(z-m[2][3]);
 cx.push([f,m[0][3]*k]);cy.push([f,m[1][3]*k]);
}
prop('glint_x',cx);prop('glint_y',cy);
sc.frame_set(217);C.view_layer.update();
if(params.save)await ba.session.save({path:params.dir+'/gift.blend'});
return {z,body:body.matrix_world.toArray(),lamp:lamp.matrix_world.toArray(),check:await ba.scene.validate({})};

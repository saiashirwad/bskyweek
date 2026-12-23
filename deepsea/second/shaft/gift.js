import {people} from 'crowd.js';
import {stage,prop,move,surface,attr} from './stage.js';
import {keys} from 'motion.js';
import {light} from 'sea.js';
await ba.session.open({path:params.dir+'/source.blend'});
const {z}=await stage(true),sc=C.scene;
const raft=D.objects.new('Bearer | drift',null);sc.collection.objects.link(raft);
const glow=[[1,.2],[41,.14],[52,.28],[61,.17],[75,.28],[85,.12],[97,.19],[112,.12],[118,.17],[121,0],[264,0],[268,1.25],[281,.95],[345,1.03],[408,.98]];
const bow=[[1,0],[289,0],[312,1],[350,0]];
prop('lamp_alive',glow);
const {body,lamp,robe}=people(params.root).person({name:'Gift',mode:'float',lod:'near',glow,bow,power:2.23});
body.parent=raft;
robe.data.shape_keys.key_blocks.get('Float').value=params.float??.07;
const rim=light('AREA','Gift | rim',[-.48,.11,-.19],{to:[0,0,0],energy:1.1,size:.39,range:1.5,color:[1,.58,.29],shadow:false});rim.parent=raft;
keys(rim.data,'energy',[[1,1.45],[246,1.45],[273,.44],[344,.06]]);
const blue=light('AREA','Gift | cold',[.49,.24,.31],{to:[0,0,0],energy:1.5,size:.32,range:1.5,color:[.25,.64,.86],shadow:false});blue.parent=raft;
const x=params.x??.696,d=z-5.62;
move(raft,'location',[[1,.64,1.84,d+.45],[44,.61,.41,d+.26],[77,x-.02,-.268,d+.048],[97,x,-.369,d],[143,x+.008,-.367,d-.026],[192,x-.004,-.361,d+.014],[248,x+.014,-.373,d],[304,x,-.365,d+.032],[372,.718,-.368,d+.03],[390,.73,.136,d+.31],[408,.668,2.05,d+1.13]]);
move(raft,'rotation_euler',[[1,-.94,.01,-.07],[95,-1.252,0,-.036],[164,-1.287,.01,-.041],[216,-1.271,-.02,-.025],[302,-1.278,-.01,-.017],[375,-1.12,.03,-.015],[408,-1.32,.08,-.15]]);
keys(body,'rotation_euler',[[1,.8],[92,.928],[175,.937],[244,.917],[338,.913],[383,.96],[408,.55]],{index:2});
// Once lit, keep the lantern-side rim and let the back fall into silhouette.
// Reposition the bounce while the lantern is dark.
// The reflected pool follows the lamp ray across the curved wet skin.
const back=light('POINT','Gold on the hood',[-.192,.044,.365],{energy:.64,size:.09,range:.42,shadow:false,color:[1,.49,.153]});
back.parent=body;
move(back,'location',[[1,-.192,.044,.365],[121,-.192,.044,.365],[255,.096,.165,.308],[408,.096,.165,.308]]);
keys(back.data,'energy',glow.map(([f,v])=>[f,(f>=265?2.2:6.4)*v]));
const edge=light('POINT','Light under the cowl',[.017,.146,.32],{energy:0,size:.057,range:.29,shadow:false,color:[1,.59,.217]});
edge.parent=body;
keys(edge.data,'energy',[[1,0],[264,0],[269,1.42],[278,1.24],[340,1.12],[363,.95]]);
// The lamp grazes the forward folds without lighting the back of the coat.
prop('lit_hem',[[1,0],[264,0],[268,1.21],[281,1],[408,.94]]);
for(const mat of Array.from(robe.data.materials).slice(0,3)){
 surface(mat.name,(M,src)=>{
  const [x,y,h]=M.sep(M.coord()),rim=M.pow(M.facing(.5),2.5);
  const front=M.map(y,-.012,.055,0,1,'SMOOTHSTEP');
  const face=M.map(h,.04,.29,.018,.21);
  const bounce=M.plus(M.times(.013,M.map(y,.009,.092)),M.times(rim,face));
  const trim=M.times(M.times(front,attr(M,'lit_hem')),bounce);
  return M.adds(src,M.emit([1,.52,.169],trim));
 });
}
const cx=[],cy=[];
prop('gift_spill',[[1,0],[264,0],[268,1.16],[282,1],[346,1],[362,0]]);
for(let f=262;f<=408;f+=2){
 sc.frame_set(f);C.view_layer.update();
 const m=lamp.matrix_world.toArray(),k=(z+404)/(z-m[2][3]);
 cx.push([f,m[0][3]*k]);cy.push([f,m[1][3]*k]);
}
prop('glint_x',cx);prop('glint_y',cy);
sc.frame_set(217);C.view_layer.update();
if(params.save)await ba.session.save({path:params.dir+'/gift.blend'});
return {z,body:body.matrix_world.toArray(),lamp:lamp.matrix_world.toArray(),check:await ba.scene.validate({})};

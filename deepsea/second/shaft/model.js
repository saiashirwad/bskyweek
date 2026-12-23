import {people} from 'crowd.js';
import {stage,attr,obj,prop,move} from './stage.js';
import {Geo,TAU,material,toObject,dsl} from 'core.js';
import {keys} from 'motion.js';
import {light} from 'sea.js';
await ba.session.open({path:params.dir+'/source.blend'});
const {z}=await stage(true),sc=C.scene;
const raft=D.objects.new('Bearer | drift',null);sc.collection.objects.link(raft);
const glow=[[1,.2],[41,.14],[52,.28],[61,.17],[75,.28],[85,.12],[97,.19],[112,.12],[118,.17],[121,0],[264,0],[268,1.25],[281,.95],[345,1.03],[408,.98]];
const bow=[[1,0],[289,0],[312,1],[350,0]];
prop('lamp_alive',glow);
const {sin,cos,PI}=Math;
let body,lamp;
if(params.cast){
 ({body,lamp}=people(params.root).person({name:'Gift',mode:'float',lod:'near',glow,bow,power:.39}));
 body.parent=raft;
}else{
// Scale model until the shared cast arrives. Separate hood and hem motions.
const cloth=material('Shroud',N=>{
 const p=N.coord(),t=N.noise(p,113,4,.64).fac;
 const c=N.mixc(t,[.009,.016,.022],[.028,.038,.037]);
 const rim=N.times(.085,N.pow(N.facing(.5),3.2));
 N.out(N.adds(N.bsdf({'Base Color':c,Roughness:.72,Normal:N.bump(t,.12,.00056)}),N.emit([.74,.56,.32],rim)));
});
const beacon=material('Burning',N=>{
 const w=attr(N,'lamp_alive'),v=N.facing(.5);
 N.out(N.adds(N.bsdf({'Base Color':[.018,.012,.007],Roughness:.29}),N.emit([1,.53,.14],N.times(w,N.map(v,0,1,10,2.2)))));
});
body=D.objects.new('Gift',null);sc.collection.objects.link(body);body.parent=raft;
const robe=new Geo(),hood=new Geo(),orb=new Geo();
robe.surf(88,52,(u,t)=>{
 const a=u*TAU,w=.049+.036*(1-t)**2+.013*Math.exp(-(((t-.89)/.11)**2));
 const r=w*(1+.08*sin(14*a+3*t)+.047*sin(25*a-4*t)+.03*cos(11*a+t));
 return [r*cos(a)+.016*(1-t)**2,.72*r*sin(a)-.034*(1-t)**2,.352*t+.007*sin(9*a)*(1-t)**4];
},{wrapU:true});
for(const side of [-1,1]){
 robe.tube([[side*.026,0,.34],[side*.057,.004,.319],[side*.079,.021,.263],[side*.055,.077,.236],[side*.031,.1,.247]],t=>.029-.017*t,20);
 robe.sphere(side*.033,.108,.248,.014,14,8);
}
hood.surf(76,48,(u,t)=>{
 const a=u*TAU,r=.048*Math.sqrt(Math.max(0,1-(Math.max(0,(t-.61)/.39))**2))*(1+.33*(1-t)**3+.048*sin(11*a+3*t));
 return [r*cos(a),r*sin(a)+.021*t,.133*t+.018*(1-t)**2*sin(a)];
},{wrapU:true});
orb.sphere(0,0,0,.04,30,18);
const wrap=await toObject(robe,'Gift | robe',{mats:[cloth]}),head=await toObject(hood,'Gift | hood',{mats:[cloth]});lamp=await toObject(orb,'Gift | lamp',{mats:[beacon]});
for(const o of [head,wrap,lamp])o.parent=body;
head.location=[0,0,.317];lamp.location=[0,.104,.268];
keys(head,'rotation_euler',bow.map(([f,v])=>[f,-.37*v]),{index:0});
keys(wrap,'rotation_euler',[[1,.04],[94,-.022],[152,.017],[220,-.027],[320,.04],[408,.135]],{index:1});
const pilot=light('POINT','Gold in the palm',[0,.121,.289],{energy:.42,size:.046,range:.42,shadow:false,color:[1,.54,.21]});pilot.parent=body;
keys(pilot.data,'energy',glow.map(([f,v])=>[f,.39*v]));
}
const rim=light('AREA','Gift | rim',[-.48,.11,-.19],{to:[0,0,0],energy:1.1,size:.39,range:1.5,color:[1,.58,.29],shadow:false});rim.parent=raft;
keys(rim.data,'energy',[[1,1.45],[246,1.45],[273,.44],[344,.06]]);
const blue=light('AREA','Gift | cold',[.49,.24,.31],{to:[0,0,0],energy:1.5,size:.32,range:1.5,color:[.25,.64,.86],shadow:false});blue.parent=raft;
const x=params.x??.688,d=z-5.62;
move(raft,'location',[[1,.64,1.84,d+.45],[44,.61,.41,d+.26],[77,x-.02,-.268,d+.048],[97,x,-.369,d],[143,x+.008,-.367,d-.026],[192,x-.004,-.361,d+.014],[248,x+.014,-.373,d],[304,x,-.365,d+.032],[372,x+.03,-.368,d+.03],[390,x+.042,.136,d+.31],[408,x-.02,2.05,d+1.13]]);
move(raft,'rotation_euler',[[1,-.94,.01,-.07],[95,-1.138,0,-.036],[164,-1.17,.01,-.041],[216,-1.158,-.02,-.025],[302,-1.17,-.01,-.017],[375,-1.12,.03,-.015],[408,-1.32,.08,-.15]]);
keys(body,'rotation_euler',[[1,1.05],[92,1.17],[175,1.19],[244,1.15],[338,1.16],[383,.96],[408,.55]],{index:2});
// A soft return from the carried light catches the hood and forearms.
// The reflected pool follows the lamp ray across the curved wet skin.
const back=light('POINT','Gold on the hood',[-.192,.044,.365],{energy:.64,size:.09,range:.42,shadow:false,color:[1,.49,.153]});
back.parent=body;keys(back.data,'energy',glow.map(([f,v])=>[f,6.4*v]));
const cx=[],cy=[];
for(let f=310;f<=408;f+=2){
 sc.frame_set(f);C.view_layer.update();
 const m=lamp.matrix_world.toArray(),k=(z+404)/(z-m[2][3]);
 cx.push([f,m[0][3]*k]);cy.push([f,m[1][3]*k]);
}
prop('glint_x',cx);prop('glint_y',cy);
sc.frame_set(217);C.view_layer.update();
if(params.save)await ba.session.save({path:params.dir+'/gift_model.blend'});
return {z,body:body.matrix_world.toArray(),lamp:lamp.matrix_world.toArray(),check:await ba.scene.validate({})};

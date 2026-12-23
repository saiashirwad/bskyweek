import {coast} from './animal_v2coast.js';
import {tenement,litter,district} from './animal_v2stone.js';
import {sanctuary,monuments,landmarks} from './animal_v2hall.js';
import {diffuse} from './animal_v2dark.js';
import {Geo,rng,TAU,toObject,fbm,smooth,lerp,gauss,dsl} from './core.js';
import {channel,sceneKey} from './rig.js';
const {dir,detail=false}=params;
await ba.session.open({path:dir+'/animal_final_v1.blend'});
const sc=C.scene,obj=n=>D.objects.get(n),K=obj('Kingdom'),R=rng(934);
const {hypot,min,max,sin,cos,abs,sqrt,PI}=Math;
const mats=['Drowned ashlar','Marl','Interior | buried rooms','Silt | wet basalt','Folded slate'].map(n=>D.materials.get(n));
// Diffuse stone takes a little cool light from the water on exposed edges.
for(let i=0;i<=1;i++){
 const m=mats[i].copy();m.name='Sanctuary | '+(i?'shale':'sandstone');mats[i]=m;
 const nt=m.node_tree,N=dsl(nt),node=nt.nodes.get('Diffuse BSDF'),col=node.inputs[0].links[0].from_socket;
 const up=N.map(N.sep(N.geom('Normal'))[2],-.1,.81,0,1,'SMOOTHSTEP');
 const patina=N.noise(N.coord('Object'),.32,3,.57).fac;
 const diffuse=N.vmath('SCALE',col,undefined,N.minus(.98,N.times(.63,up)));
 N.put(node,0,diffuse);
 const sky=N.times(N.map(patina,.13,.83,.37,1),N.plus(.41,N.times(.59,up)));
 const group=nt.nodes.get('Group');
 N.put(group,0,N.adds(node.outputs[0],N.emit([.0029,.0086,.0107],sky)));
}
const stats=[];
const visible=(o,a,b)=>{
 const k=channel(o,'hide_render',[[301,1],[a-1,1],[a,0],[b,0],[b+1,1]]);
 for(const pt of Array.from(k.keyframe_points))pt.interpolation='CONSTANT';
};
async function place(g,n,type='town'){
 if(!g.n)return;
 // Leave the original coping and shaft untouched.
 for(let i=0;i<g.p.length;i+=3){
  const x=g.p[i],y=g.p[i+1]-640,r=hypot(x,y);
  if(r<167.5){g.p[i]*=167.5/r;g.p[i+1]=640+y*167.5/r;}
 }
 const o=await toObject(g,n,{mats,smooth:type==='bank'});o.parent=K;
 visible(o,470,792);
 channel(o,'visible_shadow',[[301,1],[768,1],[769,0]]);
 // Reveal the depth behind the silhouette as the camera crests the avenue.
 if(type==='gate'){
  channel(o,'scale',[[301,.01],[469,.01],[491,.34],[513,.89],[536,1]],1);
  channel(o,'scale',[[301,.004],[469,.004],[484,.29],[507,.87],[531,1]],2);
  channel(o,'location',[[301,411.84],[469,411.84],[491,274.56],[513,45.76],[536,0]],1);
 }else channel(o,'location',[[301,-95],[469,-95],[478,-41],[495,-6],[516,0]],2);
 let near=1e6,zmax=-1e3;
 for(let i=0;i<g.p.length;i+=3){
  near=min(near,hypot(g.p[i],g.p[i+1]-640));zmax=max(zmax,g.p[i+2]);
 }
 stats.push([n,g.n,near,zmax]);
}
const g=new Geo(),u=new Geo(),bank=new Geo(),street=new Geo();
const graft=new Geo();
sanctuary(g,graft);
await place(graft,'Burial | overgrown capitals','bank');
await place(g,'Basilica | vaulted body','gate');
const edge=coast(obj('Ridge'),K['units_per_carrier']);
const land=(x,y)=>{
 const d=hypot(x,y-640),a=Math.atan2(y-640,x),p=fbm(x*.021,y*.023,16,4);
 const dist=d+9*p+5*sin(5*a)+3*cos(14*a);
 const outer=dist-17*sin(a)-16*sin(3*a);
 const fold=gauss(dist-223,24)*12+gauss(dist-252,16)*12+gauss(dist-273,10)*7;
 const apron=smooth(-.3,-.73,cos(a))*smooth(219,266,d);
 const ridges=18*gauss(dist-281-12*cos(7*a),20)+14*gauss(dist-304-19*sin(4*a),15);
 const base=-2+7*p+fold+apron*.37*ridges-44*smooth(233,325,outer)-102*smooth(302,383,outer)+2*fbm(.11*x,.12*y,31,3);
 return lerp(base,edge(x,y,d,a,base),smooth(-.12,-.68,cos(a)));
};
bank.mat=4;
bank.surf(388,84,(a,b)=>{
 const t=a*TAU,d=171+238*b,x=d*cos(t),y=640+d*sin(t);
 return [x,y,land(x,y)-23*smooth(196,171,d)-87*smooth(333,409,d),17-y/20,-x/20,.32,.44];
},{wrapU:true,flip:true});
await place(bank,'Burial | folded apron','bank');
// Houses share party walls. Wide gaps reserve the processional streets.
const major=new Geo();
monuments(major,land);
await place(major,'Wards | halls, observatories and aqueduct');
function house(x,y,z,t,w,l,h){
 if(landmarks.some(([a,b,t,w,l])=>hypot((a-x),(b-y))<.52*l+5))return;
 count++;
 u.push(Geo.trs([x,y,z],[R.gauss()*.04,R.gauss()*.042,t]));
 u.mat=0;u.box(0,0,-22,w,l,43,{taper:.93});
 u.mat=2;u.box(0,0,-.83,w*.92,l*.92,1);
 for(let j=0;j<4;j++){
  const a=j%2?l:w,b=j%2?w:l,v=R.range(.31,1.13)*h;
  u.push(Geo.trs([0,0,0],[0,0,PI*j/2]));
  u.mat=R()<.33?1:0;
  tenement(u,a,b,v,j);
  u.pop();
 }
 litter(u,w,l);u.pop();
}
let count=0;
for(let i=0;i<65;i++){
 if(i%5===0||i%13===6)continue;
 const a=TAU*(i+.52)/65;
 for(let j=0;j<6;j++){
  const d=179+22*j+(j>1?7:0)+R.range(-1,1.2),t=a+.003*R.gauss()+.007*j;
  const x=d*cos(t),y=640+d*sin(t);
  if(y<495&&abs(x)<206||y<400||R()<[.04,.09,.08,.16,.31,.54][j])continue;
  const z=land(x,y),h=R.range(10,36)*(j>3?.81:1)*(i%7===2?1.45:1);
  house(x,y,z,t-PI/2,d*TAU/65*.88,R.range(17,21),h);
 }
}
for(const s of [-1,1])for(let i=0;i<7;i++)for(let j=0;j<21;j++){
 const x=s*(75+21*i+R.gauss()*3),y=-94+23*j+R.gauss()*2;
 if(R()<.27+.15*cos(.03*y+.06*x)||j%8===2||i===2)continue;
 house(x,y,18*smooth(51,142,abs(x))-31*smooth(167,225,abs(x)),R.gauss()*.12,R.range(15,20),R.range(15,22),R.range(8,28));
}
await place(u,'Wards | tenements');
district(street,land);await place(street,'Wards | causeways and tumbled stone');
// Lower the round keeps under the ground in the new district only.
const keep=obj('Outer wards | broken keeps'),mesh=keep.data,p=new Float32Array(3*mesh.vertices.length);
mesh.vertices.foreach_get('co',p);
for(let i=0;i<p.length;i+=3)if(hypot(p[i],p[i+1]-640)<260)p[i+2]-=92;
keep.shape_key_add({name:'Rest'});const bury=keep.shape_key_add({name:'Buried'});bury.data.foreach_set('co',p);mesh.update();
channel(mesh.shape_keys,'key_blocks["Buried"].value',[[301,0],[469,0],[537,1],[775,1]]);
const towers=obj('Broken towers'),tm=towers.data,raw=new Float32Array(3*tm.vertices.length);
tm.shape_keys.key_blocks.get('Rest').data.foreach_get('co',raw);
for(const [a,b] of [[4707,14641],[47045,47653]])for(let i=a;i<b;i++)raw[i*3+2]-=4.42;
const palisade=towers.shape_key_add({name:'Retired keeps',from_mix:false});
palisade.data.foreach_set('co',raw);tm.update();
channel(tm.shape_keys,'key_blocks["Retired keeps"].value',[[301,0],[469,0],[537,1],[775,1]]);
// The near keep is visible against the sky during the pullback. Its jagged crown is
// lost against the apse as the view rises and the last surviving gate pier takes over.
tm.shape_keys.key_blocks.get('Rest').data.foreach_get('co',raw);
for(let j=14641;j<18085;j++)raw[3*j+2]-=4.95;
const west=towers.shape_key_add({name:'West gallery',from_mix:false});
west.data.foreach_set('co',raw);tm.update();
channel(tm.shape_keys,'key_blocks["West gallery"].value',[[301,0],[554,0],[590,.13],[630,.49],[675,.93],[701,1]]);
diffuse();
// Maintain exact bookends, including interpolated values at the two cut frames.
const haze=obj('Haze | Shaft'),l=obj('Well | light in the throat');
function splice(o,path,index,rows){
 const fc=o.animation_data.action.fcurve_ensure_for_datablock(o,path,index<0?{}:{index});
 const old=Array.from(fc.keyframe_points).map(pt=>[pt.co[0],pt.co[1]]);
 const out=[...old.filter(([f])=>f<469),[469,fc.evaluate(469)],...rows,[769,fc.evaluate(769)],...old.filter(([f])=>f>769)];
 channel(o,path,out,index);
}
splice(l,'location',2,[[530,-116],[602,-142],[654,-169],[725,-199],[752,-168]]);
splice(l.data,'energy',-1,[[502,1050],[541,4090],[601,6880],[650,9170],[695,8130],[733,4900],[757,1230]]);
splice(haze,'location',2,[[525,-81],[610,-109],[653,-141],[722,-198],[751,-171]]);
splice(sc,'["throat"]',-1,[[500,.59],[541,2.3],[593,3.6],[640,5.6],[698,5.68],[735,3.45],[754,1.24]]);
sceneKey('pale_water',[[301,0],[493,0],[563,.09],[620,.61],[670,1],[696,.86],[734,0]]);
const nt=sc.world.node_tree,N=dsl(nt);let bg=0;
for(const n of Array.from(nt.nodes))if(n.bl_idname==='ShaderNodeBackground'&&n.inputs[1].default_value>.8){
 const old=n.inputs[0].links[0].from_socket;
 N.put(n,0,N.vmath('ADD',old,N.vmath('SCALE',[.008,.044,.052],undefined,N.times(N.attr('pale_water','VIEW_LAYER').fac,N.map(N.sep(N.coord('Window'))[1],.48,.81,0,1,'SMOOTHSTEP')))));bg++;
}
sc.frame_set(613);C.view_layer.update();
const validation=await ba.scene.validate({});
sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+(detail?'/animal_final.blend':'/animal_block.blend')});
return {count,bg,stats,validation};

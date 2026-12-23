import {people} from 'crowd.js';
import {homes} from 'families.js';
import {stage,attr,obj,prop,move} from './stage.js';
import {Geo,TAU,material,toObject,dsl,rng,scatter,library,smooth} from 'core.js';
import {bay} from 'ruins.js';
import {light} from 'sea.js';
import {keys} from 'motion.js';
await ba.session.open({path:params.dir+'/source.blend'});
const {z}=await stage(false),sc=C.scene,R=rng(9519);
const {cos,sin,PI,max,min,hypot,floor}=Math;
const pitch=15.5,rad=h=>152-90*Math.min(1,-h/400)**.82;
const pos=(a,r,h)=>[r*cos(a),r*sin(a),h];
const gold=[1,.455,.118],cold=[.025,.081,.099];
prop('last_ring',[[1,0],[85,0],[121,.235],[181,.66],[208,.831],[217,1],[264,1]]);
const warmth=(N,h,lag=0)=>{
 const q=N.floor(N.over(N.plus(h,410),pitch));
 const u=N.plus(N.times(q,1/17.1),lag);
 return N.map(N.minus(attr(N,'last_ring'),u),-.013,.035,1,0,'SMOOTHSTEP');
};
function marble(N){
 const n=N.noise(N.geom('Position'),.51,5,.61).fac;
 const c=N.mixc(n,[.007,.014,.02],[.088,.115,.123]);
 const upward=N.map(N.sep(N.geom('Normal'))[2],-.15,.93,.28,1);
 const h=N.sep(N.geom('Position'))[2],v=N.map(h,-397,-145,.33,1);
 const blue=N.times(N.times(N.map(n,.26,.72,.046,.284),upward),v);
 const warmthK=N.times(warmth(N,h),N.times(upward,N.map(n,.29,.81,.001,.021)));
 const surface=N.bsdf({'Base Color':c,Roughness:.63,'Specular IOR Level':.28,Normal:N.bump(n,.38,.12)});
 const rim=N.times(N.map(h,-303,-402,0,.021),attr(N,'life'));
 const light=N.adds(N.emit(cold,blue),N.emit([1,.43,.163],N.plus(warmthK,N.times(rim,N.plus(.32,n)))));
 const w=N.map(h,-389,-117,.06,1);
 const murk=N.noise(N.geom('Position'),.019,3,.61,.3).fac;
 const veil=N.emit([.009,.061,.087],N.times(w,N.map(murk,.2,.81,.021,.103)));
 return N.adds(N.adds(surface,light),veil);
}
const block=material('Basalt before the silt',N=>N.out(marble(N)));
const arches=material('Houses of the spiral',N=>{
 const d=N.dat(),h=N.sep(N.geom('Position'))[2],tint=N.attr('tint','INSTANCER').fac;
 const on=warmth(N,h,N.map(tint,0,1,-.018,.007));
 const room=N.gt(d.d,.78),jamb=N.map(d.d,.32,.54,0,.057);
 const shape=N.mixc(N.map(tint,.3,.87),[.92,.252,.046],[1,.65,.233]);
 const low=N.plus(.003,N.pow(N.map(d.b,0,.69,1,0),2.67));
 const lit=N.times(N.pow(N.map(tint,.16,.989,0,.99),2.19),N.times(on,N.map(h,-410,-140,.55,1)));
 const fil=N.map(N.noise(N.geom('Position'),1.8,4,.6).fac,.27,.76,.41,1.38);
 const source=N.times(lit,N.times(fil,N.plus(N.times(room,low),N.plus(.009,jamb))));
 N.out(N.adds(marble(N),N.emit(shape,source)));
});
// Rebuild the street from the same helical centre line as the ruined shaft.
// Colonnades are intact and carry their full cornices. The near promenade
// follows the helix continuously, including the changes of storey.
const store=library('Unbroken bays'),m=new Geo();
bay(m,8.6,14.7,.74,{top:.67,fat:.66,seg:9});
await toObject(m,'City house',{mats:[arches],coll:store,sharp:35});
const houses=[],walk=new Geo(),bastion=new Geo(),shell=new Geo();
for(let j=0;j<26;j++){
 const h=-pitch*(j+1),r=rad(h),n=2*Math.round(PI*r/8.6);
 for(let k=0;k<n;k++){
  const a=(k+.5)*TAU/n;
  houses.push({p:pos(a,r,h),r:[0,0,a+PI*.5],s:[TAU*r/n/8.6,1,1],t:R()});
 }
}
scatter('Living galleries',houses,store);
shell.surf(340,67,(u,t)=>pos(u*TAU,rad(-405*t)+2.7,-405*t),{wrapU:true});
await toObject(shell,'Bedrock',{mats:[block]});
const ring=(g,h,a,b,w)=>{
 g.surf(216,3,(u,v,i,j)=>pos(TAU*u,[b,a,a,b][j],j<2?h:h-w),{wrapU:true,flip:true});
};
for(let i=1;i<=26;i++){
 const h=-i*pitch,r=rad(h);ring(walk,h,r-2.9,r+3.7,1.38);ring(walk,h+.14,r-3,r-2.67,.28);
}
const xyz=(a,offset=0)=>{const h=-a/TAU*pitch;return pos(a,rad(h)-6.2+offset,h)};
walk.surf(5200,5,(u,v,i,j)=>{
 const [x,y,z0]=xyz(u*TAU*25.45,[2.15,-1.72,-1.72,-1.57,-1.57,2.15][j]);
 return [x,y,z0+[0,0,-.42,-.45,-1.12,-1.12][j]];
},{flip:false});
for(let i=0;i<5180;i++){
 const a=TAU*i/204;
 walk.push(Geo.trs(xyz(a,-1.54),[0,0,a+PI*.5]));
 walk.box(0,0,.215,.26,.26,.46);walk.pop();
}
await toObject(walk,'Processional way',{mats:[block],smooth:false});
// Restore whole figures in mirrored niches. Share the intact stone mesh.
const statue=obj('Warden 015').data;statue.materials[0]=block;
for(const [level,n,l] of [[-372,10,3.57],[-267,12,3.86],[-165,14,4.14]]){
 for(let j=0;j<n;j++){
  const a=(j+(level===-372?0:.5))*TAU/n+PI*.5,r=rad(level)-(level===-372?15.1:19.5),p=pos(a,r,level);
  bastion.push(Geo.trs(p,[0,0,a+PI*.5],[level===-372?.79:1,1,1]));
  for(let i=0;i<5;i++)bastion.box(0,-2-i*1.35,-2.3-i*4.4,16-i*1.9,18-1.81*i,4.5);
  bastion.box(0,-1,.43,17.4,17.1,.96);
  for(let i=0;i<3;i++)bastion.box(0,0,1.15+i*.48,14-i,12-i,.5);
  bastion.pop();
  const o=D.objects.new('Guardian '+level+' '+j,statue);sc.collection.objects.link(o);
  o.location=pos(a,r,level+2.39+1.72*l);o.rotation_euler=[0,0,a+PI*.5];o.scale=[l,l,l];
 }
}
await toObject(bastion,'Balconies',{mats:[block],smooth:false});
light('AREA','Upper water',[0,0,82],{energy:390000,size:89,color:[.37,.77,.93],shadow:false});
// A .08-unit emitter inside a wider falloff of scattered light. The soft
// particles represent the water surrounding each lamp, not its solid size.
function lampMat(name,main=false){
 return material(name,N=>{
  const uv=N.dat(),p=main?N.coord():N.comb(uv.a,uv.b,0),d=N.vmath('LENGTH',p);
  const heat=N.exp(N.times(main?-3.5:-9.55,N.times(d,d)));
  const pos=N.geom('Position'),h=N.sep(pos)[2];
  const k=main?attr(N,'chosen'):N.times(warmth(N,h,-.025),N.map(N.attr('tint','INSTANCER').fac,.12,1,.09,1.45));
  const halo=N.times(k,N.times(main?1.34:.275,heat));
  const fire=N.times(k,N.times(N.map(d,.042,.069,1,0),main?22:4));
  N.out(N.adds(N.glass0(),N.emit([1,.595,.186],N.plus(fire,halo))));
 },{blend:true,shadow:false});
}
const flame=lampMat('Moving candle'),lights=library('Wick'),star=new Geo();
star.surf(1,1,(u,v)=>[3*u-1.5,3*v-1.5,0]);
for(const [i,[,,[dx,dy,dz]]] of homes.entries()){
 const g=new Geo();
 const v=(x,y)=>g.vert(dx+x,dy+y,dz+.038,x,y);
 g.face(v(-1,-1),v(1,-1),v(1,1),v(-1,1));
 const lamp=await toObject(g,'Street | lamp '+i,{mats:[flame],coll:lights});lamp.visible_shadow=false;
}
let total=0,visible=0;
{
 // Both the geometry and its thin water halo use the very same animated
 // points. Each person walks the measured length of the helical path.
 const cast=people(params.root),path=Array.from({length:5281},(_,k)=>xyz(TAU*(25-k/240)));
 total=params.total??20700;
 // Crowd density varies continuously. A group occasionally breaks to let a
 // family through, leaving a short interval across the width of the walk.
 const items=[],crowd=rng(7774);
 let length=0,head=0;
 const distance=[0];
 for(let i=1;i<path.length;i++){
  length+=Math.hypot(...path[i].map((x,k)=>x-path[i-1][k]));
  distance.push(length);
 }
 for(let n=0;n<total;n++){
  const pause=crowd()<.002?crowd.range(2,5):0;
  const density=.55+.22*cos(head*.124+.63*sin(head*.035))+.12*sin(head*.013)+.21*sin(head*.278);
  head+=pause+crowd.range(.155,.42+1.19*density);
  let side=crowd.range(-1.7,1.45);
  if(n&&Math.abs(items[n-1].x-side)<.35&&head-items[n-1].s<.41)side+=side>0?-.42:.42;
  items.push({s:head,x:side,i:crowd.int(0,7)});
 }
 for(const q of items)q.s=3+(length-7)*q.s/head;
 
 // Keep family groups with room for the full walk, glow and street width.
 let i=0;
 const shown=items.filter(q=>{
  while(distance[i+1]<q.s)i++;
  const [x,y,h]=path[i],w=(z-h)*18/23.5;
  return Math.abs(x)<w+9&&Math.abs(y)<w*804/1920+9;
 });
 visible=shown.length;
 const march=cast.procession({name:'Exodus',path,items:shown,speed:.30,width:2.94,seed:491,step:24,phases:8,lights:0});
 const mats=Array.from(cast.source('far').data.materials);
 for(const ob of Array.from(D.collections.get('Exodus | families').objects)){
  for(let j=0;j<mats.length;j++)ob.data.materials[j]=mats[j];
 }
 const halo=march.copy();sc.collection.objects.link(halo);halo.name='Water around the lamps';halo.visible_shadow=false;
 const mod=halo.modifiers.get('Scatter');mod.node_group=mod.node_group.copy();
 const ci=Array.from(mod.node_group.nodes).find(n=>n.bl_idname==='GeometryNodeCollectionInfo');
 ci.inputs.get('Collection').default_value=lights;
 for(const mat of mats){
  const tree=mat.node_tree,M=dsl(tree);
  const main=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeBsdfPrincipled');
  if(!main||!main.inputs.get('Emission Strength').is_linked)continue;
  const old=main.inputs.get('Emission Strength').links[0].from_socket;
  M.put(main,'Emission Strength',M.times(old,warmth(M,M.sep(M.geom('Position'))[2],-.025)));
 }
}
prop('chosen',[[1,.85],[88,.85],[99,2.37],[144,2.76],[248,2.3],[264,1.57]]);
const one=await toObject(star,'The last lamp',{mats:[lampMat('Alone',true)]});one.visible_shadow=false;
const chosen=D.objects.new('Homeward',null);sc.collection.objects.link(chosen);
one.parent=chosen;one.scale=[1.71,1.71,1];one.location=[0,0,.285];
move(chosen,'location',[[1,58.1,1.18,-387.5],[97,58.1,0,-387.5],[135,51,0,-388],[174,38.5,0,-389.3],[193,32,-1.1,-390],[253,12,-4,-394],[264,11,-4,-395]]);
{
 const traveler=people(params.root).person({name:'The one',mode:'float',lod:'middle',glow:.34,power:.2});
 traveler.body.parent=chosen;
 move(traveler.body,'rotation_euler',[[1,0,0,PI],[97,0,0,PI],[144,-.86,0,PI/2],[264,-1.05,0,PI/2]]);
}
sc.frame_set(121);C.view_layer.update();
if(params.save)await ba.session.save({path:params.dir+'/stream.blend'});
return {z,houses:houses.length,total,visible,check:await ba.scene.validate({})};

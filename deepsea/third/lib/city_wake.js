// The King's city. All distances are in Kingdom coordinates.
// Each cut pane stores its time of arrival, glass colour and flux in "dat".
// A single float on the scene advances the front. No simulations or handlers.
import bpy from 'bpy';
import {Geo,rng,clamp,noise3,TAU,material,toObject,smooth,V} from 'core.js';
import {keys} from 'motion.js';
const {sin,cos,abs,hypot,max,min,PI}=Math;
export function current(N){return N.attr('tide_of_light','VIEW_LAYER').fac}
export function stone(name='Shale',black=false){
 return material(name,N=>{
  const P=N.geom(),[x,y,z]=N.sep(P),normal=N.geom('Normal');
  const d=N.noise(P,.017,4,.64).fac,f=N.noise(P,.117,3,.62).fac;
  const edge=N.map(N.vmath('DOT_PRODUCT',normal,[-.84,.46,.35]),-.05,.95,.03,1);
  const depth=N.map(x,445,-610,.018,1,'SMOOTHSTEP');
  const sky=N.times(N.plus(.17,N.times(edge,.83)),N.plus(.19,d));
  const salt=N.plus(N.times(sky,N.plus(.42,f)),N.times(.19,depth));
  const cold=N.mixc(N.map(salt,0,1.26),[.00025,.001,.002],black?[.005,.022,.028]:[.011,.058,.075]);
  const axial=N.max(0,N.max(N.minus(-1,y),N.minus(y,355)));
  const run=N.plus(N.times(.00182,N.abs(x)),N.times(.00108,axial));
  const wake=N.map(N.minus(current(N),run),-.03,.13,0,1,'SMOOTHSTEP');
  const avenues=N.times(N.map(N.abs(x),72,21),N.map(axial,75,4));
  const well=N.vmath('DISTANCE',N.comb(x,y,0),[0,640,0]);
  const rim=N.times(N.map(N.abs(N.minus(well,185)),68,7),N.map(current(N),.65,.88));
  const lit=N.plus(N.plus(N.times(avenues,.86),N.times(rim,.81)),N.times(wake,N.times(N.map(d,.3,.69,.03,.46),N.map(z,-40,10))));
  const gold=N.vmath('SCALE',[.173,.057,.009],undefined,N.times(lit,N.times(N.plus(.31,f),N.map(N.sep(normal)[2],-.4,1,1,.32))));
  const distance=N.add('ShaderNodeCameraData').outputs.get('View Distance');
  const fall=N.map(distance,1640,3300,.05,1);
  const cast=N.noise(N.vmath('MULTIPLY',P,[.007,.003,.001]),1,3,.47).fac;
  const liquid=N.times(N.plus(.36,cast),N.times(fall,fall));
  const fog=N.times(liquid,black?.41:N.map(z,-124,90,.05,.88));
  const mist=N.vmath('SCALE',[.021,.089,.111],undefined,fog);
  const graze=N.map(N.vmath('DOT_PRODUCT',normal,[-.42,-.44,.82]),.12,.905,0,1,'SMOOTHSTEP');
  const streak=N.vmath('SCALE',[.005,.026,.033],undefined,N.times(graze,N.map(d,.25,.71,.13,.89)));
  N.out(N.emit(N.vmath('ADD',black?N.vmath('ADD',cold,streak):N.vmath('ADD',cold,gold),mist)));
 });
}
export async function wake({below=false,boost=1,scale=1}={}){
 const sc=bpy.context.scene;
 sc.tide_of_light=.5;
 keys(sc,'["tide_of_light"]',below?[[1,1.1],[288,1.1]]:[[1,-.04],[28,.047],[34,.094],[64,.213],[114,.403],[161,.635],[193,.815],[205,.956],[214,1.07],[264,1.07]],{ease:'LINEAR'});
 const house=stone(),g=new Geo(),h=new Geo(),R=rng(23851);
 const delay=(x,y,z)=>clamp(hypot(x/486,max(-y*.93,y-355,0)/891)+.0005*max(0,z)+.047*noise3(x/118,y/175,671)+R.range(-.028,.04),.025,1);
 const glass=material('Tide | panes',N=>{
  const d=N.dat(),w=N.map(N.minus(current(N),d.a),0,.029,0,1,'SMOOTHSTEP');
  N.out(N.mixs(N.gt(w,.001),N.glass0(),N.emit(N.mixc(d.b,[1,.244,.033],[1,.739,.355]),N.times(boost,N.times(N.times(w,d.c),N.max(N.map(N.sep(N.geom())[2],-25,48,.095,1),N.map(N.vmath("DISTANCE",N.geom(),[0,640,0]),224,170,0,1)))))));
 });
 const fog=material('Tide | scattering',N=>{
  const d=N.dat(),w=N.map(N.minus(current(N),d.a),0,.077,0,1,'SMOOTHSTEP');
  const r=N.plus(N.times(d.b,d.b),N.times(d.c,d.c)),soft=N.pow(N.max(0,N.minus(1,r)),3);
  N.out(N.adds(N.glass0(),N.emit([1,.346,.062],N.times(w,N.times(d.d,soft)))));
 },{blend:true});
 const gl=new Geo();
 function glow(x,y,z,r,t,e){
  const i=gl.n;
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])
   gl.vert(x-r*.51*v+.32*r*u,y+r*u+r*.17*v,z+r*.85*v,t,u,v,e);
  gl.face(i,i+1,i+2,i+3);
 }
 function dot(x,y,z,w,H,l,a,t,hue=R.range(.08,.94),flat=false){
  const i=g.n,dx=w*.5*cos(a),dy=w*.5*sin(a),b=flat?H*.5:0,k=flat?0:H*.5;
  const dx2=-b*sin(a),dy2=b*cos(a);
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])
   g.vert(x+u*dx+v*dx2,y+u*dy+v*dy2,z+v*k,t,hue,l);
  g.face(i,i+1,i+2,i+3);
 }
 // The street seen in shot 5 continues through two tiers of chambers.
 for(let j=0;j<9;j++)for(const s of [-1,1]){
  const y=-5.4+45*j,x=s*26.3;
  glow(x,y,30,33,-1,.181);glow(x,y,30,79,-1,.022);
  for(let k=0;k<9;k++)dot(s*29,y+k*5,5,1.9,3.5,4,0,-1,.62,true);
  for(let k=-6;k<=6;k++)dot(x+.18*k,y,29+k*.48,5.9*Math.sqrt(1-(k/6.5)**2),.68,27,1.29,-1,.69);
 }
 for(let s of [-1,1])for(let i=0;i<87;i++){
  const y=i*5.2-42;
  dot(s*10,y,8,1.1,3.6,2.2,0,-1,.41,true);
 }
 // Annular windows on the inside of the shaft. A few dark spans break the circle.
 for(const [r,z,num,ht] of [[168,-98,210,16],[171,-50,210,15],[175,0,245,11],[179,39,275,8],[184,56,260,5],[205,68,307,3],[219,70,323,2]]){
  h.surf(192,1,(u,v)=>[r*cos(u*TAU),640+r*sin(u*TAU),z-51+53*v],{wrapU:true});
  for(let j=0;j<num;j++){
   const a=j*TAU/num,x=cos(a)*(r-1),y=640+sin(a)*(r-1);
   const t=.64+.19*(1+sin(a))*.5+R.range(0,.019)+.00098*(68-z);
   if(j%29<3||R()<.25||z<0&&R()<.47)continue;
   dot(x,y,z-ht*.5,1.65,ht*.65,R.range(.43,3.6)*(z<0?.51:1),a+PI/2,t,.43);
   if(z>=56)dot((r+.5)*cos(a),640+(r+.5)*sin(a),z+2.7,3.8,1.6,2.8,a+PI/2,t,.54,true);
   if(z===68&&j%9===0)glow(x,y,76,49,t,.067);
  }
 }
 // Small towns along curved tidal roads. The inner yards stay unlit.
 let towers=0;
 function drum(x,y,base,r,H,n){
  const a0=R()*TAU,light=(.15+1.54*R()**2)*(.76+.61*noise3(x*.011,y*.011,22)),hue=R.range(.03,.83);
  const sides=max(10,Math.round(r*1.36)),ti=delay(x,y,base)+R.range(-.045,.032);
  const profile=[[1.05,-40],[1,0],[.92,.69],[.96,.71],[.94,.75],[.82,.76],[.81,.92],[.92,.93],[.92,.97],[.78,.99],[.73,1.05],[.58,1.1],[.32,1.14],[0,1.16]];
  h.surf(sides,profile.length-1,(u,v,i,j)=>{
   const [rad,hi]=profile[j],a=a0+u*TAU;
   return [x+r*rad*cos(a),y+r*rad*sin(a),base+(j===0?-75:H*hi)];
  },{wrapU:true});
  const passages=R.int(3,6),brightness=R.range(.85,1.9);
  for(let j=0;j<sides;j++){
   const a=a0+TAU*(j+.5)/sides;
   if(j%passages===0||R()<.12)continue;
   const stripe=R.range(.43,1.5);
   for(let k=0;k<n;k++){
    const w=(k+.5)/n;
    if(R()>.74||w>.7&&w<.78)continue;
    const rr=(w>.75?.833:1.025-.11*w)*r;
    const t=clamp(ti+R.range(-.015,.038)+.057*w,.023,.997);
    dot(x+rr*cos(a),y+rr*sin(a),base+H*w,R.range(1.13,2.56)*scale,min(4.7,H/n*.62)*scale,light*stripe*R.range(.44,3.9),a+PI/2,t,hue+R.range(-.18,.18));
   }
   if(R()<.77)dot(x+r*.886*cos(a),y+r*.886*sin(a),base+.985*H,TAU*r*.61/sides,1.35*scale,brightness*light*1.6,a+PI/2,clamp(ti+.077,.025,.99),hue,true);
  }
  if(r>11||R()<.26)glow(x+6,y-3,base+.69*H,r*3.45,ti+.02,light*(base< -30?.002:.021));
  towers++;
 }
 for(let s of [-1,1])for(let row=0;row<10;row++){
  const span=1850,phase=R()*TAU;
  for(let i=0;i<54;i++){
   const y=-545+span*i/54+R.range(-6,6),d=y-640;
   const x=s*(35+row*33+12*sin(y*.015+phase)+R.range(-5,5));
   const r=hypot(x/381,(y-308)/975);
   if(r>.92+R.range(-.04,.035)||hypot(x,d)<242||(abs(x)<68||x>0&&x<132)&&y>-90&&y<452||R()<.13)continue;
   const height=R.range(27,64)+R.range(28,114)*max(0,noise3(x*.011,y*.011,8))*2.6;
   const H=height*(r>.81?.61:1)*(x>0?.8:1);
   const z=4-57*smooth(.58,1,r)+R.range(-7,9);
   const size=R.range(8.9,16);
   drum(x,y,z,size,H,Math.ceil(H/R.range(5.1,8.1)));
   if(H>65)drum(x+5,y+4,z+H*.86,size*.49,H*.48,6);
   for(let j=-3;j<=3;j++){
    const xx=x+s*(13+R.range(-.7,.7)),yy=y+3.05*j;
    dot(xx,yy,z+4,R.range(.7,1.5),1.8,R.range(.12,1.84),0,delay(xx,yy,z),R.range(.18,.91),true);
   }
  }
 }
 // Tapered towers at the shaft, as tall as the shell over the avenue.
 for(const [x,y,r,H] of [[-262,465,20,157],[-272,522,21,126],[-233,390,18,118],[-206,857,19,123],[175,895,16,131],[253,754,15,92],[231,422,19,104],[-160,-75,20,147],[-135,-124,16,93],[-108,1015,18,108]]){
  drum(x,y,0,r,H,Math.ceil(H/6));drum(x,y,.95*H,.58*r,H*.36,7);
 }
 for(let j=0;j<7;j++)for(let i=0;i<148;i++){
  const a=TAU*i/148,r=37+j*14,x=r*cos(a),z=78+r*sin(a);
  if(z<15||i%9===0||R()<.15)continue;
  const t=.17+j*.032+R.range(.01,.08);
  dot(x,390,z,2.1,2.7,R.range(.8,3.5),1.03,t,.45);
 }
 // The long seams of light run along arched viaducts. Their stations follow
 // the curve of the hide, leaving gaps between neighbourhoods.
 for(let side of [-1,1])for(let j=0;j<3;j++){
  const road=t=>{
   const y=-480+t*1620;
   const x=side*(104+66*j+22*sin(t*9+j)+72*smooth(213,62,abs(y-640)));
   const z=26+j*6+19*sin(t*8+1.2*j);
   return [x,y,z];
  };
  let prev=null;const J=rng(9812+side+33*j);
  for(let n=0;n<408;n++){
   const [x,y,z]=road(n/408),t=delay(x,y,z)*.72;
   if(hypot(x/386,(y-300)/957)>.87||hypot(x,y-640)<224){prev=null;continue;}
   if(prev)h.tube([prev,[x,y,z]],2.2,5);
   prev=[x,y,z];
   if(n%5===0)h.box(x,y,z-46,6,5,92);
   const broken=noise3(x*.026,y*.025,j*.5+38)<-.23||J()<.107;
   if(!broken)dot(x+J.gauss()*.41,y+J.range(-1.6,1.6),z+2.6,J.range(1.86,2.71),J.range(1.4,2.82),.78+5.08*J()**2,0,t,J.range(.18,.72),true);
   if(!broken&&J()<.14)glow(x+6,y,z+8,23,t,.024);
  }
 }
 // Isolated low outbuildings nestle in the creases at either end.
 for(let side of [-1,1])for(let j=0;j<178;j++){
  const a=j/178*PI-.5*PI,r=R.range(.825,1.115),x=side*r*377*cos(a),y=312+r*936*sin(a);
  if(R()<.38+smooth(.9,1.125,r)*.65)continue;
  const z=-14-43*r*r+R.range(-9,5),H=R.range(10,51)*(1-.7*smooth(.84,1.1,r));
  drum(x,y,z,R.range(5,12),H,Math.ceil(H/6));
 }
 for(let j=0;j<72;j++){
  const a=j*TAU/72;
  h.push(Geo.trs([0,640,0],[0,0,a]));
  h.box(174,0,-68,14,4,241,{taper:.71});
  if(j%3===0){h.box(198,0,49,36,8,55);h.box(198,0,78,39,11,2);}
  h.pop();
 }
 const panes=await toObject(g,'Homes | a light in every hand',{mats:[glass],smooth:false});
 const blocks=await toObject(h,'Homes | private courtyards',{mats:[house],smooth:false});
 const pools=await toObject(gl,'Homes | light held in the water',{mats:[fog]});
 pools.visible_shadow=panes.visible_shadow=false;
 return {towers,windows:g.fs.length};
}

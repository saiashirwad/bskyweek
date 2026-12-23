import bpy from 'bpy';
import {rng,TAU,fbm,gauss,smooth,Geo,toObject,material,dsl} from 'core.js';
import {keys} from 'motion.js';
import {lamp,roadZ} from 'camera.js';
const {sin,cos,abs,hypot,PI,max,min,sqrt}=Math;
export async function strand(){
 const D=bpy.data,R=rng(4271);
 // Re-bed the surviving flags level around the last lamp. The lowest
 // third of the glass is embedded in a windrow, its centre unchanged.
 const deck=D.objects.get('Road').data,p=new Float32Array(deck.vertices.length*3);
 deck.vertices.foreach_get('co',p);
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1],z=p[i+2];
  if(y>-51)continue;
  const loose=smooth(.5,4,abs(x));
  p[i+2]-=smooth(-51,-61,y)*(.58+.15*loose);
 }
 deck.vertices.foreach_set('co',p);deck.update();
 const dist=(x,y)=>hypot(x,y-lamp[1]);
 function bed(x,y){
  const a=dist(x,y),m=smooth(.23,3.85,a),q=smooth(2,14,abs(x)),stripe=sin(9*y+1.63*x+2*fbm(x*.47,y*.53,4,3));
  const dune=.6*fbm(.121*x,.14*y,42,4)+.08*fbm(.92*x,.61*y,18,3);
  return roadZ-.024+.038*gauss(a,.19)+m*(.19*dune+.019*stripe-.055+.063*q)+q*(.22+.62*dune)+.17*gauss(x-8.65,2.1)*gauss(y+53,4.6);
 }
 const shale=material('Furrows | manganese',N=>{
  const a=N.coord(),n=N.noise(a,.7,5,.6).fac,m=N.noise(a,18.5,4,.68).fac;
  const c=N.mixc(N.map(n,.27,.72),[.022,.046,.049],[.118,.139,.117]);
  const fleck=N.mixc(N.map(m,.28,.71),N.vmath('SCALE',c,undefined,.42),c);
  const up=N.map(N.sep(N.geom('Normal'))[2],.23,.94,.28,1);
  const s=N.add('ShaderNodeBsdfDiffuse',{}, {Color:fleck,Roughness:.83,Normal:N.bump(m,.36,.015)}).outputs[0];
  const world=N.geom('Position'),[x,y]=N.sep(world);
  const delta=N.vmath('SUBTRACT',world,lamp);
  const r=N.vmath('LENGTH',N.vmath('MULTIPLY',delta,[1,.54,1]));
  const ripple=N.sin(N.plus(N.times(114,y),N.plus(N.times(6,m),N.times(12,x))));
  const near=N.pow(N.map(r,0,.635,1,0,'SMOOTHSTEP'),1.35);
  const fire=N.times(N.attr('seed','VIEW_LAYER').fac,N.times(near,N.plus(.366,N.times(.144,ripple))));
  N.out(N.fog(N.adds(s,N.adds(N.emit([.0013,.0028,.0032],N.times(up,m)),N.emit([1,.39,.061],fire)))));
 });
 const floor=new Geo(),slabs=new Geo(),dust=new Geo();
 floor.surf(278,344,(u,v)=>{
  const q=2*u-1,y=-77+54*v**1.75,x=Math.sign(q)*27*abs(q)**1.48;
  return [x,y,bed(x,y)-.95*smooth(-59,-30,y)];
 });
 await toObject(floor,'Silt | dunes',{mats:[shale]});
 for(let j=0;j<10;j++){
  const y=-76+2.79*j;
  for(let i=-4;i<=4;i++){
   const x=2.61*i+.23*(j%2);
   if(dist(x,y)<1.48||R()<.19)continue;
   const z=bed(x,y)-.096+R.range(-.032,.021);
   slabs.push(Geo.trs([x,y,z],[R.range(-.024,.024),R.range(-.027,.034),.034*sin(i*15+j)]));
   slabs.box(0,0,0,2.54,2.71,.255,{id:R(),taper:.973});slabs.pop();
  }
 }
 await toObject(slabs,'The old way | exposed flags',{mats:[shale],smooth:false});
 // Stands of ribbon weed, each blade taking the wave later toward its tip.
 const fronds=new Geo(),phase=[];
 for(let h=0;h<68;h++){
  const side=R()<.52?1:-1,y=R.range(-68,-22),x=side*(.32+.41*R())*(y+76);
  if(abs(x)<1.71||x>0&&abs(y+50)<5)continue;
  const tall=.24+.049*(y+69)*R(),b=R()*TAU;
  for(let j=0;j<18;j++){
   const X=x+R.gauss()*.45,Y=y+R.gauss()*.54,Z=bed(X,Y)-.13;
   const w=R.range(.018,.081),len=tall*R.range(.33,1.65),s=R.range(-.44,.44),a=b+R.range(-.3,.3),f=R.range(3,8);
   fronds.surf(2,16,(u,t)=>{
    const width=w*(.17+sin(PI*t)**.61)*(u-.5),p=a+f*t*.47;
    phase.push([t,p,len]);
    return [X+t*len*(s+.24*t+.11*sin(a+f*t))+width*cos(p),Y+.29*t*t*len+width*sin(p),Z+t*len*(1-.21*t)+.26*abs(width),u,t,R(),0];
   });
  }
 }
 const weed=material('Wrack | copper green',N=>{
  const d=N.dat(),c=N.mixc(d.b,[.004,.009,.007],[.043,.081,.047]);
  const f=N.add('ShaderNodeBsdfDiffuse',{}, {Color:c,Roughness:.82}).outputs[0];
  N.out(N.fog(N.adds(f,N.emit([.003,.016,.012],N.times(d.b,.31)))));
 });
 const plants=await toObject(fronds,'Wrack | current',{mats:[weed]});plants.visible_shadow=false;
 plants.shape_key_add({name:'Stipe'});
 for(const q of [0,1]){
  const key=plants.shape_key_add({name:'Bend '+q,from_mix:false}),v=new Float32Array(fronds.p);
  for(const [i,[t,p,l]] of phase.entries()){
   v[3*i]+=.24*t*t*l*sin(q*PI/2+p-2.7*t);
   v[3*i+2]-=.042*t*t*l*sin(q*PI/2+p-.6*t);
  }
  key.data.foreach_set('co',v);key.slider_min=-1;
  keys(plants.data.shape_keys,'key_blocks["Bend '+q+'"].value',Array.from({length:36},(_,j)=>[1+12*j,sin(.34*j+q*PI/2)]),{ease:'LINEAR'});
 }
 return {weeds:fronds.n};
}

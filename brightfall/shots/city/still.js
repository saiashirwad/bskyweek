import {detail} from 'detail.js';
import {Geo,library,scatter,toObject,material,rng} from 'core.js';
import {pose} from 'field.js';
import {axes} from 'axes.js';
import {blade} from 'blade.js';
import {world,metals} from 'light.js';
import {grade} from 'lens.js';
const dir=params.root+'/shots/city/',moment=params.moment||'wave',close=moment==='close',before=moment==='before';
await ba.session.reset({width:1920,height:1080,fps:24});
const sc=C.scene; sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=params.samples||32;sc.cycles.use_denoising=true;sc.cycles.denoiser='OPENIMAGEDENOISE';sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=2;sc.cycles.transmission_bounces=4;sc.cycles.volume_bounces=1;
sc.cycles.use_adaptive_sampling=true;sc.cycles.adaptive_threshold=.025;
const cam=D.objects.new('Observer',D.cameras.new('Taking lens'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=close?38:24;cam.data.clip_end=5000;cam.rotation_euler=[Math.PI/2,0,close?.384:0];if(close)cam.location=[-10.6,39,-1.46];
world(); grade({bloom:.64,bloomSize:.66,threshold:.36,disperse:.004,vignette:.47,sat:1.06});
const [simple,intaglio,bond,scale]=metals(close),col=library('Castings');
for(let i=0;i<10;i++)await toObject(blade(i,0),'Section '+i,{mats:[simple],coll:col});
const items=[];
for(let k=0;k<axes.length;k+=9){
 const x=axes[k],y=axes[k+1],z=axes[k+2],theta=-axes[k+4],l=axes[k+5],w=axes[k+6],i=axes[k+7],t=axes[k+8];
 let q=pose(x,y,z,theta,l,w,i,0);
 q.r[1]=-theta;q.r[0]=moment==='wave'?axes[k+3]:Math.atan2(z*Math.cos(theta)-x*Math.sin(theta),y);
 items.push(q);
}
if(close){
 // Nearest tributary behind the drop follows the inflection into the gyre.
 const R=rng(902);
 for(let h=0;h<8;h++){
  let y=61+6*h;
  for(let j=-7;j<=8;j++){
   let a=-.23-.043*h, offset=R.range(-5,5), x=-9+offset-(y-38)*.36,z=-2+j*2.4+R.range(-.28,.28)+offset*Math.tan(a);
   if(R()<.49)continue;
   items.push(pose(x,y,z,a,R.range(17,24),R.range(.69,1.15),R.int(0,9),R.range(.76,1),.1));
  }
 }
}
scatter('Lines',items,col);
let hero=await toObject(before?blade(0,1):detail,'First response',{mats:[intaglio,bond,scale]});
const H=pose(-30.35,47,5.08,-.34,42,3.5,0,before?0:close?.57:1,.04);
hero.location=H.p;hero.scale=H.s;hero.rotation_euler=H.r;
const drop=[-11.48,46,before?5:close?-2.26:-5.5],gold=[1,.72,.36];
const ball=new Geo();ball.sphere(0,0,0,.297,64,40,{sz:1.117});ball.mat=1;ball.sphere(0,0,.014,.093,36,22,{sz:1.07});
ball.mat=2;
ball.tube(Array.from({length:85},(_,i)=>[.042*Math.sin(i*.14)+.006*Math.sin(i*.58),.023*Math.cos(i*.21),.18+i*.054]),t=>(close?.018:.032)*(1-t)**1.7*(1+.15*Math.sin(t*67)),10);
const pearl=await toObject(ball,'Arrival',{mats:[
 material('Meniscus',N=>N.out(N.add('ShaderNodeBsdfGlass',{}, {IOR:1.18,Roughness:.045}).outputs[0])),
 material('Core',N=>N.out(N.emit(gold,close?14:38))),
 material('Filament',N=>N.out(N.emit(gold,N.times(close?2.4:4,N.pow(N.minus(1,N.dat().b),3)))))
]});pearl.location=drop;pearl.visible_shadow=false;
let light=D.lights.new('Local scatter','POINT');light.energy=18;light.color=gold;light.shadow_soft_size=.078;light.use_custom_distance=true;light.cutoff_distance=6;
let o=D.objects.new('Luminal',light);sc.collection.objects.link(o);o.location=drop;
const mist=new Geo();mist.sphere(...drop,5.97,35,24);
await toObject(mist,'Light in suspension',{mats:[material('Suspension',N=>{
 const r=N.vmath('DISTANCE',N.geom(),drop);
 N.out(null,N.add('ShaderNodeVolumeScatter',{}, {Color:[1,.8,.58,1],Density:N.times(.075,N.pow(N.map(r,0,6,1,0),3)),Anisotropy:.19}).outputs[0]);
})]});
const R=rng(776),particles=new Geo();
if(close)for(let i=0;i<1350;i++){
 const y=R.range(41,66),z=R.range(-4.2,1.5),x=R.range(-16,-8)-(y-41)*.37;
 if(Math.cos(1.82*x+1.23*z)+Math.sin(y*.94)>.15)particles.sphere(x,y,z,R.range(.0009,.008),5,3,{sz:R.range(.55,1.56),id:R()});
}
for(let j=0;j<12000;j++){
 const y=R.range(5,195),x=R.range(-.76,.76)*y,z=R.range(-.43,.43)*y;
 if(Math.sin(x*.25+Math.cos(z*.3)*2)+R()*.97<.47)continue;
 particles.sphere(x,y,z,R.range(.003,.033)*(.25+.75*y/195),4,3,{sz:.87+R()*.65,id:R()});
}
await toObject(particles,'Silt',{mats:[material('Silt',N=>N.out(N.adds(N.bsdf({'Base Color':[.3,.21,.17],Roughness:.48}),N.emit([.65,.5,.58],N.times(.12,N.pow(N.dat().d,3))))))]});
const path=dir+'look_'+params.id+'.png';
if(params.save)await ba.session.save({path:dir+moment+'.blend'});
const frame=await ba.render.frame({path,percentage:params.pct||100});
return {render:frame.render_ms,device:frame.device,stats:frame.stats};

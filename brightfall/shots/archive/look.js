import {Geo,toObject,scatter,library,material,rng,V,noise3,pad} from 'core.js';
import {grade} from 'lens.js';
import {stratified} from 'field.js';
import {returnRecord,record,names} from 'records.js';
import {gold,white,ocean,optical} from 'optics.js';
const root=params.root+'/shots/archive/',sec=params.sec??3,late=sec>=6,close=sec===5,power=params.power??(late?3.2:.74),random=rng(7113);
await ba.session.reset({width:1920,height:1080,fps:24});
const sc=C.scene;sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=params.samples??12;
sc.cycles.use_denoising=true;sc.cycles.denoiser='OPENIMAGEDENOISE';sc.cycles.max_bounces=7;sc.cycles.transmission_bounces=6;sc.cycles.glossy_bounces=3;sc.cycles.diffuse_bounces=0;sc.cycles.sample_clamp_indirect=64;sc.cycles.blur_glossy=0;
sc.view_settings.look='AgX - Medium High Contrast';const cam=D.objects.new('Descent',D.cameras.new('Scope'));sc.collection.objects.link(cam);sc.camera=cam;
cam.location=params.eye??(close?[.094,-1.28,3.344]:late?[3.5,-17,4.35]:[1.95,-11,3.22]);cam.rotation_euler=params.rot??(close?[1.501,0,.081]:late?[1.629,0,.013]:[1.624,0,0]);cam.data.lens=params.lens??(close?25:29);cam.data.clip_end=3000;
let surf=ocean(power),sea=new Geo;sea.box(0,0,-1,4700,4700,2);await toObject(sea,'The last mirror',{mats:[surf],smooth:false});
let point=[0,0,sec===3?5.35:3.25],home=new Geo;
home.sphere(0,0,0,1,144,96,{sz:sec===3?1.088:1});
const bead=await toObject(home,'Return',{mats:[optical(true,true,power)]});bead.location=point;bead.scale=[.3,.3,.3];
const fire=(name,rgb,str)=>material(name,N=>N.out(N.emit(rgb,str)));
const mem=new Geo;returnRecord(mem,close);
let core=await toObject(mem,'Four seas',{mats:[fire('Ignition',gold,close?18:95),fire('Threads',[1,.55,.155],close?2.9:32),fire('Oxide',[1,.35,.088],close?.67:10)]});
core.location=point;core.scale=[.30,.30,.30];
const shine=D.lights.new('Prisoned light','POINT');
shine.energy=late?4:1.64;shine.color=gold;shine.shadow_soft_size=.042;shine.use_custom_distance=true;shine.cutoff_distance=6.0;
const inside=D.objects.new('Near glow',shine);sc.collection.objects.link(inside);inside.location=point;inside.visible_transmission=false;
bead.visible_shadow=false;core.visible_shadow=false;
if(sec===3){
 let trail=new Geo;trail.tube(Array.from({length:58},(_,i)=>{let t=i/57;return [.105*Math.sin(t*7)*t+.131*t,t*.1,5.58+1.43*t]}),u=>.011*(1-u)**1.75,7);
 await toObject(trail,'Wake',{mats:[material('Fading',N=>N.out(N.emit(gold,N.map(N.dat().b,0,1,12,0))))]});
}
const field=stratified(),lenslib=library('Lenses'),records=library('Stored histories'),detail=library('Near histories');
const dormant=material('Conductive filaments',N=>{
 let d=N.vmath('DISTANCE',N.geom(),[0,0,3.25]);
 let wave=late?N.map(d,params.radius??60,(params.radius??60)+15,1,0,'SMOOTHSTEP'):0;
 let col=N.mixc(N.rand(),[1,.55,.21],white);
 N.out(N.emit(col,N.plus(.024,N.times(wave,params.lit??32))));
});
for(let k=0;k<3;k++){
 let g=new Geo;
 if(k<2)g.warp=(x,y,z)=>V.mul([x,y,z],1+.015*noise3(x*2,y*2,z*2)+.004*noise3(x*5,y*5,z*5));
 g.sphere(0,0,0,1,[82,36,14][k],[48,22,10][k]);
 await toObject(g,'Fluid '+k,{mats:[optical(k<2,false,power,false,point)],coll:lenslib});
 if(k===1)await toObject(g,"Spent",{mats:[optical(true,false,power,true,point)],coll:lenslib});
}
for(let k=0;k<20;k++){
 let g=new Geo;record(g,k,false);await toObject(g,pad(k)+' '+names[k],{coll:records,mats:[dormant]});
 if(k<8){let hi=new Geo;record(hi,[3,10,8,6,17,12,5,16][k],true);await toObject(hi,pad(k)+' Relic',{coll:detail,mats:[dormant]})}
}
let far=[],near=[],vessels=[],j=0;
for(let o of field){
 let d=V.len(V.sub(o.p,cam.location.toArray())),r=o.rad/d,level=r>.015?0:r>.005?1:2;
 let lost=o.t<.124&&V.len(o.p)>13;vessels.push({...o,i:lost&&o.t<.071?3:level});
 let anchor=V.len(V.sub(o.p,[.057,-1.125,3.147]));if(lost)continue;
 let high=o.rad/anchor>.02||V.len(o.p)<5;
 let id=high?j++%8:random.int(0,19);if(high&&o.rad>4&&o.p[0]>0)id=o.p[1]>60?5:o.p[1]>45?2:4; (high?near:far).push({...o,i:id,r:[random()*6,random()*6,random()*6]});
}
scatter('Refractions',vessels,lenslib);scatter('Far recollections',far,records);scatter('Near recollections',near,detail);
const grains=[],dust=library('Suspended solids'),speck=new Geo;speck.sphere(0,0,0,1,5,4);
await toObject(speck,'Silt',{coll:dust,mats:[material('Fines',N=>N.out(N.emit(white,N.times(power,N.map(N.rand(),0,1,.055,1.31)))))]});
for(let i=0;i<14500;i++){
 let y=random.range(.9,23),p=[random.range(-15,15),y+cam.location.y,random.range(0,13)];
 if(noise3(...V.mul(p,.57))<-.03)continue;
 let r=random.range(.00065,.0044);grains.push({p,s:[r,r*.78,r*.52]});
}
scatter('Slow drift',grains,dust);
for(let m of D.materials)m.cycles.emission_sampling='NONE';
grade({bloom:params.bloom??(close?.25:late?.39:.32),bloomSize:.65,threshold:1.22,disperse:.006,sat:1.05,vignette:.53,grain:0});
if(params.save)await ba.session.save({path:root+params.save+'.blend'});
let frame=await ba.render.frame({path:root+params.out+'.png',percentage:params.percent??40});return {n:field.length,near:near.length,frame};

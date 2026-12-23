// A congregation on the rim of the closed membrane. The near figure
// stands one plinth ahead so the whole movement stays inside the ring.
import {Geo,V,TAU,rng,material,dsl,lerp,toObject,smooth,noise3} from 'core.js';
import {light} from 'sea.js';
import {keys} from 'motion.js';
import {start,craft,silt,gold,deliver} from 'dark.js';
await ba.session.open({path:params.dir+'/source.blend'});
const {cos,sin,PI,abs,min,max}=Math,R=rng(8155),z=-404,pt=(x,y,h)=>[x,y,h+z];
const file=params.root+'/third/statue/'+(params.asset??'statue_held')+'.blend';
const imported=D.libraries.load(file,{objects:['Keeper','Keeper far','Ember','Ember far']}).objects;
const src=name=>imported.find(o=>o.name===name);
const seed=src('Ember').location.toArray(),scale=2.62,rad=42.5;
const lamp=[-seed[0]*scale,rad-seed[1]*scale,seed[2]*scale];
function eye(t){
 const u=.24*t/14+.76*smooth(-.6,14.9,t);
 return [pt(-30+22*u,-17+35*u,17.5-4.92*u),pt(6.5-3.12*u,37.45,10.18+2.63*u)];
}
function gaze(t){
 const u=smooth(.38,9.63,t);
 const p=pt(19-11.35*u-1.41*smooth(9,14,t),18+11.55*u+.64*sin(t*.41),16.4-2.14*u);
 return [p,pt(17.8*(1-u)+lamp[0],lamp[1]+5.5*(1-u),lamp[2]+.74*sin(t*.87)-2*(1-u))];
}
const keep=['Abyss | fixation','Abyss | globe','Abyss | veil'];
const sc=start({last:336,lens:28,eye,water:[.007,.043,.058],density:.027,bloom:.43,exposure:-.08,keep});
const veil=D.objects.get(keep[2]),ks=veil.data.shape_keys;
for(const id of keep){const ob=D.objects.get(id);ob.animation_data_clear();ob.hide_render=false;}
ks.animation_data_clear();ks.key_blocks.get('Retract').value=0;ks.key_blocks.get('Into the fold').value=0;
const closed=material('Shut | no light',N=>{
 const n=N.noise(N.coord(),1.8,5,.6).fac;
 N.out(N.fog(N.bsdf({'Base Color':N.mixc(n,[.001,.003,.004],[.009,.014,.015]),Roughness:.57,'Specular IOR Level':.11,Normal:N.bump(n,.21,.057)})));
});
veil.data.materials.clear();veil.data.materials.append(closed);
const stone=material('Penitents | carved shale',N=>{
 const p=N.coord(),d=N.dat(),c=N.noise(p,1.11,6,.62).fac;
 const fine=N.noise(p,12.6,6,.64).fac,ao=N.times(N.map(d.a,.16,.99,.15,1),N.map(d.b,0,.92,.24,1));
 const grain=N.times(N.map(N.plus(c,fine),.64,1.24,.24,1),ao);
 const up=N.map(N.sep(N.geom('Normal'))[2],.52,.93);
 const col=N.mixc(N.times(N.times(.36,up),grain),N.mixc(grain,[.008,.012,.014],[.25,.276,.273]),[.38,.35,.28]);
 const shell=N.bsdf({'Base Color':col,Roughness:.77,'Specular IOR Level':.23,Normal:N.bump(fine,.39,.085)});
 // The inner joints catch the lamp, while the backs of the knuckles stay dark.
 const dist=N.vmath('DISTANCE',p,seed),fire=N.attr('["glow"]','OBJECT').fac;
 const inner=N.map(dist,.52,.716,.86,0,'SMOOTHSTEP');
 N.out(N.fog(N.adds(shell,N.emit([1,.33,.061],N.times(fire,inner)))));
});
const ember=material('Light | hidden',N=>{
 const strength=N.times(14,N.attr('["glow"]','OBJECT').fac);
 N.out(N.fog(N.emit([1,.475,.105],strength)));
});
const ledge=material('Penitents | platform',N=>{
 const p=N.geom('Position'),r=N.noise(p,.37,5,.63).fac,f=N.noise(p,4,5,.62).fac;
 const a=N.map(N.plus(r,f),.65,1.34);
 const c=N.mixc(a,[.004,.009,.011],[.12,.149,.14]);
 N.out(N.fog(N.bsdf({'Base Color':c,Roughness:.89,'Specular IOR Level':.19,Normal:N.bump(f,.48,.16)})));
});
const platform=new Geo();
platform.lathe([[31.5,-9],[32,-6],[33,-5.84],[33.6,-3.88],[34.1,-3.72],[34.3,-3.47],[35,-3.24],[35.18,-2.36],[37.1,-2.36],[37.4,-1.91],[37.7,-1.83],[40.5,-1.76],[41,-1.28],[42.3,-1.28],[42.5,-.41],[49,-.41],[50,-.92],[64,-1.4],[69,-1.72]],220);
for(let k=0;k<96;k++){
 const a=k*TAU/96;platform.push(Geo.trs([0,0,0],[0,0,a]));
 platform.box(0,39.79,-1.73,2.52,4.17,.55);
 if(k%4===0){
  platform.box(0,54,-.67,11.2,9,1.24);
  for(const dx of [-4.6,4.6]){
   const h=R.range(11,30);
   platform.push(Geo.trs([dx,56,-1.1],[0,R.gauss()*.015,0]));
   platform.lathe([[1.67,0],[1.67,1.2],[1.46,1.47],[1.19,1.58],[1.18,h-2],[1.46,h-.68],[1.77,h],[.001,h]],26,{mod:t=>1+.063*sin(10*t)});platform.pop();
  }
 }
 platform.pop();
}
const rays=material('Dust | seams of light',N=>{
 const d=N.dat();
 const time=N.attr('current_age','VIEW_LAYER').fac;
 const normal=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')));
 const f=N.pow(normal,4.5);
 const tremor=N.plus(.86,N.times(.14,N.sin(N.plus(N.times(time,9),N.times(d.d,63)))));
 const bright=N.attr('["glow"]','OBJECT').fac;
 const dust=N.map(N.noise(N.geom('Position'),1.25,4,.6).fac,.28,.72,.65,1.3);
 const soft=N.times(tremor,N.times(N.map(d.b,0,.1),N.pow(N.minus(1,d.b),2.35)));
 const power=N.times(N.times(N.times(f,dust),soft),N.times(d.d,N.times(bright,N.clear())));
 N.out(N.adds(N.glass0(),N.emit([1,.505,.126],power)));
},{blend:true});
const G=new Geo();
function slit(offset,dir,len,width,power){
 G.push(Geo.along(V.add(seed,offset),dir));
 G.surf(16,14,(u,v)=>{
  const w=.032+width*v*.97;
  return [cos(TAU*u)*w,sin(TAU*u)*w,v*len*.25,u,v,0,power];
 },{wrapU:true});G.pop();
}
slit([0,.53,.20],[.17,1,.48],4.1,.43,.84);
slit([-.12,.57,.19],[-.59,1,.34],6.5,.36,1.08);
slit([-.21,.55,-.047],[-.89,1,-.106],5.14,.21,.71);
slit([.21,.53,-.04],[.78,1,-.055],5.37,.29,.55);
slit([.09,.515,-.26],[.13,1,-.43],4.29,.39,.8);
slit([-.14,.52,-.26],[-.51,1,-.54],3.26,.18,.49);
const flare=await toObject(G,'Fingers | rays',{mats:[rays]});flare.visible_shadow=false;
const count=24,instances=[];
function glow(o,rows){
 o['glow']=.5;keys(o,'["glow"]',rows,{ease:'LINEAR'});
}
for(let i=0;i<count;i++){
 const near=i===0,suffix=near?'':' far',a=i*TAU/count,angle=PI-a+(near?-.07:R.gauss()*.042);
 const radius=near?rad:49.2;
 const S=near?scale:R.range(2.12,2.52);
 const x=radius*sin(a),y=radius*cos(a);
 const pivot=D.objects.new('Witness '+i,null);sc.collection.objects.link(pivot);pivot.location=pt(x,y,0);pivot.scale=[S,S,S];pivot.rotation_euler=[0,0,angle];
 const t=near?229:258+Math.round(min(i,count-i)*3.95+R()*6);
 const rows=[[1,0],[t,0],[t+4,.021],[t+9,.123],[t+18,.43],[t+28,.82],[t+40,1]];
 for(const [label,m] of [['Keeper',stone],['Ember',ember]]){
  const model=src(label+suffix);
  const o=D.objects.new('Witness '+i+' | '+label,model.data);sc.collection.objects.link(o);o.parent=pivot;
  o.location=model.location;o.rotation_euler=model.rotation_euler;o.scale=model.scale;
  if(i<2){o.data.materials.clear();o.data.materials.append(m)}
  if(label==='Ember')o.visible_shadow=false;
  glow(o,rows);
 }
 const fan=near?flare:D.objects.new('Fingers | rays '+i,flare.data);
 if(!near)sc.collection.objects.link(fan);fan.parent=pivot;fan.visible_shadow=false;glow(fan,rows.map(([f,w])=>[f,w*(near?.65:R.range(.068,.19))]));
 const spill=light('POINT','Smothered | '+i,V.add(seed,[0,.94,.11]),{energy:0,size:1.2,color:[1,.405,.093],range:10.8,shadow:false});spill.parent=pivot;
 keys(spill.data,'energy',rows.map(([f,k])=>[f,k*(near?451:173)]),{ease:'LINEAR'});
 if(near){
  const source=light('POINT','Cupped flame',seed,{energy:0,size:.53,color:[1,.41,.08],range:11,shadow:true});source.parent=pivot;
  keys(source.data,'energy',rows.map(([f,k])=>[f,k*1300]));
  const hood=light('POINT','Inside the cowl',V.add(seed,[0,.01,.84]),{energy:0,color:[1,.4,.117],size:.72,range:4.6,shadow:false});hood.parent=pivot;
  keys(hood.data,'energy',rows.map(([f,k])=>[f,k*83]));
 }
 platform.push(Geo.trs([x,y,-.034],[0,0,angle]));
 platform.lathe([[7,-2.71],[7,-1.58],[6.4,-1.48],[6.4,-.87],[6.1,-.78],[6.1,-.23],[6.01,.01],[.001,.01]],54);platform.pop();
 instances.push([i,t]);
}
const rim=await toObject(platform,'The unbroken circle',{mats:[ledge],sharp:34});rim.location=pt(0,0,0);
light('AREA','Ice | raking',pt(-12,19,32),{to:pt(0,44,10),size:18,energy:10800,color:[.33,.74,.91]});
light('AREA','Ice | behind',pt(10,54,29),{to:pt(0,40,13),size:14,energy:18000,color:[.3,.72,1]});
light('SUN','Ice | last daylight',pt(-15,9,36),{to:pt(0,31,8),energy:1.4,color:[.32,.77,.97],size:.19});
const radial=light('AREA','Receding cold rim',pt(-24,36,32),{to:pt(-9,42,11),color:[.46,.72,.9],energy:13500,size:14});keys(radial.data,'energy',[[1,13500],[110,10700],[198,1200],[226,0]]);
const root=await craft(336,gaze,{power:3340,angle:40,len:19,strength:.134,scale:.72});
for(const i of [0,1]){
 const light=D.objects.get('Vessel spot '+i).data;
 keys(light,'energy',[[1,6200],[156,4100],[229,2750],[255,1390],[300,800]]);
}
await silt(pt(0,23,12),[82,50,35],4500);
return {...await deliver(ba,params),lamp,source:seed};

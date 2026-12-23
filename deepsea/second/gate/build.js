import {march} from 'march.js';
import {TAU,Geo,rng,toObject,material,pad,dsl} from 'core.js';
import {camera,light,water,shafts,snow,haze} from 'sea.js';
import {keys,driftSnow} from 'motion.js';
import {tower,stone,blockwork} from 'ruins.js';
import {eye,floor,lens,fall,depth,top,base,run,height,positions} from 'layout.js';
if(params.resume)await ba.session.open({path:params.dir+'/source.blend'});
if(params.restore)await ba.snapshot.restore({name:'gatebase'});
else await ba.snapshot.save({name:'gatebase'});
const sc=C.scene,ob=n=>D.objects.get(n),r=sc.render,ee=sc.eevee;
const {sin,cos,PI,pow,abs,min,max}=Math;
sc.animation_data_clear();sc.frame_start=1;sc.frame_end=288;
r.resolution_x=1920;r.resolution_y=804;r.resolution_percentage=100;r.fps=24;
ee.taa_render_samples=16;ee.use_overscan=true;ee.overscan_size=4;
ee.use_raytracing=false;ee.use_fast_gi=false;ee.volumetric_tile_size='8';ee.volumetric_samples=48;ee.volumetric_end=450;
const ward=ob('Warden 000').data,far=ob('Warden 004').data;
for(const o of Array.from(sc.objects))if(!/^(Warden|Orb) [0-9]+$/.test(o.name))D.objects.remove(o,{do_unlink:true});
for(const n of ['DeepFog','DeepColor'])D.node_groups.get(n).name='Former '+n;
const cam=camera({from:eye,to:[0,0,eye[2]],lens,clip:1300});cam.data.shift_y=-fall*lens/36;
const gold=[1,.59,.23],cool=[.39,.78,.98],dim=(time)=>[[1,1],[1+24*(time-.10),1],[1+24*time,.32],[1+24*(time+.12),.025],[1+24*(time+.27),0]];
const lamps=[],S=4.1;
const spare=ob("Orb 000").copy(); spare.name="Orb 008"; sc.collection.objects.link(spare); D.materials.get("Haze").name="Former haze";
for(let j=0;j<9;j++){
 const prop='pair'+j;sc[prop]=.5;keys(sc,'["'+prop+'"]',dim(positions[j]));
 for(const sign of [-1,1]){
  const id=pad(2*(8-j)+(sign+1)/2),w=ob('Warden '+id),o=ob('Orb '+id);
  const x=33*sign,y=358-45*j,z=5.38,rot=sign*1.22;
  w.data=j<2?ward:far;w.location=[x,y,z];w.rotation_euler=[0,0,rot];w.scale=[S,S,S];
  const p=[x-sin(rot)*1.86*S,y+cos(rot)*1.86*S,z+5.62*S];
  o.animation_data_clear();o.location=p;o.scale=[S,S,S];o['glow']=.5;
  keys(o,'["glow"]',dim(positions[j]));
  const lamp=light('POINT','Palm '+id,p,{color:gold,energy:26500,size:2.3,vol:.3,range:61,shadow:j<3});
  keys(lamp.data,'energy',dim(positions[j]).map(([f,v])=>[f,v*26500]));
  if(j<2)lamps.push({pos:p,color:gold,k:.046,soft:1.5,prop});
 }
}
water({low:[.0004,.0016,.0024],low2:[.0009,.006,.009],mid:[.002,.014,.023],high:[.003,.033,.048],glows:[{dir:[0,-1,.193],color:[.01,.037,.042],power:210}],top:[.003,.038,.049],density:.0036,start:8,ambient:.9,murk:[.6,1.34],lamps,eye});
const clean=stone('Pearl | votive',{carved:true,scale:1.3,crustAmt:-1,spark:0,siltAmt:.08,pale:[.39,.415,.4],relief:blockwork({script:false})});
for(const m of [ward,far]){m.materials.clear();m.materials.append(clean)}
const orb=ob('Orb 000').data;
orb.materials.clear();orb.materials.append(material('Pearl | flame',N=>{
 const t=N.attr('["glow"]','OBJECT').fac;
 const glass=N.bsdf({'Base Color':[.019,.042,.049],Roughness:.3,'Coat Weight':.24});
 const glow=N.emit(N.mixc(N.facing(.45),[1,.8,.49],gold),N.times(t,5.8));
 N.out(N.fog(N.adds(glass,glow)));
}));
// The beds of the two banks run in exact pairs, with a shared window pattern.
const town=stone('Pearl | houses',{world:true,scale:.22,crustAmt:-1,siltAmt:.2,spark:0,extra:(N,sh,{d})=>{
 const win=N.white(N.comb(d.c,6.9,4.17)),on=N.lt(win.val,.26),a=N.attr('["rooms"]','OBJECT').fac;
 const v=N.times(a,N.times(on,N.pow(N.map(d.b,0,1,1,.06),1.5)));
 return N.mixs(N.gt(d.d,.75),sh,N.emit(gold,N.times(v,1.55)));
}});
const link=(name,data)=>{const o=D.objects.new(name,data);sc.collection.objects.link(o);return o};
const TR=rng(519),homes=[];
for(const [i,h] of [26,19,22].entries()){
 const g=new Geo();tower(g,TR,{r:[12,16,9][i],tiers:h,tierH:3.3,bays:[42,51,32][i],ruin:-1,taper:.99,id:i*3000});
 const a=await toObject(g,'Towers '+i,{mats:[town],sharp:40});homes.push(a.data);D.objects.remove(a);
}
let index=0;
for(const [x,y,k,s] of [[59,309,0,1.2],[60,255,2,1.12],[69,208,1,.97],[71,142,0,1.34],[54,115,2,1.23],[93,80,0,1.65],[52,52,1,1.13],[70,6,2,1.64],[100,-50,0,1.72],[47,-28,2,1.55],[62,-95,0,1.83],[38,-119,2,.93]]){
 const t=positions[Math.min(7,Math.floor((358-y)/45))];
 for(const sign of [-1,1]){
  const a=link('House '+pad(index++),homes[k]);a.location=[sign*x,y,-1];a.scale=[sign*s,s,s];a['rooms']=.5;keys(a,'["rooms"]',dim(t-.45));
 }
}
sc['march_seconds']=.5;keys(sc,'["march_seconds"]',[[1,0],[289,12]],{ease:'LINEAR'});
const paving=stone('Pearl | highway',{world:true,scale:1.5,crustAmt:-.6,spark:0,siltAmt:.05,pale:[.19,.23,.226]});
// Suppress the lit edge of the plaza at the limit of visibility.
{
 const tree=paving.node_tree,N=dsl(tree);
 const out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
 const s=out.inputs.get('Surface'),src=s.links[0].from_socket;
 const [x,y,z]=N.sep(N.geom('Position'));
 const fade=N.map(y,234,-90,0,1,'SMOOTHSTEP');
 const dir=N.vmath('SCALE',N.geom('Incoming'),undefined,-1);
 const sea=N.group(D.node_groups.get('DeepColor'),{Direction:dir}).outputs[0];
 const sh=N.mixs(fade,src,N.emit(sea,1));
 const fuel=N.map(y,350,-83,1,0,'SMOOTHSTEP');
 const movingY=N.plus(y,N.times(.45,N.attr('march_seconds','VIEW_LAYER').fac));
 const glow=N.times(N.times(N.map(movingY,357,339),fuel),N.pow(N.map(N.abs(x),0,10,1,0),1.6));
 const stain=N.times(N.map(N.noise(N.geom('Position'),.69,3).fac,.25,.69,.22,1.3),N.times(.16,glow));
 tree.links.remove(s.links[0]);N.put(out,'Surface',N.adds(sh,N.emit([1,.41,.09],stain)));
}
const g=new Geo();
g.box(0,80,-1.7,450,735,3.12);
for(let j=0;j<124;j++)for(let i=-3;i<=3;i++)g.box(i*3,base-2-4*j,-.21,2.99,3.991,.42);
for(const sign of [-1,1])g.box(sign*10.62,base-248,0,.33,496,.4);
const steps=885;
for(let i=0;i<steps;i++){
 const y=top-(i+.5)*run/steps,z=floor*(1-(i+1)/steps);
 g.box(0,y,z-.14,min(20.8,3.3+i*.059),run/steps+.001,.28);
}
for(let i=-4;i<=4;i++)for(let j=0;j<13;j++)g.box(i*.7,top+.27+j*.54,floor-.1,.698,.538,.2);
for(const sign of [-1,1]){
 for(let i=0;i<steps;i++){
  const y=top-(i+.5)*run/steps,z=floor*(1-(i+1)/steps),w=min(20.8,3.3+i*.059);
  g.box(sign*(w/2-.07),y,z+.012,.12,run/steps+.001,.08);
 }
}
await toObject(g,'The descent',{mats:[paving],smooth:false});
// Inward-facing shell throat. Its smallest cross section is parallel to the sensor.
const R=.48*804/1920*36/lens*depth,ring=new Geo();
ring.push(Geo.trs([0,eye[1]-depth,eye[2]-fall*depth],[PI/2,0,0]));
ring.lathe([[R,.0],[R+.002,-.09],[R+.016,-.115],[R+.036,-.12],[R+.045,-.11],[R+.05,-.088],[R+.065,-.088],[R+.078,-.1],[R+.12,-.112],[R+.15,-.14],[R+.167,-.14],[R+.17,-.125],[R+.2,-.09],[R+.28,-.065],[R+.33,-.09],[R+.36,-.12],[R+.37,-.12],[R+.38,-.1],[R+.39,-.095],[R+.45,-.12],[R+.53,-.1],[R+.55,-.01],[R+6,-.01]],512);
ring.surf(1040,54,(u,v)=>{
 const a=TAU*u,q=pow(abs(cos(13*a)),.48),rise=pow(sin(PI*v),.55),r=R+.47+v*4.3;
 const h=-.065-.56*rise*q-.027*rise*pow(abs(cos(52*a)),.4);
 return [cos(a)*r,sin(a)*r,h];
},{wrapU:true,flip:false});
ring.pop();
const rim=stone('Pearl | ribs',{world:true,scale:2.7,crustAmt:-.9,spark:0,siltAmt:0,pale:[.17,.19,.19],dark:[.065,.081,.084]});
await toObject(ring,'Inner shell',{mats:[rim],sharp:36});
light('SUN','Overhead',[0,0,55],{energy:.62,color:cool,size:.2,to:[0,-14,0]});
light('SUN','The sea',[0,0,20],{energy:.65,color:cool,size:.14,to:[0,48,0]});
light('AREA','Threshold',[0,476,40],{energy:28,color:cool,size:4,to:[0,481,35]});
light('POINT','Underside',[0,481.8,36.7],{energy:.23,color:cool,size:.36,range:4});
const gift=light('POINT','Fading light',[0,482.4,37],{energy:65,color:gold,size:.85,range:9});
keys(gift.data,'energy',[[1,65],[37,0]]);
await haze([0,189,55],[350,510,170],.00064,[.7,.93,.96],.42);
await shafts('day',{center:[0,245,150],spread:[160,270],len:184,count:10,r:[2,11],tilt:[0,.13],color:[.31,.72,.89],strength:.027});
const spec={center:[0,465,37],size:[35,40,20],count:2400,r:[.002,.012],strength:.32,color:[.54,.76,.84],keepOut:eye,keep:3};
const dust=await snow('Sea ash',spec);driftSnow(dust,{center:spec.center,size:spec.size,vel:[.001,.012,-.025],wander:.07});
const count=await march(params.root,params.proxy);
sc.frame_set(params.frame??169);
await ba.session.save({path:params.dir+(params.proxy?'/proxy.blend':'/crossing.blend')});
const pic=await ba.render.frame({path:params.dir+'/'+params.id+'.png',width:params.width??960,height:params.height??402,samples:params.samples??8});
return [count,pic.render_ms,pic.stats.mean_luma,ward.name,far.name,sc.objects.length];

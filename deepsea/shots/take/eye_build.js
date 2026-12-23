import {TAU,V,rng,noise3,fbm,smooth,clamp,lerp,Geo,toObject,material,dsl} from 'core.js';
import {light,camera} from 'sea.js';
import {keys} from 'motion.js';
const {dir,id}=params,{sin,cos,exp,abs,hypot,max,min,pow}=Math,R=rng(9843),gauss=x=>exp(-x*x);
if(params.restore)await ba.snapshot.restore({name:'well_base'});
const sc=C.scene;
if(!params.restore)await ba.snapshot.save({name:'well_base'});
for(let nm of ['Seal','Seal bezel'])D.objects.get(nm).hide_render=true;
const layer=D.objects.new('Abyss | globe',null);sc.collection.objects.link(layer);layer.location=[0,0,-408];
async function mesh(g,name,m,parent=layer){
 let o=await toObject(g,'Iris | '+name,{mats:[m]});o.parent=parent;return o
}
const pol=(a,r,h)=>[r*cos(a),r*sin(a),h];
const n=(a,m,t)=>noise3(m*cos(a),m*sin(a),t);
const inner=a=>9.2+.34*sin(19*a+.65*sin(8*a))+.29*n(a,6,0)+.14*n(a,34,0);
const dome=r=>-.00385*r*r;
const stone=material('Uvea',N=>{
 const d=N.dat(),p=N.coord(),q=N.noise(p,2.2,6,.63).fac,grain=N.noise(p,14,3).fac;
 const strand=N.times(N.map(q,.32,.7,.41,1.26),N.map(grain,.28,.65,.4,1.24));
 const tip=N.pow(N.max(d.b,0),.7);
 const depth=N.times(N.map(d.a,.05,.97,.028,1.24),strand);
 const albedo=N.mixc(d.c,[.007,.021,.023],[.092,.066,.032]);
 const fire=N.times(N.times(depth,d.d),N.plus(N.times(N.pow(N.minus(1,tip),2.7),3.2),.022));
 const col=N.mixc(N.map(d.b,0,.64,0,1),N.mixc(d.a,[.87,.135,.009],[1,.57,.154]),[.16,.59,.49]);
 N.out(N.adds(N.bsdf({'Base Color':albedo,Roughness:.48,Normal:N.bump(grain,.34,.044)}),N.emit(col,fire)));
});
function iris(a,t){
 const r=lerp(inner(a),37.4+.48*n(a,6,2),t);
 const p=a+.014*sin(t*8+2*sin(5*a))+.014*n(a,7,t*4)+.004*n(a,40,t*8)+.0016*n(a,109,t*15);
 const b=n(p,12,t*4),f=n(p,68,t*5),g=n(p,186,t*5),j=n(p,322,t*12);
 const rib=.55*b+.59*f+.39*g+.17*j;
 const trench=gauss((t-.31-.15*b-.12*n(a,17,4))/.061);
 const pocket=smooth(-.04,-.36,n(a,24,t*10))*trench;
 const lip=gauss((t-.04-.021*b)/.022)+.62*gauss((t-.23-.13*b-.042*f)/.045);
 const v=clamp(.46+rib+.17*lip-.58*pocket),h=dome(r)+.81*lip+1.56*rib-2.4*pocket-.88*trench-1.3*gauss(t/.024)+.57*sin(t*144+12*b)*smooth(.64,.99,t);
 return [...pol(p,r,h),v,t,clamp(.86-1.2*t+b),(.24+1.37*smooth(-.1,.41,g+.27*f)+.71*lip)*smooth(.96,.49,t)*smooth(0,.014,t)];
}
let base=new Geo();base.surf(2048,200,(u,t)=>iris(u*TAU,t),{flip:true,wrapU:true});await mesh(base,'Crypts',stone);
const pit=material('Aperture',N=>N.out(N.emit([0,0,0],0)));
let pupil=new Geo();pupil.surf(480,6,(u,t)=>pol(u*TAU,t*39,-11),{flip:true,wrapU:true});await mesh(pupil,'Void',pit);
const hide=material('Limbus',N=>{
 const d=N.dat(),n=N.noise(N.coord(),3,6,.65).fac;
 N.out(N.bsdf({'Base Color':N.mixc(n,[.004,.008,.011],[.022,.047,.046]),Roughness:.32,Normal:N.bump(n,.46,.11)}))
});
let skin=new Geo();skin.surf(1200,155,(u,t)=>{
 const a=u*TAU,r=35+t*36+1.2*n(a,4,0)+.61*n(a,17,1),b=n(a,15,t*6),v=t*33+.8*b+1.7*n(a,6,1);
 const h=-6+smooth(0,.09,t)*6.44+2.3*sin(4*a+3*t)+3.1*n(a,6,t*3)+1.4*b+.53*sin(v*4)+.27*sin(v*9)+.54*n(a,101,t*9)+.85*gauss((t-.064)/.021);
 return pol(a,r,h)
},{flip:true,wrapU:true});await mesh(skin,'Folds',hide);
D.lights.get('Heart').energy=23000;D.lights.get('Heart high').energy=2000;
light('AREA','Abyss | blue catch',[-28,29,-383],{to:[0,0,-408],energy:33000,size:17,color:[.35,.78,.95],shadow:false});
light('AREA','Abyss | amber catch',[10,-18,-400],{to:[0,0,-408],energy:5000,size:6,color:[1,.55,.23],shadow:false});
sc.frame_set(110);sc.eevee.taa_render_samples=16;sc.render.resolution_x=1280;sc.render.resolution_y=720;
const cam=camera({from:[0,0,-318],to:[0,0,-408],lens:22.5});cam.rotation_euler=[0,0,-.83];
for(const name of ['Descent','Swimmer 000','Swimmer 001','Swimmer 002','Carrier | shadow above the rim'])D.objects.get(name).hide_render=true;
const results=[];
for(let d of [90,35]){
 cam.location=[0,0,-408+d];C.view_layer.update();
 let f=await ba.render.frame({path:dir+'/eye_'+id+'_'+d+'.png',width:1280,height:720,samples:16});results.push([d,f.stats.mean_luma,f.render_ms]);
}
return results;

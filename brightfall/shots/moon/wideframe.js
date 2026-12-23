import {rates} from './growth.js';
import {material,dsl,toObject,Geo,TAU,noise3,rng,V} from './core.js';
import {grade} from './lens.js';
import {Vector} from 'mathutils';
const path=params.root+'/shots/moon/',sc=C.scene,mode=params.mode||'shaft',peak=mode==='shaft',close=mode==='close',time=peak?7.5:close?8.5:3;
const {sin,cos,pow,exp}=Math;
for(const o of Array.from(sc.objects))if(o.name.startsWith('FX '))D.objects.remove(o,{do_unlink:true});
for(let k=0;k<5;k++)D.objects.get('Drum '+k).rotation_euler=[0,rates[k]*(time-7.5),0];
const camPos=params.camera||(close?[48,-46,174]:peak?[137,-839,-58]:[114,-706,-84]),target=params.target||(close?[36,-31,138]:peak?[0,0,60]:[0,0,49]);
const drop=params.drop||(close?[31,-32,144]:peak?[0,0,210]:[0,0,246]);
function add(d,p,t){
 const o=D.objects.new('FX '+d.name,d);sc.collection.objects.link(o);o.location=p;
 if(t)o.rotation_euler=Vector(t).sub(o.location).to_track_quat('-Z','Y').to_euler();return o;
}
const cam=D.cameras.new('Witness');cam.lens=params.lens||(close?31:peak?34:31);cam.clip_end=6000;cam.clip_start=.06;sc.camera=add(cam,camPos,target);
function light(name,type,col,p,e,r,t){
 const l=D.lights.new(name,type);l.energy=e;l.color=col;if(type==='SUN')l.angle=r;else l.shadow_soft_size=r;
 return add(l,p,t)
}
const blue=[.34,.51,.94],ice=[.52,.78,1],gold=[1,.72,.36];
light('Lower surface','SUN',blue,[.42,peak?1.13:.94,-1],params.sun||(peak?7.6:8.7),.14,[0,0,0]);
light('Reflection','SUN',ice,[-.47,-.67,-1],close?1.6:peak?.13:.042,.55,[0,0,0]);
if(close){
 light('Refraction','POINT',ice,[38,-42,115],11000,7);
 light('Sky return','POINT',blue,[58,-20,165],10300,17);
}
if(peak||close){
 light('Interreflection','POINT',ice,[0,0,124],peak?14500:45000,9);
 light('Crown','POINT',ice,[0,0,154],peak?32000:7000,4);
}
function shade(name,f){
 let m=D.materials.get(name);if(!m)return material(name,f);
 m.node_tree.nodes.clear();f(dsl(m.node_tree));return m;
}
for(let k=-1;k<5;k++)shade(k<0?'Spall':'Stratum '+k,n=>{
 const {plus:A,times:M,map:map,minus:S,pow:P,abs,fract,sin}=n;
 const p=n.coord(),pos=n.geom(),z=n.sep(pos)[2],{a,b,c}=n.dat(),rock=n.noise(p,.37,5,.68),sed=n.noise(p,1.83,5,.62).fac;
 const weather=n.noise(p,.095,3).fac,fine=n.noise(p,12,3).fac;
 const growth=A(M(a,2.65),M(b,18)),offset=A(growth,M(rock.fac,.27)),vein=abs(S(fract(offset),.5)),line=map(vein,.39,.48);
 const fissure=n.voronoi(n.vmath('ADD',p,n.vmath('SCALE',rock.color,null,1.6)),.26,'DISTANCE_TO_EDGE').dist;
 const seam=map(fissure,.0001,.012,.35,1),calcium=map(A(M(sed,.3),M(weather,.7)),.39,.65),polish=M(line,map(rock.fac,.26,.55));
 const shell=n.mixc(calcium,[.018,.026,.039],[.24,.3,.34]),base=n.mixc(polish,shell,[.34,.4,.42]);
 const chips=n.map(A(M(sed,.65),M(fine,.35)),.56,.68,0,.88);
 const worn=n.mixc(chips,base,[.46,.49,.51]);
 const pigment=n.mixc(seam,[.012,.016,.022],worn);
 const height=A(A(M(rock.fac,.54),M(sed,.35)),A(M(fine,.39),A(M(line,.12),M(seam,.04))));
 const caustic=n.voronoi(n.vmath('ADD',pos,n.vmath('SCALE',n.noise(pos,.023,2).color,null,26)),.052,'DISTANCE_TO_EDGE').dist;
 const ripple=A(.17,M(.83,map(caustic,.16,.005))),under=map(z,0,-150);
 const inward=map(n.vmath('DOT_PRODUCT',n.geom('Normal'),n.vmath('NORMALIZE',pos)),.9,-.65);
 let rec=0;
 if(k>=0){
 const fleck=map(weather,.425,.65),vent=M(M(P(fleck,4),A(.24,M(4,polish))),A(.08,M(1.2,ripple)));
 const back=A(.008,A(M(.028,inward),vent));
 rec=M(M(back,k===0?M(b,.31):k===1?.42:k===2?.78:1.2),peak?.21:A(.00038,M(under,.012)));
 }
 if(peak && k===0){
    const front=map(a,.46,.012),pore=map(c,.37,.496);
    const clusters=n.noise(p,.055,3,.63).fac,patch=map(clusters,.485,.66);
    const salt=M(map(sed,.46,.67),map(rock.fac,.32,.63));
    const pin=M(P(pore,1.9),M(A(.08,M(salt,4)),map(weather,.37,.61)));
    const hot=M(M(front,map(b,.025,.29)),M(map(weather,.43,.65),A(.28,M(2.2,salt))));
    rec=A(rec,A(M(9.8,pin),M(2.8,M(hot,patch))));
 }
 const pulse=M(M(ripple,P(under,4.8)),M(map(n.sep(n.geom('Normal'))[2],0,-1),.168));
 n.out(n.bsdf({'Base Color':pigment,Metallic:.38,Roughness:map(rock.fac,.28,.67,.28,.75),Normal:n.bump(height,.81,.45),'Emission Color':ice,'Emission Strength':A(rec,pulse)}));
});
const w=sc.world||D.worlds.new('Midnight');sc.world=w;w.use_nodes=true;w.node_tree.nodes.clear();
{
 const n=dsl(w.node_tree),v=n.coord('Normal'),[x,y,z]=n.sep(v),{times:M,plus:A,map,pow:P}=n;
 const q=n.comb(A(x,M(.17,z)),y,M(.061,z)),fall=map(z,-.22,.14,.0,1,'SMOOTHSTEP');
 const rays=n.noise(q,19,3,.54,.13).fac,smoke=n.noise(v,6,4).fac;
 const c=M(A(.16,M(.84,fall)),A(.17,A(M(.37,smoke),M(1.12,rays))));
 const shafts=n.noise(n.comb(n.over(A(x,M(.18,z)),A(1.1,M(z,-.8))),M(.036,z),.8),8,3,.55,.17).fac;
 const rayfac=A(.26,M(1.55,map(shafts,.37,.69)));
 const bg=n.add('ShaderNodeBackground',{},{Color:[.14,.216,.51,1],Strength:M(M(P(c,2.32),rayfac),peak?.097:.11)});
 const out=n.add('ShaderNodeOutputWorld');w.node_tree.links.new(bg.outputs[0],out.inputs.get('Surface'));
}
async function box(name,dims,p,fn){
 let g=new Geo();g.box(...p,...dims);
 const o=await toObject(g,'FX '+name,{smooth:false,mats:[shade(name,fn)]});return o;
}
if(!close)await box('Water',[2600,2800,1800],[0,0,0],n=>{
 const v=n.add('ShaderNodeVolumePrincipled',{}, {Color:[.11,.25,.56,1],Density:params.density??(peak?.000073:.000057),Anisotropy:.51,'Absorption Color':[.08,.13,.2,1]});n.out(null,v.outputs[0]);
});
// Integrate scattering through each narrow gap on its mid-radius.
for(let k=0;k<4;k++){
 const layer=new Geo();layer.sphere(0,0,0,[134,113,93,74][k],156,96);
 const m=shade('Interstice '+k,n=>{
  const {plus:A,map,times:M,minus:S,abs}=n,xyz=n.geom(),v=n.vmath('NORMALIZE',xyz);
  const q=n.vmath('DOT_PRODUCT',v,[.847,-.508,.155]);
  const d=abs(S(q,[.51,.655,.79,.92][k])),rim=map(d,.086,.011,0,1,'SMOOTHSTEP');
  const t=n.noise(xyz,.048,2).fac;
  const light=M(A(.09,M(map(t,.31,.64),1.46)),A(.066,M(rim,1.16)));
  const facing=n.geom('Backfacing'),fac=M(M(S(1,facing),map(q,.22,.47)),map(abs(n.vmath("DOT_PRODUCT",v,n.geom("Incoming"))),.06,.36));
  const power=M(M(fac,light),peak?[.046,.069,.093,.12][k]:[.004,.0054,.0077,.011][k]);
  n.out(n.adds(n.glass0(n.mixc(peak?fac:M(.22,fac),[1,1,1],[.81,.85,.88])),n.emit([.28,.59,1],power)));
 });
 const o=await toObject(layer,'FX Gap '+k,{mats:[m]});o.visible_shadow=false;o.visible_diffuse=false;o.visible_glossy=false;
}
if(peak)await box('Column',[128,128,530],[0,0,194],n=>{
 const {times:M,plus:A,minus:S,exp:E,over:div,pow:P,max,map}=n;
 const pos=n.geom(),[x,y,z]=n.sep(pos),h=max(S(z,148),0),r=n.vmath('LENGTH',n.comb(x,y,0)),width=A(5.75,M(h,.071));
 const penumbra=A(.42,M(.154,h)),cone=map(S(r,width),M(-1,penumbra),penumbra,1,0,'SMOOTHSTEP');
 const u=div(x,A(1,M(h,.018))),wav=A(u,M(.44,n.sin(M(z,.035))));
 const strand=n.noise(n.comb(wav,M(.017,y),M(.014,z)),1.16,2).fac;
 const shred=map(h,3,48),shafts=A(S(1,shred),M(shred,A(.19,M(2.31,map(strand,.51,.696)))));
 
 const core=M(map(z,50,146,.03,1),M(M(cone,shafts),E(M(h,-.028))));
 const mist=M(M(map(r,29,63,1,0),E(M(-1,div(r,A(6,M(.09,h)))))),M(.065,E(M(-.024,h))));
 const v=n.add('ShaderNodeVolumePrincipled',{}, {Color:[.2,.51,.88,1],Density:.000003,Anisotropy:.32,'Emission Strength':M(params.beam??.278,A(core,mist)),'Emission Color':[.32,.62,1,1]});
 n.out(null,v.outputs[0]);
});
if(peak){
 const halomat=shade('Aureole',n=>{
  const d=n.vmath('DISTANCE',n.geom(),drop),f=n.times(n.exp(n.times(d,-1.01)),n.map(d,4,11,1,0));
  n.out(null,n.add('ShaderNodeVolumePrincipled',{}, {Density:0,'Emission Strength':n.times(3.6,f),'Emission Color':[1,.31,.061,1]}).outputs[0]);
 });
 const halo=new Geo();halo.sphere(...drop,12,26,20);await toObject(halo,'FX Aureole',{mats:[halomat]});
}
const bead=shade('Heart',n=>n.out(n.emit(gold,close?4:peak?6000:6400)));
const coat=shade('Film',n=>n.out(n.add('ShaderNodeBsdfGlass',{}, {Color:[1,.96,.84,1],Roughness:.038,IOR:1.11}).outputs[0]));
const g=new Geo();g.sphere(0,0,0,.177,40,24,{sz:1.29});g.mat=1;g.sphere(0,0,.026,.3,64,40,{sz:1.21});
const obj=await toObject(g,'FX Bead',{mats:[bead,coat]});obj.location=drop;
const tail=new Geo();tail.tube(Array.from({length:44},(_,i)=>[.064*sin(i*.24),.035*cos(i*.53),i*.11]),t=>.055*(1-t)+.001,8);
const thread=shade('Trail',n=>n.out(n.emit(gold,n.times(close?.76:peak?116:136,n.pow(n.minus(1,n.dat().b),2)))));
(await toObject(tail,'FX Tail',{mats:[thread]})).location=drop;
light('Glimmer','POINT',gold,drop,close?940:35,.39);
if(peak){
 const grit=new Geo(),r=rng(77);
 for(let j=0;j<1650;j++){
    const h=r()*196,x=(5.4+h*.118)*r.gauss()*.68,y=-r()*9,z=150+h;
    const w=(.024+.39*r()**5);
    const a=grit.vert(x,y,z+w);grit.vert(x-w,y+.05,z);grit.vert(x+w,y,z-.45*w);grit.face(a,a+1,a+2);
 }
 await toObject(grit,'FX Motes',{mats:[shade('Motes',n=>n.out(n.emit(ice,n.map(n.noise(n.coord(),1).fac,.37,.69,.005,2.4))))]});
}
// The fine end of the same size distribution entrains silt.
const veil=new Geo(),dr=rng(444);
for(let j=0;j<117000;j++){
 let t=dr(),q=t*TAU*1.52-.65,arm=dr()<.72?0:Math.PI;
 if(sin(4*q+arm)+.45*sin(13*q)<-.55&&dr()<.947)continue;
 const w=(.13+dr()**2)*.97,R=182+t*283+dr.gauss()*27*w;
 const a=q+arm+dr.gauss()*.087*w,x=R*cos(a),y=R*sin(a),z=R*(.32*cos(a)-.13*sin(a)+.14*cos(2*q+1))+110*(t-.54)+dr.gauss()*42*w;
 if(Math.hypot(x,y,z)<172)continue;
 const rad=.069+.32*dr()**2,light=dr()**3*(peak?1:Math.max(.12,Math.min(.85,.59-z*.0046)));
 const v=veil.vert(x,y,z+rad,light);veil.vert(x-rad,y,z,light);veil.vert(x+rad,y,z-rad,light);veil.face(v,v+1,v+2);
}
const bits=shade('Entrained',n=>n.out(n.emit(ice,n.times(n.plus(.03,n.dat().a),n.map(n.noise(n.coord(),.037).fac,.28,.68,.016,peak?.63:.38)))));
const gritObj=await toObject(veil,'FX Swirl',{mats:[bits]});gritObj.visible_shadow=false;
const dust=new Geo(),rand=rng(1930);
for(let j=0;j<8300;j++){
 const t=rand(),u=rand()-.5,v=rand()-.5,dist=close?12+t*78:86+t*995;
 if(noise3(u*7,v*9,t*4)<.12)continue;
 const az=V.norm(V.sub(target,camPos)),x=V.norm(V.cross(az,[0,0,1])),y=V.cross(x,az);
 const pt=V.add(camPos,V.mul(V.add(az,V.add(V.mul(x,u*1.21),V.mul(y,v*.65))),dist));
 const r=(.00015+.00056*pow(rand(),4))*dist;
 const a=dust.vert(...V.add(pt,V.mul(y,r*1.4)));dust.vert(...V.add(pt,V.mul(x,-r)));dust.vert(...V.sub(V.add(pt,V.mul(x,r)),V.mul(y,r)));dust.face(a,a+1,a+2);
}
await toObject(dust,'FX Silt',{mats:[shade('Dust',n=>n.out(n.emit(blue,n.map(n.noise(n.coord(),.27).fac,.28,.7,.003,.14))))]});
for(const nt of Array.from(D.node_groups))if(nt.name.startsWith("Lens"))D.node_groups.remove(nt,{do_unlink:true});
grade({grain:0,bloom:params.bloom??.42,threshold:.46,bloomSize:.77,vignette:.44,disperse:.002,sat:.79});
sc.cycles.max_bounces=close?4:peak?2:2;sc.cycles.samples=params.samples||12;sc.cycles.use_adaptive_sampling=true;sc.cycles.adaptive_threshold=.042;
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';
if(params.save)await ba.session.save({path:path+'wide_'+mode+'.blend'});
const f=await ba.render.frame({path:path+'look_'+params.id+'.png',percentage:params.pct||50});
return {timing:f.render_ms,stats:f.stats,device:f.device};


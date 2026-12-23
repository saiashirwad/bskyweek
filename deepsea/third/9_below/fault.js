import bpy from 'bpy';
import {Geo,material,toObject,noise3,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
const {sin,cos,abs,PI,max,min,pow,sqrt}=Math;
import {xyz,arch,sand} from 'floor.js';
import {graves,feet} from 'graves.js';
import {carapace} from 'carapace.js';
function skin(p){
 return material('Sediment',N=>{
  const P=N.geom(),u=N.coord(),n=N.geom('Normal');
  const s=N.vmath('DOT_PRODUCT',P,[.2684,.9633,0]),d=N.vmath('DOT_PRODUCT',P,[.9633,-.2684,0]);
  const t=N.attr('seconds','VIEW_LAYER').fac;
  const scatter=N.noise(N.vmath('MULTIPLY',u,[.0012,.00072,.00064]),1,5,.59,.49).fac;
  const grit=N.noise(u,.087,4,.57).fac;
  const chalk=N.times(N.plus(1,N.times(N.dat().c,.31)),N.times(N.map(scatter,.225,.723,.76,1.16),N.map(grit,.23,.77,.75,1.11)));
  const density=N.map(d,-2240,2020,.49,.98);
  const color=N.vmath('SCALE',[.129,.173,.196],undefined,N.times(chalk,density));
  const banks=N.times(N.map(N.abs(N.minus(s,249)),1091,2901,0,1,'SMOOTHSTEP'),N.map(d,1421,407,0,1,'SMOOTHSTEP'));
  const ground=N.vmath('SCALE',[.008,.019,.026],undefined,N.times(N.times(chalk,density),N.map(d,1866,-2070,.69,.99)));
  const bounce=N.vmath('SCALE',[.021,.032,.036],undefined,N.times(banks,N.times(chalk,N.map(d,-1660,11,.31,1))));
  const glow=N.map(N.abs(N.minus(s,258)),2737,0,0,1,'SMOOTHSTEP');
  const lens=N.map(N.abs(N.minus(d,-121)),1548,0,0,1,'SMOOTHSTEP');
  const amber=N.vmath('SCALE',[.067,.032,.008],undefined,N.times(N.times(glow,lens),N.times(chalk,N.map(t,6.41,9.22,1,0))));
  const ambient=N.vmath('ADD',amber,N.vmath('ADD',ground,bounce));
  const floor=N.adds(N.emit(ambient),N.add('ShaderNodeBsdfDiffuse',{}, {Color:color,Normal:N.bump(grit,.33,.69),Roughness:.92}).outputs[0]);
  const depth=N.map(t,7.6,10.12,0,1,'SMOOTHSTEP');
  const tissue=N.times(N.map(scatter,.194,.677,.47,1.74),N.map(grit,.27,.68,.46,1.38));
  const skin=N.vmath('SCALE',[.0047,.0121,.0151],undefined,tissue);
  N.out(N.mixs(depth,floor,N.emit(skin)));
 });
}
async function sediment(p){
 const g=new Geo();
 // Seven successive curtains with independent eddies, rooted in the surface.
 for(let j=0;j<7;j++){
  const base=-1660+j*452;
  g.surf(270,14,(u,v)=>{
   const s=(u-.5)*16400,d=base+120*sin(s*.0017+j)+53*sin(s*.0071+j);
   const h=sand(s,d)-41,t=444+138*sin(s*.0034+j)+197*noise3(s*.0021,j,2);
   return [...xyz(s-v*v*72,d+v*110,h+v*t),u,v,j,j*.18];
  });
 }
 const veil=material('Above the plain',N=>{
  const d=N.dat(),t=N.attr('seconds','VIEW_LAYER').fac;
  const h=N.plus(N.map(t,5.76,6.48,0,.398,'SMOOTHSTEP'),N.map(t,6.27,8.89,0,.572,'SMOOTHSTEP'));
  const settle=N.map(t,8.97,12.8,1,.05);
  const v=N.minus(d.b,N.times(h,.47));
  const noise=N.noise(N.comb(N.times(d.a,58),N.times(v,1.71),N.plus(d.c,N.times(t,.091))),1.15,5,.54,.67).fac;
  const height=N.times(h,N.map(noise,.23,.79,.21,1.17));
  const fall=N.map(N.minus(height,d.b),-.03,.27,0,1);
  const cloud=N.times(N.times(fall,N.map(noise,.24,.73,.15,1)),N.map(d.b,0,.063));
  const edge=N.times(N.map(t,5.785,6.405,0,1,'SMOOTHSTEP'),settle);
  const alpha=N.times(N.times(edge,cloud),p.silt??.245);
  const crown=N.map(N.abs(N.minus(d.a,.51)),.167,.004,0,1,'SMOOTHSTEP');
  const col=N.mixc(crown,[.039,.099,.12],[.25,.122,.037]);
  N.out(N.mixs(alpha,N.glass0(),N.emit(col)));
 },{blend:true});
 const ob=await toObject(g,'The line of silt',{mats:[veil]});ob.visible_shadow=false;
 arch(ob,g.p,p.lift??1);
}
// The current has built a bank on only one side of the arches. It is part
// of the same surface, so it drains away with the rest of the ocean floor.
function bank(s,d){
 if(s<-1510){
  const q=s+3770,edge=148+q*.416+60*sin(.005*s)+55*noise3(s*.007,d*.002,1);
  const c=gauss(q,1610)*gauss(d-edge,d>edge?196:126);
  return c*(61+27*sin(.009*s)+14*sin(.032*s));
 }
 if(s>1450){
  const q=s-3650,edge=-668-.403*q+21*sin(.015*s);
  return gauss(q,802)*gauss(d-edge,d>edge?124:69)*(34+11*sin(.017*s));
 }
 return 0;
}
function drift(s,d){
 let h=0;
 for(const [x,y,r] of feet){
  const u=(s-x)/r,v=(d-y)/r;
  if(abs(u)>559||abs(v)>349)continue;
  const lee=u+.37*v,bed=v-.11*u;
  const foot=gauss(lee,lee<0?88:137)*gauss(bed,103);
  const apron=gauss(lee-74,247)*gauss(bed-24,147);
  const ripple=1+.13*noise3(u*.019,v*.024,7)+.093*sin(.037*bed+.011*lee);
  h+=r*(33*foot+14*apron)*ripple;
 }
 return h;
}
async function eddies(){
 const g=new Geo();
 for(const [i,x,y,w,h,b] of [[0,-3710,171,2510,477,.416],[1,-3750,-173,2410,561,.416],[2,3650,-668,1301,273,-.403],[3,3650,-814,1298,319,-.403]]){
  g.surf(113,17,(u,v)=>{
   const s=x+w*(2*u-1),d=y+b*(s-x)+52*sin(s*.006+i);
   return [...xyz(s-v*v*.237*h,d+v*h*.25,sand(s,d)-38+v*h),u,v,i,.7+.3*(i%2)];
  });
 }
 const clouds=material('Eddies under the arches',N=>{
  const d=N.dat(),t=N.attr('seconds','VIEW_LAYER').fac;
  const pull=N.map(t,5.74,8.59,0,1,'SMOOTHSTEP');
  const u=N.plus(d.a,N.times(pull,.04)),v=N.minus(d.b,N.times(pull,.49));
  const noise=N.noise(N.comb(N.times(u,14),N.times(v,1.94),N.plus(d.c,N.times(t,.093))),1,5,.57,.29).fac;
  const early=N.map(t,5.74,6.3,0,.43,'SMOOTHSTEP');
  const level=N.plus(.187,N.plus(N.times(.58,pull),N.times(.46,early)));
  const cloud=N.map(N.minus(N.times(level,N.map(noise,.21,.83,.159,1.16)),d.b),-.16,.27,0,1);
  const side=N.map(N.abs(N.minus(.5,d.a)),.485,.324);
  const fade=N.times(N.map(t,8.53,11.93,1,.053),N.map(d.b,.025,.141));
  const density=N.plus(.11,N.plus(N.times(.37,pull),early));
  const alpha=N.times(N.times(cloud,side),N.times(N.times(density,fade),N.times(d.d,noise)));
  N.out(N.mixs(alpha,N.glass0(),N.emit([.067,.119,.129])));
 },{blend:true});
 const ob=await toObject(g,'Sediment through the ribs',{mats:[clouds]});ob.visible_shadow=false;
 arch(ob,g.p);
}
async function vapour(){
 const g=new Geo();
 for(const [x,y,w,h,b] of [[-3770,-165,2770,1060,.416],[3650,-814,1468,511,-.403],[477,-1652,401,161,-.151]]){
  g.surf(104,13,(u,v)=>{
   const s=x+w*(2*u-1),d=y+b*(s-x)+47*sin(s*.006);
   return [...xyz(s,d,sand(s,d)-32+v*h),u,v,w/1232,.3];
  });
 }
 const air=material('Within the ribs',N=>{
  const d=N.dat(),t=N.attr('seconds','VIEW_LAYER').fac;
  const grain=N.noise(N.comb(N.times(d.a,8),N.times(d.b,2),N.times(t,.024)),1,4,.52,.34).fac;
  const sides=N.map(N.abs(N.minus(.5,d.a)),.49,.271,0,1,'SMOOTHSTEP');
  const depth=N.map(d.b,.26,.866,.099,0,'SMOOTHSTEP');
  const alpha=N.times(N.times(sides,depth),N.times(N.map(t,7.29,10.39,1,.069),N.map(grain,.212,.739,.27,1)));
  N.out(N.mixs(alpha,N.glass0(),N.emit([.077,.15,.173])));
 },{blend:true});
 const ob=await toObject(g,'Haze between the ribs',{mats:[air]});ob.visible_shadow=false;
 arch(ob,g.p);
}
export async function below(p){
 const g=new Geo(),under=[];
 g.surf(438,319,(u,v)=>{
  const s=(u-.5)*17000,d=v*6310-2950;
  const ridge=bank(s,d)+drift(s,d),z=sand(s,d)-402+159*noise3(s*.0019,d*.003,1)-139*gauss(s,2341);
  under.push(...xyz(s,d,z));
  return [...xyz(s,d,sand(s,d)+ridge),u,v,ridge/122,0];
 });
 const ob=await toObject(g,'The floor',{mats:[skin(p)]});
 arch(ob,g.p,p.lift??1);
 const out=ob.shape_key_add({name:'Uncovered',from_mix:false});
 out.data.foreach_set('co',new Float32Array(under));
 keys(ob.data.shape_keys,'key_blocks["Uncovered"].value',[[1,0],[158,0],[183,.051],[212,.32],[236,.84],[255,1],[312,1]]);
 await carapace(p);
 await graves(p);
 await sediment(p);
 await eddies();
 await vapour();
}

import bpy from 'bpy';
import {Geo,material,toObject,rng,V,TAU,noise3,fbm,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
const {sin,cos,abs,PI,max,min,pow,sqrt}=Math;
import {xyz,rise,arch,sand} from 'floor.js';
import {graves} from 'graves.js';
import {carapace} from 'carapace.js';
function skin(p){
 return material('Sediment',N=>{
  const P=N.geom(),u=N.coord(),n=N.geom('Normal');
  const s=N.vmath('DOT_PRODUCT',P,[.2684,.9633,0]),d=N.vmath('DOT_PRODUCT',P,[.9633,-.2684,0]);
  const t=N.attr('seconds','VIEW_LAYER').fac;
  const leeward=N.map(N.abs(N.minus(s,264)),150,4820,.08,.59);
  const scatter=N.noise(N.vmath('MULTIPLY',u,[.0012,.00072,.00064]),1,5,.59,.49).fac;
  const grit=N.noise(u,.087,4,.57).fac;
  const chalk=N.times(N.map(scatter,.225,.723,.76,1.16),N.map(grit,.23,.77,.75,1.11));
  const density=N.map(d,-2240,2020,.49,.98);
  const color=N.vmath('SCALE',[.129,.173,.196],undefined,N.times(chalk,density));
  const ambient=N.vmath('SCALE',[.008,.019,.026],undefined,N.times(N.times(chalk,density),N.map(d,1866,-2070,.53,.87)));
  const floor=N.adds(N.emit(ambient),N.add('ShaderNodeBsdfDiffuse',{}, {Color:color,Normal:N.bump(grit,.33,.69),Roughness:.92}).outputs[0]);
  const depth=N.map(t,7.6,10.12,0,1,'SMOOTHSTEP');
  N.out(N.mixs(depth,floor,N.emit([.0007,.0025,.0038])));
 });
}
async function sediment(p){
 const g=new Geo(),R=rng(34);
 // Four successive curtains with independent eddies, rooted in the surface.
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
export async function below(p){
 const g=new Geo(),under=[];
 g.surf(438,319,(u,v)=>{
  const s=(u-.5)*17000,d=v*6310-2950;
  const ridge=0,z=sand(s,d)-402+159*noise3(s*.0019,d*.003,1)-139*gauss(s,2341);
  under.push(...xyz(s,d,z));
  return [...xyz(s,d,sand(s,d)),u,v,ridge,0];
 });
 const ob=await toObject(g,'The floor',{mats:[skin(p)]});
 arch(ob,g.p,p.lift??1);
 const out=ob.shape_key_add({name:'Uncovered',from_mix:false});
 out.data.foreach_set('co',new Float32Array(under));
 keys(ob.data.shape_keys,'key_blocks["Uncovered"].value',[[1,0],[158,0],[183,.051],[212,.32],[236,.84],[255,1],[312,1]]);
 await carapace(p);
 await graves(p);
 await sediment(p);
}

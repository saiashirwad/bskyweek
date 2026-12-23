import bpy from 'bpy';
import {Geo,material,toObject,rng,V,TAU,noise3,fbm,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
const {sin,cos,abs,PI,max,min,pow,sqrt}=Math;
import {xyz,rise,arch,sand} from 'floor.js';
import {graves} from 'graves.js';
function flank(s,d){
 const bend=186*sin(s*.00072+.29)+67*sin(.0018*s)+23*sin(.0045*s)+184*noise3(s*.00054,d*.00025,1);
 const n=fbm(s*.00083,d*.002,8.3,4);
 const a=d+.88*bend+.000009*s*s+.142*s+95*n;
 // Faster spacing at distance and isolated saddles that swallow a rib.
 const fan=157*sin(.0022*s+.0016*d)*sin(.0019*d+.00055*s)+133*noise3(s*.0011,d*.00146,12);
 const local=a+fan;
 const t=local*.016-.00000168*local*local+1.54*sin(a*.0031)+.69*sin(a*.0087)+.62*n;
 const merge=1-.81*gauss(s-1680,1130)*gauss(d-580,323)-.79*gauss(s+1480,792)*gauss(d+613,171);
 const ridge=pow(.5+.5*cos(t),1.5);
 const split=pow(.5+.5*cos(2*t-.74),2);
 const folds=(118+72*noise3(s*.00066,d*.00047,41))*merge*ridge+24*split+8*cos(5*t)+38*noise3(s*.0017,d*.0014,17);
 const detail=22*fbm(s*.008,d*.014,8,4)+68*fbm(s*.003,d*.004,6,4);
 const shelf=-2360-850*smooth(-1570,-2860,d)+23*n-44*sin(s*.00051);
 return [shelf+folds+detail,ridge];
}
function skin(p){
 return material('It was never the ground',N=>{
  const P=N.geom(),[x,y,z]=N.sep(P),[s,d]=[N.vmath('DOT_PRODUCT',P,[.2684,.9633,0]),N.vmath('DOT_PRODUCT',P,[.9633,-.2684,0])];
  const t=N.attr('seconds','VIEW_LAYER').fac;
  const u=N.coord(),n=N.geom('Normal'),V=N.geom('Incoming');
  const st=N.vmath('MULTIPLY',u,[.026,.007,.017]),wrinkle=N.noise(st,1.45,5,.69,.32).fac;
  const spots=N.noise(u,.007,5,.58,.64).fac;
  const micro=N.noise(u,.074,4,.65,.16).fac;
  const normal=N.bump(N.plus(wrinkle,N.times(micro,.34)),.48,5.1);
  const lambert=N.map(N.vmath('DOT_PRODUCT',n,[-.82,-.15,.48]),-.3,.95,.006,1);
  const colour=N.map(spots,.266,.68,.27,1.78);
  const grey=N.times(N.times(colour,lambert),N.map(wrinkle,.2,.8,.16,1.12));
  const dust=N.map(d,2740,-2100,.96,1.56);
  const slate=N.vmath('SCALE',[.009,.036,.046],undefined,N.times(grey,dust));
  const mist=N.vmath('SCALE',[.005,.014,.017],undefined,N.times(N.map(d,300,-2210,.03,.89),N.map(spots,.24,.76,.59,1.05)));
  // Broad light under the city, with a narrow moving reflection across the wet folds.
  const sweep=N.map(t,10.5,13.36,0,1,'SMOOTHSTEP');
  const source=N.plus(300,N.times(sweep,741));
  const fall=N.map(N.abs(N.minus(s,source)),2740,121,.012,1,'SMOOTHSTEP');
  const reach=N.map(d,2200,-200,.016,1,'SMOOTHSTEP');
  const beam=N.times(N.pow(fall,1.83),reach);
  const L=N.vmath('NORMALIZE',N.vmath('SUBTRACT',N.comb(N.times(sweep,132),N.plus(246,N.times(825,sweep)),-20),P));
  const H=N.vmath('NORMALIZE',N.vmath('ADD',L,V));
  const shine=N.max(0,N.vmath('DOT_PRODUCT',H,normal));
  const fresnel=N.plus(N.times(.163,N.pow(shine,17)),N.times(2.11,N.pow(shine,141)));
  const grazing=N.map(N.vmath('DOT_PRODUCT',L,normal),-.2,1,0,1);
  const height=N.map(z,-2410,-1190,.037,1.01);
  const wet=N.times(N.times(beam,height),N.times(colour,N.plus(fresnel,N.times(.051,grazing))));
  const amber=N.vmath('SCALE',[1,.432,.117],undefined,N.times(wet,p.wet??.68));
  const wetSkin=N.emit(N.vmath('ADD',amber,N.vmath('ADD',mist,slate)));
  const leeward=N.map(N.abs(N.minus(s,264)),150,4820,.08,.59);
  const scatter=N.noise(N.vmath('MULTIPLY',u,[.004,.003,.001]),1,5,.63,.49).fac;
  const grit=N.noise(u,.04,4,.62).fac;
  const chalk=N.times(N.map(scatter,.225,.723,.46,1.27),N.map(grit,.23,.77,.59,1.31));
  const density=N.map(d,-2240,2020,.49,.98);
  const color=N.vmath('SCALE',[.236,.314,.322],undefined,N.times(chalk,density));
  const ambient=N.vmath('SCALE',[.031,.068,.079],undefined,N.times(N.times(chalk,density),N.map(d,1866,-2070,.53,.945)));
  const floor=N.adds(N.emit(ambient),N.add('ShaderNodeBsdfDiffuse',{}, {Color:color,Normal:N.bump(grit,.38,2.4),Roughness:.92}).outputs[0]);
  const cum=N.plus(N.times(.71,scatter),N.times(.29,grit));
  const uncover=N.minus(N.map(t,6.6,11.92,-.39,1.96),N.plus(N.times(cum,1.12),leeward));
  const part=N.map(uncover,-.204,.155,0,1,'SMOOTHSTEP');
  N.out(N.mixs(part,floor,wetSkin));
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
  const settle=N.map(t,9.3,13.5,1,.14);
  const v=N.minus(d.b,N.times(h,.47));
  const noise=N.noise(N.comb(N.times(d.a,58),N.times(v,1.71),N.plus(d.c,N.times(t,.091))),1.15,5,.54,.67).fac;
  const height=N.times(h,N.map(noise,.23,.79,.21,1.17));
  const fall=N.map(N.minus(height,d.b),-.03,.27,0,1);
  const cloud=N.times(N.times(fall,N.map(noise,.24,.73,.15,1)),N.map(d.b,0,.063));
  const edge=N.times(N.map(t,5.785,6.405,0,1,'SMOOTHSTEP'),settle);
  const alpha=N.times(N.times(edge,cloud),p.silt??.4);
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
  const [z,ridge]=flank(s,d);
  under.push(...xyz(s,d,z));
  return [...xyz(s,d,sand(s,d)),u,v,ridge,0];
 });
 const ob=await toObject(g,'The floor',{mats:[skin(p)]});
 arch(ob,g.p,p.lift??1);
 const out=ob.shape_key_add({name:'Uncovered',from_mix:false});
 out.data.foreach_set('co',new Float32Array(under));
 keys(ob.data.shape_keys,'key_blocks["Uncovered"].value',[[1,0],[158,0],[183,.028],[221,.465],[248,.85],[281,1],[312,1]]);
 await graves(p);
 await sediment(p);
}

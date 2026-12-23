import bpy from 'bpy';
import {Geo,material,toObject,rng,V,TAU,noise3,fbm,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
const {sin,cos,abs,PI,max,min,pow,sqrt}=Math;
const vx=.9633,vy=-.2684;
const xyz=(s,d,z)=>[d*vx-s*vy,260+d*vy+s*vx,z];
const rise=(s,d)=>gauss(s,4100)*gauss(d+1070,2010);
const travel=[[1,0],[133,0],[152,.026],[179,.163],[217,.462],[255,.766],[288,1],[325,1.268]];
const arch=(ob,positions,factor=1)=>{
 ob.shape_key_add({name:'Still'});
 const lift=ob.shape_key_add({name:'Turning over',from_mix:false});
 const p=new Float32Array(positions);
 for(let i=0;i<p.length;i+=3){
  const d=p[i]*vx+(p[i+1]-260)*vy,s=-p[i]*vy+(p[i+1]-260)*vx;
  const r=rise(s,d)*factor;
  p[i+2]+=1430*r;p[i]+=205*r;p[i+1]+=87*r;
 }
 lift.data.foreach_set('co',p);lift.slider_max=1.5;
 keys(ob.data.shape_keys,'key_blocks["Turning over"].value',travel);
};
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
  const sweep=N.map(t,9.69,12.41,0,1,'SMOOTHSTEP');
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
  N.out(N.emit(N.vmath('ADD',amber,N.vmath('ADD',mist,slate))));
 });
}
async function sediment(p){
 const g=new Geo(),R=rng(34);
 // Four successive curtains with independent eddies, rooted in the surface.
 for(let j=0;j<4;j++){
  const base=-1660+j*317;
  g.surf(270,14,(u,v)=>{
   const s=(u-.5)*16400,d=base+120*sin(s*.0017+j)+53*sin(s*.0071+j);
   const h=flank(s,d)[0]-3,t=405+138*sin(s*.0034+j)+197*noise3(s*.0021,j,2);
   return [...xyz(s-v*v*72,d+v*110,h+v*t),u,v,j,j*.18];
  });
 }
 const veil=material('Above the plain',N=>{
  const d=N.dat(),t=N.attr('seconds','VIEW_LAYER').fac;
  const h=N.plus(N.map(t,4.49,5.26,0,.398,'SMOOTHSTEP'),N.map(t,5.03,6.96,0,.572,'SMOOTHSTEP'));
  const settle=N.map(t,7.32,12,1,.14);
  const v=N.minus(d.b,N.times(h,.47));
  const noise=N.noise(N.comb(N.times(d.a,58),N.times(v,1.71),N.plus(d.c,N.times(t,.091))),1.15,5,.54,.67).fac;
  const height=N.times(h,N.map(noise,.23,.79,.21,1.17));
  const fall=N.map(N.minus(height,d.b),-.03,.27,0,1);
  const cloud=N.times(N.times(fall,N.map(noise,.24,.73,.15,1)),N.map(d.b,0,.063));
  const edge=N.times(N.map(t,4.5,5.125,0,1,'SMOOTHSTEP'),settle);
  const alpha=N.times(N.times(edge,cloud),p.silt??.4);
  const crown=N.map(N.abs(N.minus(d.a,.51)),.167,.004,0,1,'SMOOTHSTEP');
  const col=N.mixc(crown,[.039,.099,.12],[.25,.122,.037]);
  N.out(N.mixs(alpha,N.glass0(),N.emit(col)));
 },{blend:true});
 const ob=await toObject(g,'The line of silt',{mats:[veil]});ob.visible_shadow=false;
 arch(ob,g.p,p.lift??1);
}
export async function below(p){
 const g=new Geo();
 g.surf(438,319,(u,v)=>{
  const s=(u-.5)*17000,d=v*6310-2950;
  const [z,ridge]=flank(s,d);
  return [...xyz(s,d,z),u,v,ridge,0];
 });
 const ob=await toObject(g,'The floor',{mats:[skin(p)]});
 arch(ob,g.p,p.lift??1);
 await sediment(p);
}

import {Geo,toObject,rng,material} from 'core.js';
export async function accrete(center){
 const g=new Geo(),R=rng(1906);
 const lime=material('The lamp | curled lime',N=>{
  const q=N.noise(N.coord(),192,4,.64).fac;
  const c=N.mixc(q,[.015,.022,.013],[.158,.175,.135]);
  N.out(N.adds(N.bsdf({'Base Color':c,Roughness:.8,Normal:N.bump(q,.56,.0007)}),N.emit([.033,.053,.049],N.times(.48,q))));
 });
 const fissure=material('The lamp | fine fractures',N=>N.out(N.emit([.001,.005,.006],.45)));
 // A continuous colony clings to the left and flows across the crown.
 for(let i=0;i<166;i++){
  const t=R(),a=-.48+2.42*t;
  const v=R.range(-.49,.36)+.24+.32*Math.sin(t*3.14);
  const r=(.58+.42*Math.sin(t*3.14))*R.range(.0014,.0049);
  const d=.0401-r*.49;
  g.sphere(-Math.cos(a)*Math.cos(v)*d,-Math.sin(v)*d,Math.sin(a)*Math.cos(v)*d,r,9,6,{sz:R.range(.68,1.14)});
 }
 g.mat=1;
 for(const path of [[[-.42,.67],[-.24,.45],[-.26,.29],[.06,.12],[.12,-.09],[.29,-.28],[.34,-.64]],[[.06,.12],[.27,.05],[.47,.18],[.72,.12]],[[.29,-.28],[.55,-.31],[.66,-.42]]]){
  const pts=[];
  for(let j=1;j<path.length;j++){
   for(let k=0;k<8;k++){
    const [x,z]=path[j].map((n,i)=>path[j-1][i]+(n-path[j-1][i])*k/8);
    pts.push([x,-Math.sqrt(1-x*x-z*z),z].map(a=>a*.04004));
   }
  }
  g.tube(pts,t=>.00085*(1-.81*t),6);
 }
 const o=await toObject(g,'The lamp | old calcium',{mats:[lime,fissure]});o.location=center;
 return o;
}

import bpy from 'bpy';
import {V,TAU,rng,smooth,gauss,clamp,lerp,fbm,material,Geo,toObject} from 'core.js';
import {shape} from './longwave.js';
import {edge} from './whaleback.js';
import {place,attach} from './folds4.js';
const D=bpy.data,C=bpy.context,{sin,cos,abs,max,min,PI,sqrt}=Math;
export async function pour(){
 const R=rng(7443);
 // The cloud's upper edge follows two broken parapets. Grains detach from the hide as they fall.
 const dust=material('Sediment | veil',N=>{
  const d=N.dat(),p=N.comb(N.times(d.a,2.72),N.times(d.b,5),d.c);
  const flow=N.attr('eddies','VIEW_LAYER').fac,shift=N.vmath('ADD',p,N.comb(N.times(flow,.29),N.times(flow,-1.66),N.times(flow,.41)));
  const turbulence=N.noise(shift,1.04,5,.63,.41).fac;
  const fine=N.noise(shift,6.7,3,.58,.76).fac;
  const edges=N.times(N.map(N.abs(N.minus(d.a,.5)),.5,.13,0,1,'SMOOTHSTEP'),N.map(d.b,0,.121,0,1,'SMOOTHSTEP'));
  const fade=N.map(N.plus(d.b,N.times(N.minus(turbulence,.5),.56)),1,.34,0,1,'SMOOTHERSTEP');
  const uneven=N.map(N.plus(turbulence,N.times(fine,.31)),.48,.83,.027,1);
  const alpha=N.times(N.times(uneven,fade),N.times(N.times(edges,d.d),N.times(N.clear(),N.attr('burial','VIEW_LAYER').fac)));
  const c=N.mixc(N.map(d.b,.08,.74),[.28,.47,.49],[.19,.35,.4]);
  N.out(N.adds(N.glass0(),N.emit(c,N.times(.067,alpha))));
 },{blend:true});
 const cloud=material('Suspended mud',N=>{
  const d=N.dat(),p=N.coord(),n=N.noise(p,1.18,4,.64,.43).fac;
  const a=N.times(N.pow(N.minus(1,N.facing(.52)),3.8),N.times(d.c,N.map(n,.28,.73,.12,1)));
  const edge=N.times(N.times(N.clear(),N.attr('burial','VIEW_LAYER').fac),a);
  N.out(N.adds(N.glass0(),N.emit([.22,.395,.45],N.times(.034,edge))));
 },{blend:true});
 const G=new Geo(),H=new Geo(),shiftG=[],shiftH=[];
 for(const [x0,w,start,L,strength] of [[12.4,3.16,8.69,16.4,.97],[-20,2.18,8.2,11.1,.71],[25.2,1.29,6.8,6.93,.43]]){
   function axis(v,sd=0){
    const t=start+v*L;
    const x=x0-.12*L*v*v+sin(v*6+sd*.17)*v*1.05;
    return {x,t};
   }
   for(let i=0;i<4;i++){
    const sd=R()*25,dx=R.gauss()*.57;
    G.surf(16,33,(u,v)=>{
     const h=axis(v,sd);
     const dw=w*(.72+v*2.8+sin(9*v+sd)*v*.66);
     const x=h.x+dx+dw*(u-.5)+.91*v*fbm(u*1.6,v*5,sd,3);
     const t=h.t+.55*sin(5*u+sd)*v;
     const p=place(x,t,.49+.092*i+.2*sin(5*u+3*v+sd)+v*v*(1.65+.7*sin(sd+6*u)));
     const q=place(x-1.65*v,t+4.1*v,.61+.13*i+v*v*(3.7+sin(sd+6*u)));
     q[2]-=1.1*v*v;shiftG.push(...V.sub(q,p));
     return [...p,u,v,sd,strength*(.75+.33*R())];
    });
   }
   for(let i=0;i<57;i++){
    const v=R.range(.19,.91),h=axis(v),x=h.x+R.gauss()*w*(.16+.48*v),t=h.t+.81*R.gauss();
    const p=place(x,t,.65+v*v*R.range(1.8,4.12)),q=place(x-1.93*v,t+4.6*v,.78+v*v*R.range(4.12,5.37));
    q[2]-=1.44*v*v;
    const f=.48+v*R.range(1.38,2.44),opacity=strength*smooth(.99,.42,v)*R.range(.31,1.18);
    H.surf(14,10,(u,vv)=>{
     const a=u*TAU,b=vv*PI,r=f*(1+.31*fbm(sin(a)*sin(b),cos(a)*sin(b),cos(b)+i,2));
     const d=[r*cos(a)*sin(b),r*sin(a)*sin(b),r*cos(b)*1.26];
     shiftH.push(...V.add(V.sub(q,p),V.mul(d,.36)));
     return [...V.add(p,d),u,vv,opacity,0];
    },{wrapU:true,flip:true});
   }
 }
 for(const [name,g,s,m] of [['Alluvium',G,shiftG,dust],['Cloudlets',H,shiftH,cloud]]){
  const o=await toObject(g,name,{mats:[m]});o.visible_shadow=false;attach(o);
  const q=new Float32Array(g.p.map((x,i)=>x+s[i]));
  shape(o,'Release',q,t=>smooth(2.38,9.1,t)*1.26-.48);
 }
}

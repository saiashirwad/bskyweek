import {Geo,fbm,gauss,smooth,rng,toObject,material,lerp,TAU,V} from 'core.js';
import {row,cue,ob} from 'world.js';
const {sin,cos,abs,pow,min,max,round,sqrt}=Math;
// In this wide view, the submerged ridges of a scale carry escarpments of sediment.
export function rise(){
 const o=ob('Ridge'),m=o.data,root=m.shape_keys.key_blocks.get('Rest');
 const p=new Float32Array(3*m.vertices.length);root.data.foreach_get('co',p);
 const dv=new Float32Array(p.length);
 for(const md of Array.from(o.modifiers)){md.show_render=false;md.show_viewport=false;}
 for(let i=0;i<p.length;i+=3){
   const x=-p[i],y=p[i+1],z=p[i+2],top=smooth(-17,3,z);
   const tilt=x-y*.37,bulk=5.3*gauss(tilt+6,13)+3.6*gauss(tilt-28,11)-3.68*gauss(x-14,8)-5*gauss(x+37,11);
   const erode=fbm(.081*x,.072*y,.056*z,6),n=fbm(.22*x,.16*y,.2*z,5);
   const lamina=fbm(.22*tilt,.068*y,3.5,5);
   const scale=fbm(.8*tilt,.47*y,z*.32,4);
   const e=top*(bulk+5.1*erode+2.28*n+1.34*scale+1.46*lamina);
   p[i+2]+=e;
   p[i+1]+=(.24*e+1.36*n)*smooth(1,13,y);
   dv[i+2]=.72+2.72*gauss(x-4,27)+.72*sin(.112*x+1.67)+1.1*gauss(x+44,22);
   dv[i+1]=.43*gauss(x-2,34)+sin(.063*x)*.54;
   dv[i]=.48*sin(.037*x+.42);
 }
 root.data.foreach_set('co',p);m.vertices.foreach_set('co',p);
 const key=o.shape_key_add({name:'The first breath',from_mix:false});
 const q=new Float32Array(p.length);for(let j=0;j<p.length;j++)q[j]=p[j]+dv[j];
 key.data.foreach_set('co',q);m.update();
 const pairs=Array.from({length:264},(_,i)=>[i+1,smooth(6.5,10.88,i/24)]);
 row(m.shape_keys,'key_blocks["The first breath"].value',pairs);
 function sample(j,k){
   const i=3*(857*round(k)+round(j));
   return [[-p[i],p[i+1],p[i+2]],[-dv[i],dv[i+1],dv[i+2]]];
 }
 return {sample,pairs};
}
export async function avalanche({sample,pairs}){
 const R=rng(47236),g=new Geo(),positions=[];
 const mist=material('Settled dust | slipping curtains',N=>{
  const d=N.dat(),time=N.attr('runoff','VIEW_LAYER').fac;
  const q=N.comb(N.times(d.a,3.2),N.minus(N.times(d.b,4.1),N.times(.71,time)),d.c);
  const co=N.vmath('ADD',q,N.vmath('SCALE',N.noise(q,1.14,3,.7).color,undefined,.65));
  const n=N.noise(co,1.16,4,.69,.47).fac;
  const sand=N.noise(co,8.7,3,.57,.4).fac;
  const edge=N.times(N.map(N.abs(N.minus(d.a,.5)),.49,.21,0,1,'SMOOTHSTEP'),N.map(d.b,.01,.13));
  const arrival=N.plus(N.times(d.d,.67),N.times(d.b,2.78));
  const age=N.minus(N.minus(time,arrival),N.times(.72,N.minus(n,.5)));
  const gate=N.times(N.map(age,.01,.69,0,1,'SMOOTHSTEP'),N.map(age,1.46,4.74,1,0,'SMOOTHSTEP'));
  const cloud=N.map(N.plus(n,N.times(.32,sand)),.46,.89,.021,1);
  const a=N.times(gate,N.times(edge,N.times(cloud,N.map(d.b,.34,1,1,0))));
  N.out(N.adds(N.glass0(),N.emit([.14,.28,.31],N.times(a,.19))));
 },{blend:true});
 for(let j=0;j<57;j++){
  const c=R.range(257,592),l=R.range(56,87),span=R.range(6,25),drop=R.range(34,94);
  const seed=R()*12,delay=R(),lean=R.range(-12,12);
  const n=g.n;
  g.surf(18,44,(u,v)=>{
   const t=c+(u-.5)*span*(.56+v)+v*lean+sin(v*7+seed)*v*3.24;
   const a=l+v*drop+4.7*fbm(.077*t,seed,7);
   const [[x,y,z],delta]=sample(t,a);positions.push(delta);
   const dist=.18+v*(.97+.49*sin(3.6*u+seed))+.33*fbm(.11*t,.62*v,seed);
   return [x,y+dist*sin(a*.0114-.48),z+dist*cos(a*.0114-.48),u,v,seed,delay];
  });
 }
 const o=await toObject(g,'The long fall',{mats:[mist]});o.visible_shadow=false;
 o.shape_key_add({name:'Rest'});
 const k=o.shape_key_add({name:'Lift',from_mix:false}),p=new Float32Array(g.p);
 for(let i=0;i<positions.length;i++)for(let j=0;j<3;j++)p[i*3+j]+=positions[i][j];
 k.data.foreach_set('co',p);row(o.data.shape_keys,'key_blocks["Lift"].value',pairs);
 cue('runoff',[[1,-6.5],[157,0],[264,107/24]]);
 row(o,'hide_render',[[1,1],[156,1],[157,0]]);
}

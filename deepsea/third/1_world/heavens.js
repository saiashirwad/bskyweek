import {Geo,material,toObject,V,rng} from 'core.js';
const {sin,cos,PI}=Math;
// The air is clearest overhead, with a narrow salt haze at the horizon.
// Both spheres share the same occulted sun.
export async function heavens(p){
 const sun=V.norm(p.sun??[-.887,.361,.52]);
 const air=(N,color)=>{
  const inc=N.geom('Incoming'),z=N.times(-1,N.sep(inc)[2]);
  const sp=N.noise(N.vmath('MULTIPLY',inc,[6,7,39]),1,6,.63,.31).fac;
  const f=N.map(z,-.002,.138,.69,0,'SMOOTHSTEP');
  const veil=N.times(N.map(z,.124,.025,0,1),N.map(sp,.29,.681,.01,.27));
  const mist=N.plus(f,veil);
  const scatter=N.map(N.sep(inc)[0],-.46,.42,.041,.24);
  const blue=N.vmath('SCALE',[.49,.71,.84],undefined,N.times(scatter,N.map(z,.003,.115,.68,.037)));
  const sky=N.vmath('ADD',N.mixc(mist,color,[.029,.053,.062]),blue);
  const [u,v]=N.sep(N.coord('Window')),cloud=N.noise(N.comb(N.times(u,3),N.times(v,23),.17),1,6,.59,.8).fac;
  const cirrus=N.times(N.map(v,.75,.32,0,.21),N.map(cloud,.43,.77));
  const haze=N.times(N.map(z,.051,0,0,1,'SMOOTHSTEP'),N.map(sp,.182,.71,.27,1));
  return N.mixc(N.plus(haze,cirrus),sky,[.047,.067,.08]);
 };
 const stars=new Geo(),R=rng(455);
 for(let i=0;i<750;i++){
  const x=R.range(-2500,2500),y=4250,z=R.range(80,1350),r=R.range(.34,1.35),l=.026+R()**9*.52;
  const k=stars.n;
  for(const [u,v] of [[-1,-1],[1,-1],[0,1]])stars.vert(x+r*u,y,z+r*v,l);
  stars.face(k,k+1,k+2);
 }
 const sky=material('Higher air',N=>{
  const p=N.geom('Incoming'),n=N.noise(p,11,6,.67,.22).fac;
  const d=N.sep(p)[2],field=N.map(d,-.26,0,.05,.67);
  const color=N.mixc(N.times(n,field),[.00039,.0013,.003],[.009,.022,.03]);
  N.out(N.emit(air(N,color)));
 });
 const seeds=material('Cold stars',N=>N.out(N.emit(air(N,N.vmath('SCALE',[.77,.84,1],undefined,N.dat().a)))));
 const g=new Geo();g.box(0,5000,0,16000,30,10000);
 await toObject(g,'Midnight',{mats:[sky]});
 await toObject(stars,'A little light gets through',{mats:[seeds]});
 for(const big of [true,false]){
  const o=big?p.center??[396,2320,-782]:[-655,2010,355];
  const r=big?p.radius??1340:37;
  const m=material(big?'Cyclonic bands':'Sea of ice',N=>{
   const normal=N.geom('Normal'),eye=N.geom('Incoming');
   const mu=N.max(0,N.vmath('DOT_PRODUCT',normal,eye));
   const lit=N.vmath('DOT_PRODUCT',normal,sun);
   const base=N.map(lit,-.13,.62,.013,1,'SMOOTHSTEP');
   const edge=N.pow(N.minus(1,mu),4.2);
   if(!big){
    const detail=N.noise(normal,5,8,.63,.2).fac;
    const radiance=N.times(N.map(lit,-.035,.45,.007,.88),N.map(detail,.2,.78,.34,1.16));
    N.out(N.emit(air(N,N.vmath('SCALE',[.65,.87,1],undefined,radiance))));return;
   }
   const pole=V.norm([.193,.46,.87]),lat=N.vmath('DOT_PRODUCT',normal,pole);
   const wind=N.noise(normal,5,8,.67,1.3).fac;
   const turbulent=N.plus(lat,N.times(.051,N.minus(wind,.5)));
   const line=N.comb(N.times(turbulent,36),N.times(.42,wind),2);
   const stripes=N.noise(line,1,6,.61,.25).fac;
   const band=N.noise(line,.174,4,.55,.15).fac;
   const storms=N.plus(N.times(.61,stripes),N.times(.39,band));
   const tint=N.mixc(N.map(storms,.31,.69),[.112,.239,.284],[.61,.688,.692]);
   const flux=N.times(N.times(base,p.power??.39),N.map(storms,.3,.7,.25,1.27));
   const limb=N.times(N.times(edge,N.map(lit,-.14,.52,.005,1)),.66);
   const light=N.vmath('ADD',N.vmath('SCALE',tint,undefined,flux),N.vmath('SCALE',[.55,.79,1],undefined,limb));
   N.out(N.emit(air(N,light)));
  });
  const ball=new Geo();ball.sphere(...o,r,big?304:80,big?192:44);
  await toObject(ball,big?'The primary':'The other moon',{mats:[m]});
 }
}

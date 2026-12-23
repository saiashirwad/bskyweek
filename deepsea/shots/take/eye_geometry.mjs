// Build buffers outside Blender, then append the meshes through Baku.
import fs from 'node:fs';
const js=fs.readFileSync('../../lib/core.js','utf8').split('// ---------------------------------------------------------------- math')[1].split('export async function toObject')[0];
const {Geo,noise3,rng,clamp,smooth,lerp,TAU}=new Function(js.replaceAll('export ','')+';return {Geo,noise3,rng,clamp,smooth,lerp,TAU}')();
function write(name,g){
 const p=Buffer.alloc(g.n*28),f=Buffer.alloc(g.fv.length*4+g.fs.length);
 for(let i=0;i<g.n;i++){
   for(let j=0;j<3;j++)p.writeFloatLE(g.p[3*i+j],28*i+j*4);
   for(let j=0;j<4;j++)p.writeFloatLE(g.dat[4*i+j],28*i+12+j*4);
 }
 let k=0,o=0;for(let n of g.fs){f[o++]=n;while(n-->0){f.writeInt32LE(g.fv[k++],o);o+=4}}
 fs.writeFileSync('eye_'+name+'.ply',Buffer.concat([Buffer.from('ply\nformat binary_little_endian 1.0\nelement vertex '+g.n+'\nproperty float x\nproperty float y\nproperty float z\nproperty float da\nproperty float db\nproperty float dc\nproperty float dd\nelement face '+g.fs.length+'\nproperty list uchar int vertex_indices\nend_header\n'),p,f]));
 console.log(name,g.n,g.fs.length)
}
const {sin,cos,exp,abs,hypot,max,min,pow}=Math,R=rng(9876),G=x=>exp(-x*x);
const pol=(a,r,h)=>[r*cos(a),r*sin(a),h],n=(a,m,t=0)=>noise3(m*cos(a),m*sin(a),t);
const scallop=a=>9.18+.36*n(a,3)+.24*n(a,7)+(.24+.32*n(a,4,5))*sin(14*a+1.4*sin(4*a)+.74*sin(7*a))+.105*n(a,24,2);
const crypts=Array.from({length:512},()=>[]);
for(let i=0;i<530;i++){
 let a=R()*TAU,t=i<148?.29+.08*R.gauss():R.range(.065,.79),w=.003+R()**4*(i<148?.035:.017),h=w*R.range(.55,2.2);
 for(let k=Math.floor((a-2*w)*512/TAU);k<=Math.ceil((a+2*w)*512/TAU);k++)crypts[(k+512)%512].push([a-TAU*Math.floor(k/512),t,w,h,R.range(.7,1.6)]);
}
const band=a=>.312+.054*sin(6*a+.7*sin(4*a))+.058*n(a,11)+.038*n(a,26,1);
function surface(a,t,bridge=0){
 a=(a+TAU)%TAU;
 const r=lerp(scallop(a),37.4+.48*n(a,6,2),t),q=band(a);
 let chasm=0;
 for(let [x,y,w,h,b] of crypts[Math.floor(a*512/TAU)]){
  const d=((a-x)/w)**2+((t-y)/h)**2;
  if(d<2.5)chasm=max(chasm,smooth(1.66,.32,d)*b);
 }
 const p=a+smooth(.003,.13,t)*(.037*sin(10*t+1.65*sin(6*a))+.031*n(a,4,7*t)+.009*n(a,19,t*11)+.003*n(a,39,t*22));
 const b=n(a,12,t*4),f=n(a,64,t*7),g=n(a,178,t*9),j=n(a,367,t*15);
 const ring=G((t-q-.029*f)/.045), lip=G((t-.027-.009*b)/.018),folds=smooth(.55,.89,t);
 const rib=.49*b+.47*f+.33*g+.16*j;
 const relief=1.34*ring+.47*lip+1.81*rib+.28*n(a,32,42*t)-.48*G((t-q+.09)/.04);
 let h=-.00385*r*r+smooth(0,.056,t)*relief-1.03*G(t/.017)-3*chasm*(1-.78*bridge)+.33*sin(t*91+7*b)*folds;
 const c=clamp(.48+rib+.17*lip+.13*ring-.97*chasm);
 const fire=(.21+1.38*smooth(-.1,.41,g+.27*f)+.79*lip+.34*ring)*smooth(.94,.46,t)*smooth(0,.013,t)*smooth(1,.06,chasm);
 return [...pol(p,r,h),c,t,clamp(.86-1.2*t+b),fire];
}
{
 const g=new Geo(); g.surf(2208,224,(u,t)=>surface(u*TAU,t),{flip:true,wrapU:true});
 // Soft return of the sphincter into the black of the pupil.
 g.surf(1104,14,(u,t)=>{
   const a=u*TAU,d=scallop(a),r=d-.14*sin(Math.PI*t)+.11*t;
   return [...pol(a,r,-.00385*d*d-1.03-1.66*t),.3,.002,1,.17*(1-t)**4]
 },{wrapU:true});
 // Fibres diverge and rejoin over the stroma. Siblings share both insertion points.
 function filament(a,start,end,thick,split,phase,bright,arch,kind=0){
  const m=Math.floor(10+64*(end-start)),path=[],side=R.range(-1,1);
  for(let i=0;i<=m;i++){
    let u=i/m,v=sin(Math.PI*u),t=lerp(start,end,u),b=a+v*(split+.009*sin(phase+u*7)*side)+.005*sin(phase+u*4);
    if(kind){b=a+u*.18;t=band(b)+.017*sin(phase+u*11)+split}
    const pt=surface(b,t,arch*v);pt[2]+=v*(arch*.74+.12*sin(phase+u*13))-.22*(1-v);
    path.push(pt)
  }
  g.surf(5,m,(u,v,i,k)=>{
   let [x,y,h,f,t,b,c]=path[k],e=thick*(.04+.96*Math.pow(sin(Math.PI*v),.5))*(.93+.17*sin(phase+v*16)),d=e*cos(u*TAU),z=e*sin(u*TAU);
   return [x-y*d/hypot(x,y),y+x*d/hypot(x,y),h+z,clamp(f*.5+.38+.21*sin(u*TAU)),t,b,(.23+c*.31)*bright]
  },{wrapU:true})
 }
 for(let i=0;i<1180;i++){
  let a=TAU*R(),s=R()**2*.66+.014,e=min(.996,s+R.range(.08,.42)),thick=R.range(.025,.103),phase=R()*TAU,arch=R.range(.06,.96);
  const split=R.range(-.036,.036),bright=R.range(.11,1.38);
  filament(a,s,e,thick,split,phase,bright,arch);
  if(R()<.73)filament(a,s,e,thick*.61,split+R.range(-.032,.032),phase,bright*.61,arch*.76);
 }
 for(let i=0;i<200;i++)filament(TAU*R(),0,.3,R.range(.027,.116),R.range(-.04,.04),TAU*R(),R.range(.12,.98),.5,1);
 write('iris',g)
}
{
 // A continuous skin. Each furrow has a different profile and path around the orbit.
 const g=new Geo();g.surf(1024,320,(u,t)=>{
  const a=u*TAU,w=.43*sin(3*a+.47)+.71*sin(2*a+.2)+.19*sin(6*a-.34)+.09*sin(11*a+.32);
  const hood=pow(.5+.5*cos(a-1.68),13),edge=smooth(.037,.20,t);
  const r=31.55+t*46+w-2.7*hood*G((t-.075)/.116);
  let h=-9+smooth(0,.083,t)*13.6+smooth(.068,.43,t)*10.8;
  h+=1.64*hood*G((t-.115)/.083)+.66*sin(3*a+.2)+edge*(1.12*n(a,5,t*2)+.48*n(a,10,t*5));
  let fold=0;
  for(let [i,width] of [.043,.063,.082,.094,.105].entries()){
    let b=[.088,.187,.312,.478,.679][i];
    b+=width*(edge*(.5*n(a,3.8,4*i)+.13*n(a,10,i))+.14*sin(3*a+i));
    let x=(t-b)/width;
    h+=(i===0?1.25:2.38)*G(x*.94)-.91*G((x-.92)*1.87);
    fold+=G((x-.88)*2);
  }
  h+=edge*(.14*n(a,24,t*17)+.11*n(a,85,t*56)+.1*fold*sin(522*t+4*n(a,11,t*5)));
  return [...pol(a,r,h),fold,t,0,0]
 },{flip:true,wrapU:true});write('hide',g);
}
{
 const U=1408,T=262,map=new Float32Array(U*(T+1));
 const rnd=rng(113);
 // Capillaries are painted into the tissue's own grid, so they travel with each fold.
 function branch(a,t,slope,length,width,depth){
  let x=a*U/TAU,y=t*T,b=slope;
  for(let i=0;i<length*T;i++){
   const z=width*(1-.75*i/(length*T)),r=2+Math.ceil(z*2);
   for(let ix=Math.floor(x)-r+min(0,Math.floor(b));ix<=x+r+max(0,b);ix++)for(let iy=Math.floor(y)-r;iy<=y+r;iy++){
    if(iy>T||iy<0)continue;
    let j=iy*U+((ix%U)+U)%U;
    const lambda=clamp((b*(ix-x)-(iy-y))/(b*b+1));
    const dist=hypot(ix-x-lambda*b,iy-y+lambda);
    map[j]=max(map[j],smooth(.04,.68,z)*G(dist/(.74+z)));
   }
   x+=b;y-=1;b+=.26*rnd.gauss()+.16*(slope-b);
   if(depth>0&&rnd()<.053)branch(x*TAU/U,y/T,b+rnd.pick([-1,1])*rnd.range(.85,1.7),length*rnd.range(.18,.44),z*.69,depth-1);
  }
 }
 for(let i=0;i<43;i++)branch(TAU*rnd(),1,rnd.range(-.75,.75),rnd.range(.32,.94),rnd.range(.85,2.13),3);
 const g=new Geo();g.surf(U,T,(u,t,i,j)=>{
   const a=u*TAU,r=t*39,rough=n(a,7,t*3),vein=map[i+U*j];
   return [...pol(a,r,4.73-.0057*r*r+.19*t*rough+.073*vein),u,t,rough,vein]
 },{flip:true,wrapU:true});
 write('veil',g)
}

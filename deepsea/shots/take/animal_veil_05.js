import {Geo,rng,TAU,toObject,material,smooth,lerp,gauss} from 'core.js';
import {channel,sceneKey} from './rig.js';
const {sin,cos,PI,abs,max,min,sqrt}=Math;
export async function veil(K){
 const g=new Geo(),R=rng(7182),mats=[];
 for(const [name,depth,warm,cold] of [['Hyaline film',.25,.19,.023],['Lamellae',.25,.16,.063],['Vascular tree',.69,.014,.012],['Vesicles',.83,.008,.007],['Hem',.19,.13,.27]]){
  mats.push(material('Diaphane | '+name,N=>{
   const P=N.geom('Position'),ray=N.geom('Incoming');
   const along=N.over(N.minus(N.sep(P)[0],3.5),N.sep(ray)[0]);
   const hit=N.vmath('SUBTRACT',P,N.vmath('SCALE',ray,undefined,along));
   const dist=N.vmath('LENGTH',N.vmath('SUBTRACT',hit,[3.5,0,6.3]));
   const lit=N.map(dist,1.3,8.9,1,0,'SMOOTHSTEP');
   const t=N.attr('veil_pass','VIEW_LAYER').fac,edge=N.pow(N.facing(.46),1.61);
   const pos=N.coord(),q=N.noise(pos,.078,4,.63).fac;
   const phase=N.minus(N.times(N.sep(pos)[0],TAU/280),N.times(N.attr('tide_seconds','VIEW_LAYER').fac,TAU/7.48));
   const pulse=N.map(N.sin(N.plus(phase,N.times(q,.61))),.74,1,0,1,'SMOOTHSTEP');
   const density=N.plus(N.plus(.49,N.times(.83,q)),N.times(edge,.75));
   const absorb=N.times(depth,N.times(t,N.times(density,N.plus(.48,N.times(lit,.79)))));
   const transmit=N.mixc(absorb,[1,1,1],[.045,.098,.13]);
   const golden=N.emit([.92,.46,.15],N.times(N.times(t,lit),N.times(warm,density)));
   const rim=N.plus(N.plus(1,N.times(pulse,1.42)),N.times(edge,name==='Hyaline film'?6.37:1.13));
   const blue=N.emit([.052,.51,.74],N.times(N.times(t,cold),N.times(rim,N.minus(1,N.times(.86,lit)))));
   N.out(N.adds(N.glass0(transmit),N.adds(golden,blue)));
  },{blend:true}));
 }
 // A gathered purse with a loose, turning lip. The canopy folds in depth,
 // doubles back at the selvage, then hangs in a long lobe on the far side.
 const point=(u,v,offset=0)=>{
  const bell=max(0,sin(u*PI))**.51,end=1-bell;
  const flute=sin(47*u+3.1*v+2*cos(13*u)),curl=sin(19*u-2*v);
  const a=140*(u*2-1),b=v*bell,lobe=gauss(u-.21,.119);
  const h=42+17*cos(12*u-3)+18*lobe+5*flute;
  const drape=11*sin(8*u-1.3)+6*cos(16*u);
  const z=lerp(-51+3*flute+2*curl-21*lobe,h+10*curl+2*sin(78*u),.5+.5*v)*bell+end*(-8+26*cos(6*u+1));
  return [a+bell*(12*curl+6*flute*v*v+7*b)+v*end*2,
   16*sin(9*u+1)+13*b*b+8.6*flute*bell+13*curl+offset,
   z+drape*bell*(v+1)*.74+6.7*bell*sin(8.6*v+4*u)*v*v];
 };
 const line=(a,b,r,n=14)=>{
  const pts=[];
  for(let j=0;j<=n;j++){
   const v=j/n,u=lerp(a[0],b[0],v)+.011*sin(PI*v)*sin(29*a[0]+v*2);
   pts.push(point(u,lerp(a[1],b[1],v),-.62));
  }
  g.tube(pts,t=>r*(1-.76*t),5,{cap:false});
 };
 g.surf(224,48,(u,v)=>[...point(u,v*2-1),u,v]);
 for(const s of [-1,1]){
  g.mat=4;
  g.tube(Array.from({length:225},(_,i)=>point(i/224,s)),t=>.19+.12*sin(t*PI),5);
  g.mat=1;
  for(let k=0;k<15;k++){
   const u=(k+.61+R.gauss()*.165)/16,span=sin(PI*u);
   line([u,-.31],[u+.063*span*cos(11*u),s],.34+.41*span,32);
  }
 }
 g.mat=2;
 const meridian=u=>-.36+.13*sin(u*11);
 g.tube(Array.from({length:209},(_,k)=>point(k/208,meridian(k/208),-1)),t=>.18+.79*sin(t*PI)**2,7);
 function branch(u,v,s,side,h,r,iter){
  if(u<.018||u>.982||abs(v)>.95)return;
  const a=max(.01,min(.99,u+side*h*R.range(.065,.17))),b=max(-.99,min(.99,v+s*h));
  line([u,v],[a,b],r,9);
  if(iter>0)for(const q of [-1,1])branch(a,b,s,q,h*R.range(.53,.75),r*.64,iter-1);
 }
 for(const s of [-1,1])for(let j=0;j<14;j++){
  const u=.049+j*.068+R.gauss()*.01;
  branch(u,meridian(u),s,j%2?1:-1,R.range(.26,.44)*(s===1?1.28:.75),.61,3);
 }
 g.mat=3;
 for(const u of [.265,.389,.563,.71]){
  for(let j=0;j<5;j++){
   const r=R.range(.86,2.73),v=meridian(u)+.08*sin(j*4)+R.gauss()*.05;
   g.push(Geo.trs(point(u+.012*(j-2),v,-.9),[.2,.7*sin(j),0],[1.11,.56,1.61]));
   g.sphere(0,0,0,r,13,8);g.pop();
  }
 }
 const o=await toObject(g,'Drift | transparent veil',{mats});o.parent=K;o.visible_shadow=false;
 const at=fn=>Array.from({length:39},(_,j)=>[463+j*7,fn((462+j*7)/24)]);
 channel(o,'location',at(t=>-185-27*(t-22)),0);
 channel(o,'location',at(t=>-55-32*(t-22)),1);
 channel(o,'location',at(t=>136+1.5*cos(t-22)+11.5*smooth(24.8,28.3,t)),2);
 channel(o,'rotation_euler',at(t=>-.28-.045*(t-22)),2);
 channel(o,'scale',at(t=>(122+11.7*(t-22))/140),0);
 o.shape_key_add({name:'Slack'});
 for(let k=0;k<2;k++){
  const key=o.shape_key_add({name:k?'Recoil':'Swell',from_mix:false}),p=new Float32Array(g.p);
  for(let i=0;i<p.length;i+=3){
   const u=(p[i]+140)/280,v=p[i+2]/58,a=TAU*u+.43*v+PI*k*.5;
   p[i]+=6.2*cos(a)*v;p[i+1]+=13.3*cos(a)+5.14*v*sin(a);p[i+2]+=(4+15*smooth(-1,1,v))*sin(a);
  }
  key.data.foreach_set('co',p);key.slider_min=-1;
  channel(o.data.shape_keys,'key_blocks["'+key.name+'"].value',at(t=>sin((t-21)*TAU/7.48+PI*k*.5)));
 }
 sceneKey('veil_pass',[[391,0],[489,0],[504,.13],[535,.94],[577,1],[650,.96],[673,.73],[696,.12],[712,0]]);
 channel(o,'hide_render',[[391,1],[489,1],[490,0],[711,0],[712,1]]);
 return g.n;
}

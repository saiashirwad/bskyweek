import {Geo,V,rng,TAU,toObject,material,smooth,lerp,gauss,fbm} from 'core.js';
import {channel,sceneKey} from './rig.js';
const {sin,cos,PI,abs,max,sqrt}=Math;
export async function veil(K){
 const g=new Geo(),R=rng(7182),mats=[];
 for(const [name,depth,brightness] of [['Hyaline film',.095,.012],['Lamellae',.37,.044],['Vascular tree',.59,.057],['Vesicles',.61,.088]]){
  mats.push(material('Diaphane | '+name,N=>{
   // Continue the view ray to the aperture plane. Ribs are seen in transmitted light.
   const P=N.geom('Position'),ray=N.geom('Incoming');
   const along=N.over(N.minus(N.sep(P)[0],3.34),N.sep(ray)[0]);
   const hit=N.vmath('SUBTRACT',P,N.vmath('SCALE',ray,undefined,along));
   const dist=N.vmath('LENGTH',N.vmath('SUBTRACT',hit,[3.34,0,6.3]));
   const lit=N.map(dist,1.86,8.1,1,0,'SMOOTHSTEP'),bright=N.map(dist,1.35,3,1,0,'SMOOTHSTEP');
   const t=N.attr('veil_pass','VIEW_LAYER').fac,edge=N.pow(N.facing(.41),2.2);
   const q=N.noise(N.coord(),.18,4,.63).fac;
   const veins=N.plus(.39,N.times(.86,q));
   const strength=N.times(t,N.times(veins,N.plus(N.plus(.023,N.times(.96,lit)),N.times(edge,.37))));
   const colour=N.mixc(lit,[.094,.41,.48],[.67,.42,.189]);
   const absorb=N.times(depth,N.times(strength,N.plus(.56,N.times(bright,.74))));
   const transmit=N.mixc(absorb,[1,1,1],[.07,.16,.21]);
   const response=N.times(N.times(N.clear(),strength),N.plus(brightness,N.times(.056,edge)));
   N.out(N.adds(N.glass0(transmit),N.emit(colour,response)));
  },{blend:true}));
 }
 const point=(u,v,z=0)=>{
  const bell=max(0,sin(u*PI))**.57,flute=sin(88*u+2*v+1.8*cos(13*u)),fork=gauss(u-.21,.088);
  const a=140*(u*2-1),b=v*bell;
  const width=v>0?53+12*cos(14*u)+3.2*flute:43+17*sin(11*u+1)-22*fork+4*flute;
  return [a+b*b*(9*cos(u*9)+4*sin(u*19))+v*3,8*sin(9*u+1)+13*b*b+4*b*flute+z,
   13*sin(8*u-.78)+6*cos(16*u)+b*width+13*(1-u)+5*sin(27*u+v)*abs(b)**3];
 };
 const line=(a,b,r,n=14)=>{
  const pts=[];
  for(let j=0;j<=n;j++){
   const v=j/n,u=lerp(a[0],b[0],v)+.011*sin(PI*v)*sin(29*a[0]+v*2);
   pts.push(point(u,lerp(a[1],b[1],v),-.44));
  }
  g.tube(pts,t=>r*(1-.79*t),5,{cap:false});
 };
 g.surf(192,32,(u,v)=>[...point(u,v*2-1),u,v]);
 g.mat=1;
 for(const s of [-1,1]){
  g.tube(Array.from({length:189},(_,i)=>point(i/188,s)),t=>.25+.14*sin(t*PI),5);
  for(let k=0;k<41;k++){
   const u=(k+.61+R.gauss()*.094)/42,span=sin(PI*u);
   const pts=[];
   for(let i=0;i<=22;i++){
    const t=i/22,arc=u+.038*span*sin(3.8*u+1)*t*(2-t);
    pts.push(point(arc,s*t,-.33));
   }
   g.tube(pts,t=>(.29+.44*span)*(1-.88*t),6);
   if(k%4===2)line([u,.2*s],[u+.021,.91*s],.34);
  }
 }
 g.mat=2;
 g.tube(Array.from({length:120},(_,k)=>point(k/119,.063*sin(k*.25),-1)),t=>.23+.89*sin(t*PI)**2,7);
 function branch(u,v,s,side,h,r,iter){
  if(u<.018||u>.982||abs(v)>.95)return;
  const a=u+side*h*R.range(.09,.19),b=v+s*h;
  line([u,v],[a,b],r,8);
  if(iter>0)for(const q of [-1,1])branch(a,b,s,q,h*R.range(.46,.75),r*.64,iter-1);
 }
 for(const s of [-1,1])for(let j=0;j<12;j++)branch(.074+j*.076+R.gauss()*.01,0,s,j%2?1:-1,R.range(.24,.41),.62,3);
 g.mat=3;
 for(const u of [.265,.389,.563,.71]){
  for(let j=0;j<5;j++){
   const r=R.range(.86,3.13),v=.08*sin(j*4)+R.gauss()*.061;
   g.push(Geo.trs(point(u+.012*(j-2),v,-.9),[.2,.7*sin(j),0],[1.11,.56,1.61]));
   g.sphere(0,0,0,r,13,8);g.pop();
  }
 }
 const o=await toObject(g,'Drift | transparent veil',{mats});o.parent=K;o.visible_shadow=false;
 o.rotation_euler=[0,.135,-.39];
 const at=fn=>Array.from({length:39},(_,j)=>[463+j*7,fn((462+j*7)/24)]);
 channel(o,'location',at(t=>-282+1.55*(t-24)),0);
 channel(o,'location',at(t=>-232-1.77*(t-24)),1);
 channel(o,'location',at(t=>95+1.2*(t-24)),2);
 o.shape_key_add({name:'Slack'});
 for(let k=0;k<2;k++){
  const key=o.shape_key_add({name:k?'Recoil':'Swell',from_mix:false}),p=new Float32Array(g.p);
  for(let i=0;i<p.length;i+=3){
   const u=(p[i]+140)/280,v=p[i+2]/58,a=TAU*u+.43*v+PI*k*.5;
   p[i]+=4.2*cos(a)*v;p[i+1]+=10.3*cos(a)+3.14*v*sin(a);p[i+2]+=15.6*sin(a)+6.4*cos(a+v*2.1)*v;
  }
  key.data.foreach_set('co',p);key.slider_min=-1;
  channel(o.data.shape_keys,'key_blocks["'+key.name+'"].value',at(t=>sin((t-21)*TAU/7.48+PI*k*.5)));
 }
 sceneKey('veil_pass',[[391,0],[479,0],[504,.18],[535,.94],[577,1],[634,.91],[665,.54],[688,.09],[706,0]]);
 channel(o,'hide_render',[[391,1],[479,1],[480,0],[705,0],[706,1]]);
 return g.n;
}

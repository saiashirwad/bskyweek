import {Geo,rng,TAU,toObject,material,smooth,lerp,gauss} from 'core.js';
import {channel,sceneKey} from './rig.js';
const {sin,cos,PI,abs,max,min,sqrt}=Math;
export async function veil(K){
 const g=new Geo(),R=rng(7182),mats=[];
 for(const organ of [false,true]){
  mats.push(material('Medusa | '+(organ?'Gastric cavity':'Peritoneum'),N=>{
   const P=N.geom('Position'),ray=N.geom('Incoming');
   const along=N.over(N.minus(N.sep(P)[0],3.5),N.sep(ray)[0]);
   const hit=N.vmath('SUBTRACT',P,N.vmath('SCALE',ray,undefined,along));
   const dist=N.vmath('LENGTH',N.vmath('SUBTRACT',hit,[3.5,0,6.3]));
   const lit=N.map(dist,1.3,8.9,1,0,'SMOOTHSTEP');
   const t=N.attr('veil_pass','VIEW_LAYER').fac,edge=N.facing(.45);
   const d=N.dat(),pos=N.comb(N.times(N.minus(d.a,.5),360),N.times(N.minus(d.b,.5),220),N.times(N.minus(d.c,.5),260));
   const q=N.noise(pos,.046,3,.62).fac;
   if(organ){
    const soft=N.map(edge,.08,.72,1,0,'SMOOTHSTEP');
    const opacity=N.times(t,N.times(soft,N.times(q,N.plus(.16,N.times(.73,lit)))));
    const tr=N.mixc(opacity,[1,1,1],[.26,.043,.018]);
    N.out(N.adds(N.glass0(tr),N.emit([.205,.041,.01],N.times(.19,N.times(opacity,lit)))));
    return;
   }
   // Nutrient canals contract with the membrane. Rest coordinates keep
   // the cells attached even across the returning lip of the bell.
   const core=N.map(N.abs(N.sep(pos)[0]),18,123,1,0,'SMOOTHSTEP');
   const drift=N.noise(pos,.043,2,.48).color;
   const p=N.vmath('ADD',pos,N.vmath('SCALE',drift,undefined,13.8));
   const vein=(s,width)=>N.map(N.voronoi(p,s,'DISTANCE_TO_EDGE').dist,0,width,1,0,'SMOOTHSTEP');
   const net=N.max(vein(.068,.037),N.times(N.times(core,.68),vein(.134,.044)));
   const veinMask=N.times(net,N.plus(.3,N.times(.7,lit)));
   const phase=N.minus(N.times(N.sep(pos)[0],TAU/280),N.times(N.attr('tide_seconds','VIEW_LAYER').fac,TAU/7.48));
   const pulse=N.map(N.sin(N.plus(phase,N.times(q,.61))),.74,1,0,1,'SMOOTHSTEP');
   const patch=N.map(N.noise(pos,.016,2,.56).fac,.47,.68,0,1,'SMOOTHSTEP');
   const fresnel=N.times(N.pow(edge,2.35),patch);
   const thick=N.plus(N.plus(.32,N.times(.89,q)),N.plus(N.times(.55,edge),N.times(.36,d.d)));
   const absorb=N.times(t,N.plus(N.times(thick,N.plus(.067,N.times(lit,.093))),N.times(.37,veinMask)));
   const transmit=N.mixc(absorb,[1,1,1],[.123,.055,.038]);
   const film=N.times(t,N.minus(1,N.times(.83,veinMask)));
   const golden=N.emit([.92,.46,.15],N.times(N.times(film,lit),N.times(.109,thick)));
   const body=N.plus(.004,N.times(.012,N.times(q,N.plus(1,N.times(1.68,pulse)))));
   const rim=N.plus(N.times(.081,fresnel),N.times(.016,N.times(d.d,patch)));
   const blue=N.emit([.059,.48,.69],N.times(N.times(film,N.plus(body,rim)),N.minus(1,N.times(.87,lit))));
   N.out(N.adds(N.glass0(transmit),N.adds(golden,blue)));
  },{blend:true}));
 }
 // The bell turns down from a single apex and curls back into the cavity.
 // The rim is a continuous part of the skin, with a five-unit rolled edge.
 const point=(u,v)=>{
  const a=TAU*u,t=min(1,v/.89),lip=max(0,(v-.89)/.11),b=t*1.988,r=sin(b);
  const x=cos(a)*r,y=sin(a)*r;
  const tuck=sin(4*a+1.4*t+.8*cos(3*a))*r*r,pleat=cos(8*a+3*t)*r**3;
  const gathered=1+.07*tuck+.025*pleat;
  const turn=lip*PI*1.16;
  const X=139*x*gathered-10*cos(b)+5*tuck-4.3*cos(a)*(1-cos(turn));
  const Y=58*y*(1+.21*tuck)+11*sin(6*x)+7*tuck+5*pleat-4.3*sin(a)*(1-cos(turn));
  const fall=17*sin(x*4.86+.61)+9*cos(8*x+1.31*y)+9.4*tuck;
  const Z=-15+77*cos(b)+fall*(1-.66*t*t)-8*x+7*pleat*t-3.9*sin(turn)+9*y*t;
  return [X,Y,Z];
 };
 g.surf(232,80,(u,v)=>[...point(u,v),0,0,0,smooth(.80,.95,v)],{wrapU:true,flip:true});
 g.mat=1;
 for(let i=0;i<9;i++){
  const a=i*2.4,r=sqrt(i)*4.2,w=R.range(5.1,10.2);
  const x=r*cos(a)-3,y=R.gauss()*3-7,z=-20+r*sin(a)*.67;
  g.surf(26,17,(u,v)=>{
   const q=TAU*u,b=v*PI,l=w*(1+.17*cos(3*q+2*b)*sin(b)+.17*sin(6*b));
   return [x+l*cos(q)*sin(b)*1.32+2*sin(3*b),y+.73*l*sin(q)*sin(b),z+l*cos(b)+1.63*cos(q)*sin(b)];
  },{wrapU:true,flip:true});
 }
 for(let i=0;i<g.n;i++){
  g.dat[4*i]=.5+g.p[3*i]/360;g.dat[4*i+1]=.5+g.p[3*i+1]/220;g.dat[4*i+2]=.5+g.p[3*i+2]/260;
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

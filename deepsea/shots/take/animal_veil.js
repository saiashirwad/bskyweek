import {point} from './animal_bell.js';
import {Geo,rng,TAU,toObject,material,smooth} from 'core.js';
import {channel,sceneKey} from './rig.js';
const {sin,cos,PI,sqrt}=Math;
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
    const soft=N.map(edge,.18,.86,1,0,'SMOOTHSTEP');
    const opacity=N.times(t,N.times(soft,N.times(N.plus(.26,N.times(.64,q)),N.plus(.207,N.times(1.18,lit)))));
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
   const patch=N.map(N.noise(pos,.016,2,.56).fac,.426,.596,0,1,'SMOOTHSTEP');
   const fresnel=N.times(N.pow(edge,1.51),patch);
   const thick=N.plus(N.plus(.32,N.times(.89,q)),N.plus(N.times(.55,edge),N.times(.36,d.d)));
   const absorb=N.times(t,N.plus(N.times(thick,N.plus(.067,N.times(lit,.093))),N.times(.37,veinMask)));
   const transmit=N.mixc(absorb,[1,1,1],[.123,.055,.038]);
   const film=N.times(t,N.minus(1,N.times(.83,veinMask)));
   const golden=N.emit([.92,.46,.15],N.times(N.times(film,lit),N.times(.109,thick)));
   const body=N.plus(.005,N.times(.017,N.times(q,N.plus(1,N.times(1.68,pulse)))));
   const gloss=N.map(N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),[.46,.34,.82])),.87,.995,0,1,'SMOOTHSTEP');
   const sheen=N.times(.093,N.times(gloss,patch));
   const rim=N.plus(sheen,N.plus(N.times(.134,fresnel),N.times(.034,N.times(d.d,patch))));
   const blue=N.emit([.059,.48,.69],N.times(N.times(film,N.plus(body,rim)),N.minus(1,N.times(.87,lit))));
   N.out(N.adds(N.glass0(transmit),N.adds(golden,blue)));
  },{blend:true}));
 }
 g.surf(232,80,(u,v)=>[...point(u,v),0,0,0,smooth(.80,.95,v)],{wrapU:true,flip:true});
 g.mat=1;
 // A compact folded stomach with four adjoining pouches.
 for(const [x,y,z,w,h,tilt] of [[-8,-7,-21,3.4,6.8,-.61],[-3,-5,-18,3.9,8.9,-.24],[2,-8,-20,3.7,7.1,.43],[6,-6,-17,3.1,5.2,.82]]){
  g.push(Geo.trs([x,y,z],[.27,tilt,0]));
  g.surf(30,24,(u,v)=>{
   const q=TAU*u,b=v*PI,c=cos(b),s=sin(b),l=w*s*(.92+.24*c+.14*cos(3*q+2*b)+.11*sin(9*b));
   return [l*cos(q)+1.41*c*c-.76*sin(2*b),.93*l*sin(q)+.88*sin(4*b),h*c+.65*cos(2*q)*s];
  },{wrapU:true,flip:true});
  g.pop();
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

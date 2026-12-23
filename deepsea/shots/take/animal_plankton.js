import bpy from 'bpy';
import {Geo,V,rng,TAU,toObject,material,lerp,smooth,clamp} from 'core.js';
import {jellyGeo} from 'life.js';
import {channel,sceneKey} from './rig.js';
import {drifters} from './animal_current.js';
const {sin,cos,PI,pow,max,min,abs,sqrt}=Math,D=bpy.data;
function glass(name,kind){
 return material(name,N=>{
  const d=N.dat(),t=N.attr('tide_seconds','VIEW_LAYER').fac;
  const edge=N.pow(N.facing(.43),2.35),f=N.map(d.b,0,1);
  const phase=N.plus(N.times(t,-2.7),N.times(f,25));
  const sequence=N.plus(phase,N.times(8,N.sin(N.times(d.a,TAU))));
  const pulse=N.map(N.sin(sequence),.25,.995,.06,1,'SMOOTHSTEP');
  const stripe=N.pow(N.abs(N.sin(N.times(PI*8,d.a))),17);
  const beat=N.pow(N.abs(N.sin(N.plus(N.times(94,f),N.times(t,1.28)))),4);
  const colour=N.mixc(N.map(d.c,0,1),[.025,.52,.61],[.23,.18,.77]);
  const pale=N.mixc(edge,colour,[.32,.87,1]);
  const intensity=kind===0?N.plus(N.plus(.011,N.times(.19,edge)),N.plus(N.times(stripe,N.times(pulse,N.plus(.17,N.times(beat,.75)))),N.times(.16,N.map(f,.91,1)))):
   kind===1?N.plus(.065,N.times(pulse,N.plus(N.times(.61,edge),N.times(.23,beat)))):
   kind===2?N.times(N.plus(.16,N.times(.49,pulse)),N.map(f,.02,1,1,.09)):N.plus(.29,N.times(pulse,1.1));
  const lum=N.times(N.times(d.d,N.attr('sea_life','VIEW_LAYER').fac),N.times(intensity,N.clear()));
  const mask=N.times(N.times(N.attr('sea_life','VIEW_LAYER').fac,N.clear()),N.plus(.035,N.times(edge,.22)));
  N.out(N.adds(N.glass0(N.mixc(mask,[1,1,1],[.08,.28,.47])),N.emit(pale,lum)));
 },{blend:true});
}
function comb(g,R){
 const vertex=(u,v,w=1)=>{
  const a=TAU*u,b=PI*v,s=pow(max(0,sin(b)),.72)*(1-.23*cos(b));
  const r=s*(1+.051*cos(a*8))*w;
  return [r*cos(a),r*.82*sin(a),1.29*cos(b)+.13*sin(2*a)*s,u,v];
 };
 g.surf(56,30,(u,v)=>vertex(u,v));
 for(let j=0;j<8;j++){
  const u=(j+.5)/8;
  g.mat=3;
  for(let k=0;k<20;k++){
   const v=.115+k*.039;
   g.surf(3,1,(a,b)=>vertex(u+(a-.5)*.032,v+b*.013+.012*sin(a*PI),1.02));
  }
  g.mat=1;
  if(j%2===0)g.surf(6,27,(a,b)=>{
   const t=TAU*u+b*.78,l=.23+.17*sin(10*b+u),w=(a-.5)*l;
   return [.58*cos(t)+w*sin(t),.49*sin(t)-w*cos(t),.34-1.81*b+.11*sin(a*15+b*16),a,b];
  });
 }
 g.mat=2;
 for(const s of [-1,1]){
  const line=v=>[s*(.39+v*.67)+.26*sin(8*v+1.3)+2.3*v*v,.36*cos(6*v),-.76-3.81*v+.07*sin(12*v)];
  g.tube(Array.from({length:49},(_,i)=>line(i/48)),t=>.013*(1-.6*t),5);
  for(let k=1;k<18;k++){
   const v=k/19,[x,y,z]=line(v);
   g.tube([[x,y,z],[x+s*.12,y,z-.11],[x+s*.15+.07*cos(k),y,z-.28]],.006,4);
  }
 }
}
function colony(g,R){
 const at=v=>[.69*sin(v*5)+v*v*2.5,.46*cos(6*v),1.16-5.4*v];
 g.mat=3;g.tube(Array.from({length:61},(_,i)=>at(i/60)),.023,6);
 for(let j=0;j<26;j++){
  const a=2.4*j,v=j/26,[x,y,z]=at(v),r=.24*(1-.5*v);
  g.push(Geo.trs([x+r*.89*cos(a),y+r*.89*sin(a),z],[.1,.42,a]));
  g.mat=0;g.surf(14,9,(u,v)=>{
   const t=TAU*u,q=r*(.24+.83*sin(2.52*v));
   return [q*cos(t),q*sin(t),r*2*(.5-v),u,v];
  });g.mat=3;g.sphere(0,0,0,r*.27,6,4,{sz:1.8});g.pop();
  g.mat=2;
  const len=R.range(.64,2.5);
  g.tube(Array.from({length:20},(_,k)=>{const t=k/19;
   return [x+.34*cos(a)*sin(t*PI)+1.25*t*t+.14*sin(7*t+a),y+.47*sin(a)*t,z-len*t];}),v=>.012*(1-.7*v),4);
 }
}
export async function shoal(K){
 const mats=['Mantle','Lappets','Cilia','Combs'].map((s,i)=>glass('Tide | '+s,i)),R=rng(384);
 mats.push(material('Tide | nucleus',N=>N.out(N.adds(N.glass0(),N.emit([.084,.53,.62],N.times(N.clear(),N.attr('plankton','VIEW_LAYER').fac)))),{blend:true}));
 sceneKey('plankton',[[391,0],[440,0],[654,0],[702,.125],[725,.39],[823,.21],[929,.09],[980,0]]);
 const frames=Array.from({length:86},(_,i)=>435+8*i);
 const rows=fn=>frames.map(f=>[f,fn((f-1)/24)]);
 sceneKey('tide_seconds',[[391,16.25],[1225,51]]);
 sceneKey('sea_life',[[391,0],[440,0],[455,.12],[478,.83],[495,1],[640,.93],[678,.72],[702,.17],[720,0],[980,0]]);
 let total=0;
 for(const [i,q] of drifters.entries()){
  if([5,9,13,14,16].includes(i))continue;
  const g=new Geo();
  if(q.kind===0)comb(g,R);
  else if(q.kind===1)jellyGeo(g,{seed:11+i,threads:16,threadLen:3.76,thick:.009,arms:4,armLen:2.41,open:.55,drift:[.24,.12],seg:44,rings:18});
  else colony(g,R);
  for(let j=0;j<g.n;j++){g.dat[j*4+2]=[.021,.23,.79][q.palette];g.dat[j*4+3]=q.watt*(i<3?.33:.225);}
  g.mat=4;g.sphere(0,0,.12,.097,8,5,{sz:1.28});
  const o=await toObject(g,'Tide | '+['Lobed comb','Crystalline medusa','Pelagic chain'][q.kind]+' '+i,{mats});
  o.parent=K;o.visible_shadow=false;const size=q.r*(i<3?1:i===7?.62:.51);o.scale=[size,size,size];
  total+=g.n;
  channel(o,'hide_render',[[391,1],[440,1],[441,0],[980,0],[981,1]]);
  for(let j=0;j<3;j++)channel(o,'location',rows(t=>q.position(t)[j]),j);
  channel(o,'rotation_euler',rows(t=>.16*sin(t*.53+i)),0);
  channel(o,'rotation_euler',rows(t=>q.tilt+.12*sin(t*.36+i)),1);
  channel(o,'rotation_euler',rows(t=>-.74-.035*(t-q.t)+.23*sin(i)),2);
  o.shape_key_add({name:'Drift'});
  const freq=R.range(.89,1.63);
  for(let k=0;k<2;k++){
   const sk=o.shape_key_add({name:k?'Trailing current':'Contraction',from_mix:false});
   const p=new Float32Array(g.p);
   for(let j=0;j<p.length;j+=3){
    const z=p[j+2],fade=smooth(.21,-2.41,z),v=z*.87+k*1.57;
    const b=(q.kind===1?.12:.048)*sin(.6+v)*(1-fade);
    p[j]+=p[j]*b+fade*(.21-.08*z)*sin(v);
    p[j+1]+=p[j+1]*b+.19*fade*cos(v);
    p[j+2]-=z*b*.79;
   }
   sk.data.foreach_set('co',p);sk.slider_min=-1;
   channel(o.data.shape_keys,'key_blocks["'+sk.name+'"].value',rows(t=>.95*sin(t*freq+k*1.57+i*1.3)));
  }
 }
 return total;
}

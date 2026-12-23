import {TAU,V,rng,smooth,lerp,fbm,Geo,scatter,library,toObject,pad} from 'core.js';
import {jellyGeo,bellAt} from 'life.js';
import {pulseJellies,travel} from 'motion.js';
import {lanternMats} from './masonry.js';
import {pose,MATCH} from './path.js';

// For distant lights keep the doubled bell, four oral folds and trailing threads.
function smallBell(g,R){
  const open=R.range(.12,.95), drift=R.range(-.35,.35);
  for(const k of [1,.79]){
    g.surf(16,7,(u,v)=>{
      const [r,z]=bellAt(v,open),a=u*TAU;
      return [r*Math.cos(a)*k,r*Math.sin(a)*k,(z-.076*v*v*Math.cos(8*a))*k,u,v,0,k];
    },{flip:k<1});
  }
  for(let i=0;i<10;i++){
    const a=i*TAU/10,L=R.range(2.1,4.7),p=R()*TAU;
    g.mat=i<4?1:2;
    g.surf(i<4?3:1,13,(u,v)=>{
      const w=(u-.5)*(i<4?.43:.047)*(1-.75*v),r=i<4?.23:.92-.24*v;
      return [r*Math.cos(a)+w*Math.cos(a+v*4)+.22*v*Math.sin(p+v*7)+drift*v*v*L,
        r*Math.sin(a)+w*Math.sin(a+v*4)+.23*v*Math.cos(p+v*5),(i<4?.3:-.1)-v*L,u,v,0,p];
    });
  }
}
async function nearBell(mats,i,[time,x,y,dist,radius,rise,rate]){
  const g=new Geo(),phase=TAU*.31*i;
  jellyGeo(g,{seed:60+i,R:1,open:.86,seg:62,rings:22,arms:5,threads:18,
    threadLen:4.7,armLen:2.56,sway:.57,drift:[.08,-.05],thick:.014});
  const o=await toObject(g,'Swimmer '+pad(i),{mats});
  o.visible_shadow=false;o.scale=[radius,radius,radius];o.rotation_euler=[.12,-.28+.15*i,phase];
  o.shape_key_add({name:'Float'});
  const squeeze=o.shape_key_add({name:'Expulsion',from_mix:false});
  const strokes=[0,1].map(n=>o.shape_key_add({name:'Wake '+n,from_mix:false}));
  for(const k of strokes)k.slider_min=-1;
  const base=new Float32Array(g.p), contracted=new Float32Array(base), waves=strokes.map(()=>new Float32Array(base));
  for(let j=0;j<base.length;j+=3){
    const x=base[j],y=base[j+1],z=base[j+2],v=smooth(.04,-3.8,z),rim=smooth(.95,-.12,z)*(1-v);
    const scale=1-.26*rim;
    contracted[j]=x*scale; contracted[j+1]=y*scale; contracted[j+2]+=.075-.21*rim;
    for(let n=0;n<2;n++){
      const p=z*1.86+n*Math.PI*.5;
      waves[n][j]+=.37*v*Math.cos(p);waves[n][j+1]+=.31*v*Math.sin(p);
      waves[n][j+2]+=.075*v*Math.cos(p+1.2);
    }
  }
  squeeze.data.foreach_set('co',contracted);
  strokes.forEach((k,j)=>k.data.foreach_set('co',waves[j]));
  const cycle=t=>t*rate*TAU+phase;
  for(let f=-3;f<=245;f+=3){
    const a=cycle((f-1)/24);
    squeeze.value=(.5+.5*Math.sin(a+.34*Math.sin(a)))**1.9;
    squeeze.keyframe_insert('value',{frame:f});
    strokes.forEach((k,n)=>{k.value=Math.sin(a*.74+n*Math.PI*.5);k.keyframe_insert('value',{frame:f});});
  }
  const p=pose(time).place(x,y,dist);
  travel(o,1,240,(_,f)=>{
    const t=(f-1)/24, a=cycle(t);
    return V.add(p,[.075*Math.sin(.85*t+phase),.093*Math.cos(.6*t+phase),
      rise*(t-time)-.052*Math.cos(a-.6)]);
  },{step:2});
}
export async function lanterns(){
  const J=rng(8),lib=library('Lantern forms');
  const mats=lanternMats('Nacre');
  for(let i=0;i<8;i++){
    const g=new Geo();
    if(i<5)smallBell(g,J);
    else jellyGeo(g,{R:1,seed:i+1,open:[.17,.86,.59][i-5],threads:7,threadLen:J.range(2.6,5),
       arms:3,armLen:J.range(1.9,3.3),sway:J.range(.36,.72),drift:[.1,-.15],seg:26,rings:11,thick:.018});
    const ob=await toObject(g,'Medusa '+pad(i),{coll:lib,mats});ob.visible_shadow=false;
  }
  const first=pose(0),mid=pose(7.5),groups=[[],[],[],[],[]],speeds=[.46,.67,.91,1.18,1.43];
  const add=(p,size,kind,group)=>{
    const speed=speeds[group];
    const [x,y]=first.project(V.sub(p,[0,0,speed*4]));
    if(Math.hypot((x-MATCH[0])*16/9,y-MATCH[1])<.16)return false;
    groups[group].push({p:V.sub(p,[0,0,speed*4]),r:[J.gauss()*.24,J.gauss()*.24,J()*TAU],s:size,i:kind,t:J()});
    return true;
  };
  let count=0;
  for(let k=0;k<15000&&count<292;k++){
    const h=J()**1.25,z=lerp(-385,-30,h),a=h*8.2+(J()<.3?Math.PI:0),r=lerp(12,32,h),sp=lerp(3.5,6.5,h);
    if(fbm(h*11,a*.6,3,3)<J.range(-.12,.12))continue;
    const p=[Math.cos(a)*r+J.gauss()*sp,Math.sin(a)*r+J.gauss()*sp,z+J.gauss()*5];
    if(V.len(V.sub(p,mid.eye))<93)continue;
    if(add(p,.19+1.87*J()**3.1,J.int(0,4),J.int(0,4)))count++;
  }
  for(const [x,y,d,r] of [[.565,.2,92,.53],[.6,.29,120,.88],[.53,.33,135,1.63],[.71,.62,100,.36],[.47,.5,125,1.1]]){
    add(mid.place(x,y,d),r,J.int(5,7),J.int(0,4));
  }
  groups.forEach((it,i)=>{
    const o=scatter('Ascent '+i,it,lib);o.visible_shadow=false;
    pulseJellies(o,{rise:speeds[i],rate:.31+i*.058,sway:1.35});
  });
  const close=lanternMats('Silk',true);
  // A few metres from the lens, well inside the near limit of focus.
  const paths=[[4.75,.86,.61,4.4,.22,.67,.47],[6.62,.09,.62,3.1,.17,.63,.41],[8.6,.92,.68,3.5,.124,.52,.56]];
  for(let i=0;i<paths.length;i++)await nearBell(close,i,paths[i]);
}

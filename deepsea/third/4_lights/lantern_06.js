import {breathe,lane as offset} from 'breath.js';
import bpy from 'bpy';
import {V,Geo,TAU,material,toObject,rng,lerp,smooth,fbm,gauss} from 'core.js';
import {light} from 'sea.js';
import {row,sky,cue,track,ob} from './world.js';
const D=bpy.data,C=bpy.context,{sin,cos,PI,sqrt,hypot,max,min,pow,round,abs}=Math;
const pearl=[1,.88,.71];
export async function craft({at,scale=.41,direction=1.93,pitch=-.11,throwLen=16,radius=3,shine=.63,watts=718,fade=false}){
 const sub=ob('vessel');sub.location=at;sub.scale=[scale,scale,scale];sub.rotation_euler=[pitch,0,direction];
 const ms=sub.data.materials;
 for(let i=0;i<ms.length;i++){
  ms[i]=material('Pilgrim '+i,N=>{
   if(i===0||i===1){
    const col=i?[.013,.026,.038]:[.73,.77,.79];
    N.out(N.adds(N.bsdf({'Base Color':col,Roughness:.4,Metallic:.34}),N.emit(col,i?.32:.42)));
   }else if(i===4){
    N.out(N.adds(N.glass0([.7,.84,.93]),N.emit(pearl,.06)));
   }else N.out(N.emit(pearl,i===2?62:i===3?6:3));
  },{blend:i===4});
 }
 const spark=material('Pilgrim | white point',N=>N.out(N.emit(pearl,31)));
 const g=new Geo();g.sphere(0,1.15,.095,.22,18,12);
 const lens=await toObject(g,'Pilgrim | lamp',{mats:[spark]});lens.parent=sub;
 const mist=material('Pilgrim | corona',N=>{
  const t=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')));
  N.out(N.adds(N.glass0(),N.emit(pearl,N.plus(N.times(.123,N.pow(t,16)),N.times(.026,N.pow(t,3))))));
 },{blend:true});
 const h=new Geo();h.sphere(0,1.18,.08,4.6,28,18);
 const corona=await toObject(h,'Pilgrim | backscatter',{mats:[mist]});corona.parent=sub;corona.visible_shadow=false;
 // Project each sightline onto the plane normal to the lamp axis.
 // Edge feathering stays circular at oblique viewing angles.
 cue('dust_time',[[1,0],[385,16]]);
 const m=material('Pilgrim | fan',N=>{
  const d=N.dat(),pos=N.geom('Position'),time=N.attr('dust_time','VIEW_LAYER').fac;
  const v=N.add('ShaderNodeVectorTransform',{vector_type:'VECTOR',convert_from:'WORLD',convert_to:'OBJECT'},{Vector:N.geom('Incoming')}).outputs[0];
  const perpendicular=N.vmath('NORMALIZE',N.vmath('CROSS_PRODUCT',v,[0,1,0]));
  const transverse=N.abs(N.vmath('DOT_PRODUCT',perpendicular,N.vmath('SUBTRACT',N.coord(),[0,0,.08])));
  const radial=N.over(transverse,N.plus(.21,N.times(d.b,radius)));
  const edge=N.times(N.map(radial,.41,.995,1,0,'SMOOTHSTEP'),N.map(radial,0,.91,1,.23,'SMOOTHSTEP'));
  const drift=N.vmath('SUBTRACT',pos,N.vmath('SCALE',[.085,.018,-.108],undefined,time));
  const dust=N.times(N.map(N.noise(drift,1.3,3,.63,.3).fac,.25,.71,.54,1.28),N.map(N.noise(drift,8.8,2,.48).fac,.21,.79,.64,1.33));
  const axial=N.times(N.map(d.b,.43,.83,1,0,'SMOOTHSTEP'),N.times(N.pow(N.max(0,N.minus(1,d.b)),2.22),N.map(d.b,0,.061)));
  const k=N.times(N.times(axial,edge),N.times(dust,shine));
  N.out(N.adds(N.glass0(),N.emit([1,.95,.87],k)));
 },{blend:true});
 const fan=new Geo();
 fan.surf(64,22,(u,v)=>{const a=u*TAU,r=.21+radius*v;return [r*cos(a),1+throwLen*v,.08+r*sin(a),u,v];},{wrapU:true});
 const beam=await toObject(fan,'Pilgrim | torch',{mats:[m]});beam.parent=sub;beam.visible_shadow=false;
 const fill=light('POINT','Pilgrim | cabin',[0,.77,.15],{color:pearl,energy:6*scale**2,size:.38*scale,range:scale*2.3,shadow:false});fill.parent=sub;
 const search=light('SPOT','Pilgrim | probe',[0,1.12,.085],{to:[0,10,.085],size:scale*.38,energy:watts,angle:2*Math.atan(radius/throwLen)*180/PI,blend:.89,color:pearl,shadow:false,range:throwLen*scale*2.7});
 search.parent=sub;
 if(fade)row(search.data,'energy',[[1,watts],[151,watts],[213,.16*watts],[261,0],[360,0]]);
 return sub;
}
export async function lights({center,brightness=1,wide=72}){
 const r=ob('Ridge'),me=r.data;
 if(me.vertices.length!==318804)throw Error('Ridge changed');
 const buf=new Float32Array(me.vertices.length*3);me.shape_keys.key_blocks.get('Rest').data.foreach_get('co',buf);
 const R=rng(62519),g=new Geo(),glow=new Geo();
 let count=0,minDelay=999,maxDelay=-1,visible=0;
 function add(i,j,rad,power,tint,delay){
  if(j>216||j<69||i<70||i>810)return;
  const f=Math.floor(i),l=Math.floor(j),u=i-f,v=j-l;
  const id=3*(f+857*l);
  const read=(k)=>lerp(lerp(buf[id+k],buf[id+k+3],u),lerp(buf[id+k+2571],buf[id+k+2574],u),v);
  const a=j*PI/(372*.74)-.48;
  const x=read(0),y=read(1)+sin(a)*(.047+rad*.29),z=read(2)+cos(a)*(.047+rad*.29);
  if(wide>90)power*=.015+.985*smooth(64,29,abs(x));if(abs(x)>wide||y<8.7)return;
  const d=hypot(-x-center[0],y-center[1],z-center[2]);
  const front=min(1,max(0,(d-9.8)/46));
  const mark=min(5.19,max(0,front*4.76+(delay+.49*R.gauss())*(.42+.57*front)));
  minDelay=min(minDelay,mark);maxDelay=max(maxDelay,mark);count++;
  if(abs(x)<43)visible++;
  const place=(mesh,scale,n,m)=>{
   const s=mesh.n;
   mesh.sphere(x,y,z,scale*rad,n,m);
   for(let k=s;k<mesh.n;k++){mesh.dat[4*k]=mark;mesh.dat[4*k+1]=power;mesh.dat[4*k+2]=tint;mesh.dat[4*k+3]=R0;}
  };
  const R0=R();place(g,1,6,4);
  if(power>1.1&&rad>.076)place(glow,5.6,7,4);
 }
 // The chains of bright organs have smaller satellites and pass through
 // drifts of minute pinpricks. The wide breaks are shared across rows.
 for(let lane=0;lane<16;lane++){
  const z0=76+lane*8.5,phase=R()*6.28,tint=R.range(.12,.92);
  for(let i=140;i<720;i+=R.range(.53,1.77)){
   const x=buf[3*(857*98+round(i))];
   const fold=offset(x);
   const pattern=.41+.38*sin(x*.19+phase)+.66*fbm(x*.076,lane*.35,68,3)+.18*cos(lane*1.8);
   if(R()>pattern+.09)continue;
   const j=z0+fold+R.gauss()*.47,r=R.range(.037,.105)*(.82+.6*R()**3);
   const strength=R.range(.48,1.19)+3.3*R()**4;
   const q=.62*R()+.08*sin(x*.48+phase);
   add(i,j,r,strength,tint,q);
   if(R()<.41)add(i+R.gauss()*.87,j+R.gauss()*1.49,.46*r,strength*.63,tint,q+.09);
   if(R()<.59)add(i+R.gauss(),j+R.gauss()*3.6,r*.58,R.range(.13,1.6),R(),q);
  }
 }
 for(let n=0;n<4550;n++){
  const i=R.range(150,713),j=R.range(76,212),q=R();
  add(i,j,R.range(.018,.059),R.range(.24,1.4),q,R()*.7);
 }
 const mat=halo=>material(halo?'Constellations | skin scatter':'Constellations | pores',N=>{
  const d=N.dat(),signal=N.attr('silence','VIEW_LAYER').fac;
  const age=N.minus(signal,d.a),attack=N.map(age,0,.23,1,0,'SMOOTHSTEP');
  const turn=N.plus(1,N.times(.17,N.sin(N.plus(N.times(d.d,11),N.times(1.62,N.attr('tides','VIEW_LAYER').fac)))));
  const a=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')));
  const scale=halo?N.times(.068,N.pow(a,5)):N.map(a,0,1,.45,1.2);
  const color=N.mixc(d.c,[.016,.22,.93],[.021,.87,.96]);
  const k=N.times(N.times(attack,d.b),N.times(brightness,N.times(turn,scale)));
  const point=N.emit(color,k);
  N.out(halo?N.adds(N.glass0(),point):point);
 },{blend:halo});
 for(const [mesh,halo] of [[g,false],[glow,true]]){
  const o=await toObject(mesh,halo?'Constellations | halo':'Constellations | light organs',{mats:[mat(halo)]});
  o.parent=r.parent;o.visible_shadow=false;breathe(o,mesh.p);
 }
 return {count,minDelay,maxDelay,visible};
}

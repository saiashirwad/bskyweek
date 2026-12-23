import bpy from 'bpy';
import {Geo,V,rng,TAU,toObject,material,smooth,clamp,lerp,fbm} from 'core.js';
import {channel,sceneKey} from './rig.js';
const {max,min,abs,cos,sin,round,hypot}=Math,D=bpy.data;
export async function organs(){
 const o=D.objects.get('Ridge'),m=o.data,R=rng(2604),g=new Geo();
 const buffers=['Rest','Lift','Travel'].map(n=>{
  const p=new Float32Array(3*m.vertices.length);m.shape_keys.key_blocks.get(n).data.foreach_get('co',p);return p;
 });
 const materialEye=material('Photophores | pearl',N=>{
  const d=N.dat(),t=N.attr('flank_time','VIEW_LAYER').fac,age=N.minus(t,d.a);
  const rise=N.map(age,-.25,.63,0,1,'SMOOTHSTEP'),tail=N.map(age,.61,3.45,1,.215,'SMOOTHSTEP');
  const breath=N.plus(.89,N.times(.16,N.sin(N.plus(N.times(1.51,t),N.times(4,d.c)))));
  const c=N.mixc(d.c,[.029,.593,.82],[.116,.83,.61]);
  const power=N.times(N.times(d.d,N.times(rise,tail)),N.times(breath,N.attr('flank_strength','VIEW_LAYER').fac));
  const edge=N.map(N.facing(.31),0,1,1,.37);
  N.out(N.adds(N.glass0(),N.emit(c,N.times(.58,N.times(N.clear(),N.times(edge,power))))));
 },{blend:true});
 const centres=[],grid=(a,b)=>3*(857*b+a);
 function add(i,j,r,delay,power,tint){
  const k=grid(i,j),p=Array.from(buffers[0].subarray(k,k+3));
  const [x,y,z]=p,a=j*3.14/(372*.74)-.48;
  if(abs(x)>130||hypot(x+15,y)<9||y<8)return;
  const start=g.n,rad=r*R.range(.56,1.24);
  const onset=27.02+min(8.78,.062*abs(x-4)+max(0,a-.56)*1.69)+delay+R.gauss()*.14;
  g.push(Geo.trs([x,y+rad*.27*sin(a),z+rad*.27*cos(a)],[-a,0,0]));
  g.sphere(0,0,0,rad,8,5,{sz:.73});g.pop();
  for(let h=start;h<g.n;h++){
   g.dat[h*4]=onset;g.dat[h*4+2]=tint;g.dat[h*4+3]=power;
  }
  centres.push([k,start,g.n]);
 }
 for(let row=0;row<7;row++){
  const base=[94,106,117,133,142,161,174][row],radius=[.095,.071,.152,.077,.129,.091,.063][row];
  const tint=R.range(.09,.89);
  for(let i=144+R.int(0,9);i<801;){
   const wave=base+6.5*sin(i*.018+row*.7)+2.46*sin(i*.045+row*.7)+3*fbm(i*.017,row,3,3);
   const j=round(wave+.45*R.gauss()),x=buffers[0][grid(i,j)];
   const q=.55+.26*sin(.24*x+2*row)+.18*cos(.59*x+row);
   if(R()<q+.13){
    const pow=R.range(.58,1.57);
    add(i,j,radius,row*.08,pow,tint);
    if(R()<.28)add(i+1,j+R.int(2,3),radius*.53,.25,pow*.71,tint);
   }
   i+=R.int(3,row%2?8:6);
  }
 }
 const eyes=await toObject(g,'Carrier | lateral organs',{mats:[materialEye]});
 eyes.parent=o.parent;eyes.visible_shadow=false;
 eyes.shape_key_add({name:'Rest'});
 for(let i=1;i<=2;i++){
  const name=i===1?'Lift':'Travel',path='key_blocks["'+name+'"].value',key=eyes.shape_key_add({name,from_mix:false}),p=new Float32Array(g.p);
  for(const [k,a,b] of centres)for(let j=a;j<b;j++)for(let l=0;l<3;l++)p[3*j+l]+=buffers[i][k+l]-buffers[0][k+l];
  key.data.foreach_set('co',p);key.slider_min=-1;
  const fc=m.shape_keys.animation_data.action.fcurve_ensure_for_datablock(m.shape_keys,path);
  channel(eyes.data.shape_keys,path,Array.from(fc.keyframe_points).map(pt=>[pt.co[0],pt.co[1]]));
 }
 sceneKey('flank_time',[[391,16.25],[1225,51]]);
 sceneKey('flank_strength',[[391,0],[642,0],[657,1.46],[734,2.37],[808,3.13],[882,3.51],[946,2.8],[1016,.43],[1070,0]]);
 channel(eyes,'hide_render',[[391,1],[641,1],[642,0],[1070,0],[1071,1]]);
 return centres.length;
}

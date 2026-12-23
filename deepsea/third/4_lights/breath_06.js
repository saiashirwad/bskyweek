import bpy from 'bpy';
import {TAU,smooth,lerp,dsl} from 'core.js';
import {girth,keel} from 'whaleback.js';
import {row,ob} from 'world.js';
const D=bpy.data,C=bpy.context,{sin,cos,abs,PI}=Math;
export const lane=x=>5.37*sin(.074*x)+2.1*cos(.159*x)+.07*x+.52*sin(.327*x);
export function breathe(o,p){
 if(!o.data.shape_keys)o.shape_key_add({name:'Rest'});
 const q=new Float32Array(p.length);
 // Orthogonal components transmit a wave along and up the flank in six seconds.
 for(let i=0;i<2;i++){
  const phase=i*PI/2,name=i?'Expiration':'Inspiration';
  const key=o.shape_key_add({name,from_mix:false});key.slider_min=-1;
  for(let k=0;k<p.length;k+=3){
   const x=p[k],y=p[k+1],z=p[k+2],a=.082*x+.106*z-phase;
   const lift=.39*smooth(6,21,y)*smooth(120,60,abs(x));
   q[k]=x+.1*lift*sin(a);q[k+1]=y+.59*lift*cos(a+.64);q[k+2]=z+lift*cos(a);
  }
  key.data.foreach_set('co',q);
  row(o.data.shape_keys,'key_blocks["'+name+'"].value',Array.from({length:129},(_,j)=>[1+3*j,cos(TAU*j/48-phase)]));
 }
 o.data.update();
}
function folds(){
 const o=ob('Ridge'),m=o.data,root=m.shape_keys.key_blocks.get('Rest');
 const p=new Float32Array(m.vertices.length*3);
 root.data.foreach_get('co',p);
 for(let j=55;j<245;j++){
  const a=j*3.14/(372*.74)-.48,s=sin(a),c=cos(a);
  for(let i=0;i<857;i++){
   const k=3*(i+857*j),x=p[k];
   const blend=smooth(56,86,j)*smooth(244,203,j)*smooth(127,91,abs(x));
   const w=(j-lane(x)-76)*TAU/8.5;
   const r=girth(x),d=-blend*(.35+.055*cos(.18*x+j*.14))*(cos(w)+.29*cos(2*w));
   p[k+1]=lerp(p[k+1],1.14*r*s,blend*.68)+s*d;
   p[k+2]=lerp(p[k+2],keel(x)+r*c,blend*.68)+c*d;
  }
 }
 root.data.foreach_set('co',p);m.vertices.foreach_set('co',p);m.update();
 breathe(o,p);
 const nt=m.materials[0].node_tree,N=dsl(nt),d=N.dat(),p0=N.comb(d.a,d.b,3);
 const bump=Array.from(nt.nodes).find(n=>n.type==='BUMP');
 const pore=N.map(N.voronoi(p0,3.51).dist,.047,.27,1,0,'SMOOTHSTEP');
 const line=N.noise(N.vmath('MULTIPLY',p0,[.29,2.6,1]),2.42,3,.56,.18).fac;
 const wrinkle=N.map(N.abs(N.minus(line,.48)),.008,.09,1,0,'SMOOTHSTEP');
 N.put(bump,'Height',N.minus(bump.inputs.get('Height').links[0].from_socket,N.plus(N.times(.16,pore),N.times(.086,wrinkle))));
}
// Keep the same coordinates as the overhead shot, down to the gate and well.
export function metropolis(dir){
 const K=ob('Kingdom'),stone=ob('Basilica | vaulted body').data.materials[0];
 for(const o of Array.from(C.scene.objects))if(!['Kingdom','Cam','Carrier','Ridge','vessel'].includes(o.name))D.objects.remove(o,{do_unlink:true});
 const names=['Shell Gate','Gate stair','Saddle | mantle','Road','Outer wards | exposed rooms','Outer wards | fallen stone','Outer wards | broken keeps','Near | domes','Near | columns','Near | cloisters','Great cistern | breastwork','Great cistern | ambulatory','Homes | private courtyards',...Array.from({length:18},(_,i)=>'Warden '+String(i).padStart(3,'0')+' | distant')];
 const imported=D.libraries.load(dir+'/city.blend',{objects:names}).objects;
 for(const o of imported){
  if(!o)continue;
  C.scene.collection.objects.link(o);o.parent=K;o.animation_data_clear();
  o.hide_render=false;o.hide_viewport=false;
  o.data.materials.clear();o.data.materials.append(stone);
 }
 folds();
}

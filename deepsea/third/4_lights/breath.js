import bpy from 'bpy';
import {TAU,smooth,lerp,dsl,gauss,noise3} from 'core.js';
import {girth,keel} from 'whaleback.js';
import {row,ob} from 'world.js';
const D=bpy.data,C=bpy.context,{sin,cos,abs,PI}=Math;
// A family of pleats, with differently weighted branches. The folds separate
// around two old wounds. Their centre lines are also the seed bed for the lights.
export const lane=(x,n)=>{
 const y=74+8.72*n+1.4*sin(1.93*n)+.7*cos(3.1*n);
 const tide=6.4*sin(.074*x+n*.22)+2.1*cos(.164*x+n*.38)+.077*x;
 const current=3.1*sin(.112*x+.72*n)+2.27*sin(.082*x+3.53*n)+.74*sin(.225*x+n*2.84);
 const dodge=(c,r)=>.56*(y-c)*gauss(y-c,19)*gauss(x-r,9);
 return y+tide+current+dodge(123,-14)+dodge(174,5)+.71*noise3(.33*x,n,5);
};
function sculpt(p){
 for(let i=0;i<857;i++){
  const x=p[3*i],r=girth(x),z=keel(x),cut=smooth(127,91,abs(x));
  if(!cut)continue;
  const depth=new Float32Array(260);
  for(let n=-1;n<=19;n++){
   const core=lane(x,n),width=2.15+.67*sin(x*.092+1.4*n)+.33*cos(x*.19+n*.86);
   const amp=(.53+.21*sin(.093*x+2.34*n)+.18*cos(.23*x+n))*(.54+.46*smooth(-.98,-.35,cos(x*.081+n*3.7)));
   const divide=smooth(.12,.93,sin(.124*x+.62*n)),branch=core-(4.73+1.1*cos(n))*divide;
   for(let j=Math.max(55,Math.floor(core-14));j<Math.min(245,core+10);j++){
    const d=(j-core)/width;
    depth[j]+=amp*(.34*gauss(d-1.24,1.36)-gauss(d,.93)-.48*divide*gauss(j-branch,1.48));
   }
  }
  for(let j=55;j<245;j++){
   const k=3*(i+857*j),a=j*3.14/(372*.74)-.48,s=sin(a),c=cos(a);
   const blend=smooth(56,87,j)*smooth(244,203,j)*cut;
   const scar=(j-173-.68*(x-5)-.78*sin(.51*x)),b=(j-124+.92*(x+14)+1.18*sin(.36*x));
   const scarline=(t,u)=>gauss(u,9.4)*(.56*gauss(t,5.72)-.64*gauss(t,1.52));
   const d=blend*(depth[j]+scarline(scar,x-5)+scarline(b,x+14)+.51*noise3(.096*x,j*.041,7.1)+.17*noise3(.39*x,.16*j,9));
   p[k+1]=lerp(p[k+1],1.14*r*s,blend*.37)+s*d;
   p[k+2]=lerp(p[k+2],z+r*c,blend*.37)+c*d;
  }
 }
}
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
 sculpt(p);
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

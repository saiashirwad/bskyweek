import bpy from 'bpy';
import {V,lerp,gauss,clamp,smooth,fbm,TAU,Geo,material,toObject,rng,dsl} from 'core.js';
import {light} from 'sea.js';
import {point,edge,girth} from './whaleback.js';
const D=bpy.data,C=bpy.context,{sin,cos,PI,abs,exp,sqrt}=Math;
export function depth(){
 const fog=D.node_groups.get('DeepFog'),c=D.node_groups.get('DeepColor');
 const F=dsl(fog),f=k=>fog.nodes.get(k),n=k=>c.nodes.get(k),N=dsl(c);
 // The blue light enters a narrow stratum of suspended sediment above the back.
 // Centre the stratum in world space so all three camera angles share one water column.
 const dir=n('Vector Math').outputs[0],origin=N.comb(...['eye_x','eye_y','eye_z'].map(k=>N.attr(k,'VIEW_LAYER').fac));
 const p=N.vmath('ADD',origin,N.vmath('SCALE',dir,undefined,171));
 const [x,y,z]=N.sep(p),t=N.plus(x,N.times(.18,z));
 const shaft=N.noise(N.comb(N.times(.027,t),N.times(y,.014),N.times(z,.008)),1,4,.59,.48).fac;
 const far=N.noise(p,.035,4,.62,.4).fac;
 const mass=N.map(N.plus(far,N.times(shaft,1.65)),.81,1.91,.53,1.49);
 const z1=N.plus(z,N.times(N.minus(far,.5),17));
 const lim=N.map(z1,-47,32,.015,1,'SMOOTHERSTEP');
 const spread=N.map(N.abs(N.plus(x,9)),0,103,1,.36,'SMOOTHSTEP');
 const tint=N.mixc(N.map(z1,-29,25),[.007,.031,.043],[.017,.068,.089]);
 const fill=N.vmath('SCALE',tint,undefined,N.times(mass,N.times(lim,spread)));
 const c0=n('Vector Math.004').outputs[0];
 const sky=N.vmath('ADD',N.vmath('SCALE',c0,undefined,N.times(.55,N.map(z1,-38,8,.05,1))),fill);
 N.put(n('Group Output'),0,sky);
 // Particles scatter more strongly along the path to the far side and below the light.
 F.put(f('Math'),1,114);F.put(f('Math.002'),1,-.0073);
 const zz=F.sep(F.geom('Position'))[2],dist=f('Camera Data').outputs.get('View Distance');
 const fringe=F.map(dist,167,231,1,.24,'SMOOTHERSTEP'),dark=F.map(zz,-42,-12,.055,1,'SMOOTHERSTEP');
 const clear=F.times(f('Math.003').outputs[0],F.times(fringe,dark));
 F.put(f('Mix Shader'),0,clear);F.put(f('Group Output'),'Clear',clear);
 const nodes=D.worlds.get('Deep').node_tree.nodes;
 for(const n of Array.from(nodes))if(n.bl_idname==='ShaderNodeMath'&&n.operation==='MULTIPLY'&&abs(n.inputs[1].default_value-1.72)<.01)n.inputs[1].default_value=1.24;
 F.put(f('Math.016'),1,1.24);
 D.node_groups.get('Lens').nodes.get('Hue/Saturation/Value').inputs.get('Saturation').default_value=.982;
}
export async function plumes(){
 const R=rng(447),g=new Geo(),grit=new Geo();
 const fall=(xx,a,u,v,w,span,sd)=>{
  const x=xx-6.7*v*v+.68*sin(sd+v*4.1)+w*(u-.5)*(.37+1.65*v)+.91*fbm(u*.6,4.3*v,sd,3);
  const start=Math.asin((edge(x)+.3)/(girth(x)*1.14));
  const theta=start+span*v,pt=point(x,theta,.09+v*(.7+.67*sin(8*u+sd))+.97*v*v+1.2*v*fbm(u*3,v*5,sd,2));
  return [pt[0],pt[1],pt[2],u,v,sd,a];
 };
 // Partly transparent, curled sheets riding the topography, then detaching.
 for(const [x,width,span] of [[-28,5,.45],[-17,3,.87],[-10,7,.64],[-5,3,.79],[3,5,.53],[10,3,.75],[18,8,1.08],[22,4,.85],[29,2,.46]]){
  for(let j=0;j<3;j++){
   const w=width*R.range(.57,1.14),L=span*R.range(.63,1.16),p=x+R.gauss()*.91,s=R()*74,k=R.range(.42,1.1);
   g.surf(12,36,(u,v)=>fall(p,k,u,v,w,L,s));
   for(let i=0;i<76;i++){
    const q=fall(p,k,R(),R()**1.3,w,L,s);
    grit.sphere(q[0]+.37*R.gauss(),q[1]+.41*R.gauss(),q[2],R.range(.007,.045),5,3,{sz:1.4});
   }
  }
 }
 const dust=material('Sliding silt',N=>{
  const d=N.dat(),x=N.plus(N.times(6,d.a),d.c),y=N.times(3,d.b);
  const n=N.noise(N.comb(x,y,d.c),.54,5,.61,.59).fac;
  const grain=N.noise(N.comb(N.times(x,1.86),y,d.c),1.9,3,.61,.24).fac;
  const margin=N.times(N.map(N.abs(N.minus(d.a,.5)),.5,.12),N.map(d.b,0,.09));
  const v=N.map(N.plus(d.b,N.times(.24,N.minus(n,.5))),.99,.24);
  const fibres=N.times(N.map(n,.31,.74,.02,1),N.map(grain,.35,.66,.41,1.44));
  const f=N.times(N.times(fibres,N.times(v,margin)),N.times(d.d,N.clear()));
  N.out(N.adds(N.glass0(),N.emit([.22,.46,.55],N.times(.068,f))));
 },{blend:true});
 const o=await toObject(g,'Spilling silt',{mats:[dust]});o.visible_shadow=false;
 const root=await toObject(grit,'Grains',{mats:[material('Silt motes',N=>N.out(N.fog(N.emit([.17,.41,.45],.17))))]});
 root.visible_shadow=false;
}
export function lights(){
 const set=(k,e)=>D.objects.get(k).data.energy=e;
 set('Pale shaft',821000);set('Shoulder',279000);set('Under ice',.93);set('Refraction',.177);set('Sounding light',55500);
 const b=D.materials.get('Beam Cone').node_tree;
 for(const n of Array.from(b.nodes))if(n.bl_idname==='ShaderNodeMath'&&n.operation==='MULTIPLY'&&abs(n.inputs[1].default_value-.18)<.0001)n.inputs[1].default_value=.078;
 const sub=D.objects.get('vessel');
 light('POINT','Glint on the hull',[2,-.9,2.6],{color:[.4,.71,.89],energy:294,size:1.2,shadow:false,range:5.8}).parent=sub;
}

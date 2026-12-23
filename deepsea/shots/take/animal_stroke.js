import bpy from 'bpy';
import {Vector} from 'mathutils';
import {stroke} from './animal_arc.js';
import {Geo,rng,TAU,toObject,material,smooth,dsl} from 'core.js';
import {channel,sceneKey} from './rig.js';
const {max,min,PI,sin,cos,round}=Math;
// Project the broad serrated blade onto the avenue. The mask attenuates
// cold diffuse light only. Emission, lamps and windows retain full power.
function shade(sc,D){
 sceneKey('shadow_sweep',[[391,-51],[889,-51],[911,-38],[935,-21],[951,-9.5],[976,8],[997,25],[1011,38],[1225,38]]);
 sceneKey('shadow_depth',[[391,0],[880,0],[893,.165],[911,.76],[934,.94],[951,.97],[980,.84],[995,.36],[1010,0],[1225,0]]);
 const g=D.node_groups.new('Pectoral | shadow','ShaderNodeTree');
 g.interface.new_socket({name:'Transmission',in_out:'OUTPUT',socket_type:'NodeSocketFloat'});
 const N=dsl(g),out=g.nodes.new('NodeGroupOutput'),[x,y,z]=N.sep(N.geom('Position'));
 const center=N.attr('shadow_sweep','VIEW_LAYER').fac;
 const power=N.attr('shadow_depth','VIEW_LAYER').fac;
 const s=N.plus(y,N.times(.32,z));
 const arch=N.plus(N.times(.29,s),N.times(.006,N.times(s,s)));
 const q=N.plus(N.minus(x,center),N.plus(arch,N.times(.21,z)));
 const bumps=N.times(.87,N.sin(N.plus(N.times(1.41,s),N.times(.75,N.sin(N.times(.61,s))))));
 const width=N.map(N.abs(s),3,46,13,4,'SMOOTHSTEP');
 const edge=N.plus(N.minus(N.abs(q),width),bumps);
 const shadow=N.times(N.times(power,N.map(edge,-4,4,1,0,'SMOOTHSTEP')),N.map(N.abs(s),25,44,1,0,'SMOOTHSTEP'));
 N.put(out,0,N.minus(1,shadow));
 let count=0;
 for(const m of Array.from(D.materials)){
  if(!m.users||!m.node_tree||/Fin \||Mnemiopsis|Medusa|Tide |Warden lamp|Captured light|Abyss|Well stone|Hero stone|Pave|Pier stone|Cliff|Joint deposits/.test(m.name))continue;
  const nt=m.node_tree,n=dsl(nt);
  for(const node of Array.from(nt.nodes)){
   if(node.bl_idname!=='ShaderNodeBsdfDiffuse')continue;
   const col=node.inputs.get('Color'),src=col.is_linked?col.links[0].from_socket:col.default_value.toArray().slice(0,3);
   n.put(node,'Color',n.vmath('SCALE',src,undefined,n.group(g).outputs[0]));count++;
  }
 }
 return count;
}
export async function fin(){
 const D=bpy.data,C=bpy.context,sc=C.scene,object=n=>D.objects.get(n),K=object('Kingdom');
 const blade=object('Pectoral'),shells=object('Acorn colonies | fin');
 sc.frame_set(816);C.view_layer.update();
 const transform=blade.matrix_world.inverted().matmul(K.matrix_world).toArray();
 const rest=o=>{const v=new Float32Array(3*o.data.vertices.length);o.data.shape_keys.key_blocks.get('Still').data.foreach_get('co',v);return v};
 const skin=rest(blade),g=new Geo(),R=rng(71820);
 // A ragged double file of photophores embedded beside the existing
 // barnacles. They are sampled from the original fin, before deformation.
 for(let j=10;j<=237;j+=R.int(2,6)){
  const ring=R.int(0,3),i=3*(76*j+ring),size=R.range(.061,.149);
  for(let k=0;k<(R()<.37?2:1);k++){
   const n=g.n,r=k?size*.61:size;
   g.sphere(skin[i]+.067-.14*k,skin[i+1]-.26*k,skin[i+2]-.16*k,r,7,5);
   for(let a=n;a<g.n;a++){
    g.dat[a*4]=35.25+4.32*j/241+.14*sin(j);g.dat[a*4+2]=j/241;g.dat[a*4+3]=size*11;
   }
  }
 }
 const mat=material('Fin | cold pulse',N=>{
  const d=N.dat(),t=N.attr('flank_time','VIEW_LAYER').fac,age=N.minus(t,d.a);
  const env=N.times(N.map(age,-.34,.48,0,1,'SMOOTHSTEP'),N.map(age,.5,3.9,1,.21,'SMOOTHSTEP'));
  const color=N.mixc(d.c,[.07,.65,.86],[.13,.87,.62]);
  const q=N.times(N.attr('fin_glow','VIEW_LAYER').fac,N.times(d.d,N.times(env,N.clear())));
  N.out(N.adds(N.glass0(),N.emit(color,q)));
 },{blend:true});
 const lamps=await toObject(g,'Pectoral | lateral line',{mats:[mat]});lamps.parent=blade;lamps.visible_shadow=false;
 lamps.shape_key_add({name:'Still'});
 const times=Array.from({length:24},(_,j)=>829+12*j);
 // The original pose is retained up to and including the exact edit frame.
 const base=[skin,rest(shells),new Float32Array(g.p)];
 const elements=[blade,shells,lamps];
 for(const o of elements){
  o.animation_data_clear();
  const ks=o.data.shape_keys;ks.animation_data_clear();
  if(ks.key_blocks.get('Resistance'))ks.key_blocks.get('Resistance').value=0;
  channel(o,'hide_render',[[391,1],[815,1],[816,0],[1105,0],[1106,1]]);
 }
 for(const [index,f] of times.entries()){
  const section=stroke((f-1)/24);
  const basis=Array.from({length:965},(_,i)=>{
   const v=i/964,s=7.2*sin(PI*v)-7*v*v;
   const p=section(v),u=section(v,20,0),w=section(v,0,-20);
   return transform.slice(0,3).map(([x,y,z,T])=>{
    const P=a=>a[0]*x+a[1]*y+a[2]*z+T;
    const l=P(p),b=P(u)-l,c=P(w)-l;
    return [l-b*s-c*(1.8*sin(5.85*v)+.021*s),b,c];
   });
  });
  for(const [n,o] of elements.entries()){
   const v=base[n],p=new Float32Array(v.length);
   for(let j=0;j<v.length;j+=3){
    const u=max(0,min(963.9999,964*v[j+1]/90)),a=Math.floor(u),r=u-a;
    for(let k=0;k<3;k++){
     const l=basis[a][k],h=basis[a+1][k];
     p[j+k]=(1-r)*(l[0]+v[j]*l[1]+v[j+2]*l[2])+r*(h[0]+v[j]*h[1]+v[j+2]*h[2]);
    }
   }
   const key=o.shape_key_add({name:'Stroke '+f,from_mix:false});key.data.foreach_set('co',p);
   const rows=[[times[index-1]??816,0],[f,1]];
   if(index+1<times.length)rows.push([times[index+1],0]);
   channel(o.data.shape_keys,'key_blocks["'+key.name+'"].value',rows);
  }
 }
 sceneKey('fin_glow',[[391,0],[829,0],[871,.42],[901,1.67],[943,2.14],[974,2.39],[1005,1.7],[1033,.72],[1069,0],[1225,0]]);
 const l=object('Shallows | leading edge');
 l.location=[-21,57,65];l.rotation_euler=Vector([-12,-28,-58]).to_track_quat('-Z','Y').to_euler();
 l.data.spot_size=1.15;l.data.spot_blend=.94;l.data.use_shadow=false;
 channel(l.data,'energy',[[391,0],[829,0],[873,21700],[907,63500],[956,151000],[979,135000],[1015,57000],[1045,0]]);
 return {shadow:shade(sc,D),lights:g.n};
}

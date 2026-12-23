import {dsl,V,smooth,clamp,lerp,gauss} from './core.js';
import {keys} from './motion.js';
import {seq} from './longwave.js';
const {dir}=params,sc=C.scene;
const obj=k=>D.objects.get(k),lamp=obj('Lamp mist');
const fin=D.materials.get('Fin | weathered edge').node_tree,N=dsl(fin);
const node=Array.from(fin.nodes).find(n=>n.bl_idname==='ShaderNodeBsdfDiffuse');
const att=N.map(N.attr('burial','VIEW_LAYER').fac,.12,.9,.016,1);
N.put(node,'Color',N.vmath('SCALE',node.inputs.get('Color').links[0].from_socket,undefined,att));
for(let i=0;i<3;i++)keys(lamp,'scale',seq(t=>.929+.51*smooth(7.87,9.49,t)),{index:i});
// Carry the veils away from the convex slope as their bottom picks up speed.
for(const name of ['Spilling silt','Grains']){
 const o=obj(name),m=o.data,n=m.vertices.length,k=m.shape_keys.key_blocks.get('Slough'),q=new Float32Array(n*3),b=new Float32Array(n*3);
 k.data.foreach_get('co',q);m.vertices.foreach_get('co',b);
 for(let i=0;i<q.length;i+=3){
  const add=(b[i+2]-q[i+2]),y=b[i+1],lift=(1.1+.62*smooth(24,10,y))*add;
  q[i+1]=y+lift;q[i+2]+=.3*add;q[i]+=.082*add;
 }
 k.data.foreach_set('co',q);
}
// The last cold light still outlines the broken parapets while the street is in shadow.
const nt=sc.world.node_tree;
for(const n of Array.from(nt.nodes))if(n.bl_idname==='ShaderNodeBackground'){
 const fc=nt.animation_data.action.fcurve_ensure_for_datablock(nt,'nodes["'+n.name+'"].inputs[1].default_value');
 for(const p of Array.from(fc.keyframe_points)){
  const t=(p.co[0]-1)/24;
  p.co[1]*=1+.52*smooth(8,9,t)*(1-smooth(9.02,9.7,t));
 }
 fc.update();
}
sc.frame_set(217);
await ba.session.save({path:dir+'/ebb.blend'});
return {check:await ba.scene.validate({})};

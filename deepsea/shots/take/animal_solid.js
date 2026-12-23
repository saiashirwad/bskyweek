import bpy from 'bpy';
import {dsl} from 'core.js';
import {channel} from './rig.js';
// Only the brief transition needs dithered transparency. Share the exact
// same meshes for the opaque section, with per-object material overrides.
export function solid(){
 const D=bpy.data,C=bpy.context,sc=C.scene;
 sc.frame_set(483);C.view_layer.update();
 const mats=new Map(),count=[];
 for(const m of Array.from(D.materials).filter(m=>m.name.startsWith('Brine | '))){
  const q=m.copy(),nt=q.node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL');
  const mx=out.inputs[0].links[0].from_node;
  if(mx.type!=='MIX_SHADER')continue;
  q.name='Dry shell | '+m.name.slice(8);
  N.put(out,0,mx.inputs[2].links[0].from_socket);
  q.use_transparent_shadow=false;mats.set(m.name,q);
 }
 for(const o of Array.from(sc.objects).filter(o=>o.name.startsWith('Tidal quarter | '))){
  if(!Array.from(o.material_slots).some(s=>mats.has(s.material?.name)))continue;
  const q=D.objects.new(o.name+' | clear',o.data);
  sc.collection.objects.link(q);q.parent=o.parent;q.location=o.location;q.rotation_euler=o.rotation_euler;q.scale=o.scale;
  for(const s of Array.from(q.material_slots)){
   const m=mats.get(s.material?.name);
   if(m){s.link='OBJECT';s.material=m;}
  }
  const fc=o.animation_data.action.fcurve_ensure_for_datablock(o,'hide_render');
  const rows=Array.from(fc.keyframe_points).map(p=>p.co.toArray());
  channel(o,'hide_render',[...rows.filter(([f])=>f<483),[482,0],[483,1]]);
  channel(q,'hide_render',[[391,1],[482,1],[483,0],...rows.filter(([f])=>f>483)]);
  count.push(q.name);
 }
 return count;
}

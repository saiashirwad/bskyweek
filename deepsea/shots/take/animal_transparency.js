import bpy from 'bpy';
export function transparent(){
 const D=bpy.data,s=bpy.context.scene,groups={};
 for(const f of [817,925,1033,1099,1157,1191,1213,1225]){
  s.frame_set(f);bpy.context.view_layer.update();
  for(const o of Array.from(s.objects)){
   if(o.type!=='MESH'||o.hide_render)continue;
   for(const slot of Array.from(o.material_slots)){
    const m=slot.material;if(!m?.node_tree)continue;
    const nodes=Array.from(m.node_tree.nodes);
    if(!nodes.some(n=>n.type==='BSDF_TRANSPARENT'))continue;
    const seen=new Set();
    function visit(n){
     if(seen.has(n.name))return;
     seen.add(n.name);
     for(const v of Array.from(n.inputs))if(v.is_linked)visit(v.links[0].from_node);
    }
    for(const n of nodes)if(n.type==='OUTPUT_MATERIAL')visit(n);
    if(!nodes.some(n=>n.type==='BSDF_TRANSPARENT'&&seen.has(n.name)))continue;
    const props=nodes.filter(n=>n.type==='ATTRIBUTE'&&n.attribute_type==='VIEW_LAYER').map(n=>n.attribute_name);
    const row=groups[m.name]??={name:o.name,attrs:props,frames:{}};
    row.frames[f]=(row.frames[f]??0)+o.data.vertices.length;
   }
  }
 }
 return groups;
}

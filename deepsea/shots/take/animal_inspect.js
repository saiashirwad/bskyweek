const s=C.scene;
s.frame_set(1213);C.view_layer.update();
const result={};
for(const name of ['Abyss | veil','Abyss | hide','Well | Hero galleries','Well | Piers','Well | Cliff']){
 const o=D.objects.get(name),m=o.material_slots[0].material;
 const nt=m.node_tree,nodes=Array.from(nt.nodes);
 result[name]=[m.name,nodes.filter(n=>['EMISSION','BSDF_DIFFUSE','GROUP','OUTPUT_MATERIAL','BSDF_TRANSPARENT','ADD_SHADER','MIX_SHADER'].includes(n.type)).map(n=>[n.name,n.node_tree?.name,Array.from(n.inputs).filter(i=>i.is_linked).map(i=>i.links[0].from_node.name)])];
}
return {result,exposure:s.view_settings.exposure,view:s.view_settings.view_transform,powers:Array.from(s.animation_data.action.layers[0].strips[0].channelbags[0].fcurves).filter(c=>c.data_path.includes('exposure')).map(c=>Array.from(c.keyframe_points).slice(-3).map(k=>k.co.toArray()))};

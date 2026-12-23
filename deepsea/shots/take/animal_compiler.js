const s=C.scene;
const actions=[],views=new Set(),trees=[];
for(const tree of [...Array.from(D.materials).map(m=>m.node_tree),...Array.from(D.node_groups),s.world.node_tree]){
 if(!tree)continue;
 if(tree.animation_data?.action||tree.animation_data?.drivers?.length)trees.push([tree.name,tree.animation_data.action?.name,tree.animation_data.drivers?.length]);
 for(const n of Array.from(tree.nodes))if(n.bl_idname==='ShaderNodeAttribute'&&n.attribute_type==='VIEW_LAYER')views.add(n.attribute_name);
}
for(const a of Array.from(D.actions)){
 if(!a.users)continue;
 const fc=Array.from(a.layers[0].strips[0].channelbags[0].fcurves).map(c=>c.data_path);
 if(fc.some(x=>x.includes('nodes[')||x.includes('default_value')))actions.push([a.name,fc]);
}
return {trees,actions,views:[...views],world:Array.from(s.world.node_tree.nodes).filter(n=>n.bl_idname==='ShaderNodeBackground').map(n=>[n.name,n.inputs[1].default_value]),persistent:s.render.use_persistent_data};

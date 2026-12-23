D.node_groups.get('DeepFog').nodes.get('High water').inputs[1].default_value=[3.12,.64,.56];
const adj=Array.from(D.materials.get('Below').node_tree.nodes).find(n=>n.bl_idname==='ShaderNodeMapRange'&&Math.abs(n.inputs.get('To Min').default_value-1.66)<.01);
adj.inputs.get('To Min').default_value=1.12;
C.scene.frame_set(1);
await ba.session.save({path:params.dir+'/scene.blend'});
return true;

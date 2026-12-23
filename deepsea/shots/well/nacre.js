const node=D.materials.get('Bell | dusk').node_tree.nodes.get('Map Range');
node.inputs.get('To Min').default_value=.937;node.inputs.get('To Max').default_value=.83;
for(const [i,name] of ['Lantern bell Nacre','Oral folds Nacre','Threads Nacre'].entries()){
 const n=D.materials.get(name).node_tree.nodes;
 const k=Array.from(n).find(o=>o.bl_idname==='ShaderNodeMapRange'&&o.inputs.get('To Max').default_value>2.9);
 k.inputs.get('To Min').default_value=.29;k.inputs.get('To Max').default_value=[4.1,6.3,9][i];
}
C.scene.frame_set(97);
await ba.session.save({path:params.dir+'/scene.blend'});
return true;

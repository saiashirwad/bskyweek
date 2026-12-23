const m=D.materials.get('Interior | buried rooms');
const n=Array.from(m.node_tree.nodes).find(n=>n.bl_idname==='ShaderNodeBsdfDiffuse');
n.inputs.get('Color').default_value=[.012,.018,.02,1];
C.scene.frame_set(187);
await ba.session.save({path:params.dir+'/quarter4.blend'});
return {ok:true};

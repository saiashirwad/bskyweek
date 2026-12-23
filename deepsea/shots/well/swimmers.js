const sc=C.scene;
for(let i=0;i<3;i++){
 const o=D.objects.get('Swimmer 00'+i);
 o.rotation_euler=[[-.96,.14,-1.43],[-.79,.12,-.19],[-.94,-.11,-1.25]][i];
}
const bell=D.materials.get('Lantern bell Silk').node_tree.nodes;
const w=bell.get('Math.016');
w.inputs[0].default_value=.031;
sc.frame_set(109);
await ba.session.save({path:params.dir+'/scene.blend'});
return true;

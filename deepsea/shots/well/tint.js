D.node_groups.get('DeepFog').nodes.get('High water').inputs[1].default_value=[2.23,.376,.32];
C.scene.frame_set(1);
await ba.session.save({path:params.dir+'/scene.blend'});
return true;

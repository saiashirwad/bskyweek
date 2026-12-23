// Match the amber rim to the radial RGB samples in the avenue side of frame 325.
const mat=D.objects.get('Beyond').data.materials[0],nodes=Array.from(mat.node_tree.nodes);
const ring=nodes.find(n=>n.bl_idname==='ShaderNodeMapRange'&&Math.abs(n.inputs[1].default_value-.046)<.0001);
ring.inputs[1].default_value=.004;ring.inputs[2].default_value=.622;ring.inputs[3].default_value=.108;
const swatch=nodes.flatMap(n=>Array.from(n.inputs)).find(i=>i.type==='RGBA'&&!i.is_linked&&Math.abs(i.default_value[0]-.57)<.0001&&Math.abs(i.default_value[2]-.138)<.0001);
swatch.default_value=[.512,.317,.072,1];
C.scene.frame_set(541);C.view_layer.update();
const validation=await ba.scene.validate({});
C.scene.frame_set(469);C.view_layer.update();
await ba.session.save({path:params.dir+'/animal_final.blend'});
return {validation};

C.scene.frame_set(241);C.view_layer.update();
return [Array.from(C.scene.objects).map(o=>[o.name,o.type==='LIGHT'?o.data.energy:null,o.type==='LIGHT'?o.matrix_world.toArray():null]),C.scene.compositing_node_group?.name];

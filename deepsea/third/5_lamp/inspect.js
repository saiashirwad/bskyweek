await ba.session.open({path:params.dir+'/source.blend'});
const objects=Array.from(C.scene.objects).map(o=>[o.name,o.type,o.parent?.name,o.location.toArray().map(x=>+x.toFixed(2)),o.rotation_euler.toArray().map(x=>+x.toFixed(3)),o.scale[0],o.data?.vertices?.length,o.hide_render,o.material_slots[0]?.material?.name]);
return {objects,material:Array.from(D.materials).map(m=>m.name)};

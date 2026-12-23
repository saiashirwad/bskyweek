await ba.session.reset({width:960,height:540,fps:24});
const file=D.libraries.load(params.dir+'/scene_v1.blend');
const names=file.meshes.filter(s=>/warden_a|House|Belfry|vessel/.test(s));
const meshes=D.libraries.load(params.dir+'/scene_v1.blend',{meshes:names}).meshes;
const obs=meshes.map(me=>{const o=D.objects.new(me.name,me);C.scene.collection.objects.link(o);return o;});
C.view_layer.update();
return obs.map(o=>[o.name,o.dimensions.toArray().map(a=>a.toFixed(2)),o.bound_box[0][2],o.data.vertices.length,o.data.materials.keys()]);

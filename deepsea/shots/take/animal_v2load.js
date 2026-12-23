await ba.session.open({path:params.dir+'/animal_final_v1.blend'});
const sc=C.scene,o=n=>D.objects.get(n);
sc.frame_set(693);C.view_layer.update();
const sample=['Saddle | mantle','Ridge','Windrows of silt','Outer wards | broken keeps','Broken towers','Shell Gate','Well | Cliff','Seabed','Road | lee bank','Rooms without roofs','Well | lip'];
return sample.map(n=>[n,o(n).parent.name,o(n).hide_render,o(n).data.vertices.length,o(n).data.materials[0].name]);

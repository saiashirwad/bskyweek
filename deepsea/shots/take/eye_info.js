const sc=C.scene;
if(params.city){await ba.session.open({path:params.dir+'/animal_alien.blend'});await ba.snapshot.save({name:'city'});}
const s=C.scene;s.frame_set(1213);C.view_layer.update();
const objects=Array.from(s.objects),out={};
for(const o of objects.filter(o=>!params.city||o.parent?.name==='Well | common axis'||o.name==='Pectoral')){
 if(!params.city&&/^(Warden |Orb |Lamp |Kelp|Weed|Reef|Ascent|Swimmer)/.test(o.name)&&!/019|015/.test(o.name))continue;
 out[o.name]=o.type==='LIGHT'?[o.data.energy,o.data.type,o.location.toArray(),o.data.shadow_soft_size]:o.type==='MESH'?[o.data.materials.keys(),o.hide_render,o.data.vertices.length]:o.type;
}
return [out,s.view_settings.exposure,s.keys(),D.objects.get('Well | common axis')?.matrix_world.toArray()]

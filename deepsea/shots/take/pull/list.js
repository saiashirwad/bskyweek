const result={};
for(const [set,path] of [['avenue',params.root+'/concepts/avenue_video.blend'],['city',params.dir+'/pull/animal_before.blend']]){
 await ba.session.open({path});
 const sc=C.scene;sc.frame_set(415);C.view_layer.update();
 const all=Array.from(sc.objects);
 const ob=all.filter(o=>!o.name.startsWith('Well |')&&(!/\d{3}/.test(o.name)||/^(Warden |Lamp 00[01]|Orb 00[01])/.test(o.name)));
 const data=ob.map(o=>[o.name,o.parent?.name??'',+o.hide_render,o.type==='MESH'?o.data.vertices.length:o.type==='LIGHT'?o.data.energy:o.type,o.type==='MESH'?Array.from(o.material_slots).map(a=>a.material?.name):[],o.location.toArray().map(i=>+i.toFixed(2)),o.scale.toArray().map(i=>+i.toFixed(3))]);
 result[set]={data,lights:all.filter(o=>o.type==='LIGHT'&&!o.hide_render&&!/Lamp|Well|gleam/.test(o.name)).map(o=>[o.name,o.data.type,o.data.energy,o.data.use_shadow]),mats:Array.from(D.materials).map(m=>m.name)};
}
return result;

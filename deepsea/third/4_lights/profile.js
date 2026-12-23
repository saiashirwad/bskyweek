const {dir,shot}=params;
await ba.session.open({path:dir+'/bench/ref'+shot+'.blend'});
const s=C.scene,meshes=[],lights=[],mods=[];
for(const o of Array.from(s.objects)){
 if(o.type==='LIGHT')lights.push([o.name,o.data.type,o.data.use_shadow]);
 if(o.type==='MESH'){
  meshes.push([o.name,o.data.vertices.length,o.data.polygons.length,o.hide_render]);
  for(const m of Array.from(o.modifiers))mods.push([o.name,m.type,m.name,m.show_render]);
 }
}
s.render.engine='BLENDER_EEVEE';s.render.resolution_x=1920;s.render.resolution_y=804;s.render.resolution_percentage=100;
s.render.image_settings.file_format='PNG';s.eevee.taa_render_samples=16;s.eevee.use_overscan=true;s.eevee.overscan_size=4;
let start=Date.now();
for(let i=0;i<12;i++)s.frame_set(83+i);
return {meshes,lights,mods,frameMS:(Date.now()-start)/12};

const {dir}=params;
const sc=C.scene;
for(const o of Array.from(D.objects)){
 if(o.name.startsWith('kelp_') && o.location[2]>60){
  o.location=[-6.51,-16.2,57.4];o.rotation_euler=[1.89,.13,.34];o.scale=[.38,.38,.38];
 }
}
sc.frame_set(133);
sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.render.resolution_percentage=100;
sc.render.fps=24;sc.frame_start=1;sc.frame_end=240;
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB';
sc.render.filepath='//frames/frame_';sc.eevee.taa_render_samples=18;
const markers=[[1,'The fog'],[73,'The procession'],[133,'The city'],[145,'The lamp'],[151,'Light reflex'],[169,'The pass'],[217,'The shadow']];
for(const [frame,label] of markers)sc.timeline_markers.new(label,{frame});
await ba.session.save({path:dir+'/scene.blend'});
return {validation:await ba.scene.validate({}),engine:sc.render.engine,look:sc.view_settings.look};

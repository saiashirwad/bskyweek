await ba.session.open({path:params.dir+'/gift.blend'});
const sc=C.scene,body=D.objects.get('Gift'),cloth=D.objects.get('Gift | cloth'),lamp=D.objects.get('Gift | lamp');
const check={};
if(sc.frame_start!==1||sc.frame_end!==408||sc.render.fps!==24||sc.render.resolution_x!==1920||sc.render.resolution_y!==804||sc.eevee.taa_render_samples!==16)throw Error('Wrong scene settings');
if(!cloth||!body||!lamp||D.libraries.length)throw Error('Missing character or linked file');
const pose=cloth.data.shape_keys.key_blocks,lid=D.objects.get('Abyss | veil').data.shape_keys.key_blocks;
for(const f of [385,265,193,312,217,408,1,321,273,333,352,384]){
 sc.frame_set(f);C.view_layer.update();
 check[f]=[lamp['glow'],pose.get('Float').value,pose.get('Bow').value,lid.get('Retract').value,sc['fold_cover'],sc['last_pulse'],sc['afterglow']];
}
return check;

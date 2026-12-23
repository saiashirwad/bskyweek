await ba.snapshot.restore({name:'handoff'});
const sc=C.scene;
if(D.objects.get('Kingdom')||sc.camera.name!=='Cam')throw Error('Expected unmounted camera');
sc.frame_set(1201);
await ba.session.save({path:params.dir+'/shaft.blend'});
return [sc.frame_start,sc.frame_end,sc.camera.name,sc.eevee.taa_render_samples,await ba.scene.validate({})]

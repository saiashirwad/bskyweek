await ba.snapshot.restore({name:'night_source'});
const sc=C.scene;
if(D.objects.get('Kingdom')||sc.camera.name!=='Cam'||!D.objects.get('Deck | pilot light')||!D.node_groups.get('Pectoral penumbra'))throw Error('Wrong source');
sc.frame_set(1201);C.view_layer.update();
const validation=await ba.scene.validate({});
if(!validation.ok)throw Error(JSON.stringify(validation));
await ba.session.save({path:params.dir+'/shaft.blend'});
return {validation,first:sc.frame_start,last:sc.frame_end};

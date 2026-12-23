const sc=C.scene;
for(const name of ['Swimmer 000','Swimmer 001','Swimmer 002','Carrier | shadow above the rim','Descent'])D.objects.get(name).hide_render=false;
const cam=sc.camera;sc.camera=D.objects.get('Cam');D.objects.remove(cam,{do_unlink:true});
await ba.snapshot.save({name:'eye_rough'});
return sc.camera.name

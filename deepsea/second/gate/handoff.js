// Inspect the saved, self-contained scene as the render queue will see it.
await ba.session.open({path:params.dir+'/'+(params.scene??'crossing')+'.blend'});
const sc=C.scene, cam=sc.camera, group=D.objects.get('The leaving'), hero=D.objects.get('Last');
if(sc.frame_end!==288||sc.render.resolution_x!==1920||sc.render.resolution_y!==804||!hero)throw Error('Wrong scene');
const times=[];
for(const f of [1,49,97,169,201,288]){
 sc.frame_set(f);C.view_layer.update();
 const lamps=Array.from({length:9},(_,j)=>D.objects.get('Orb '+String(16-2*j).padStart(3,'0'))['glow']);
 times.push([f,hero.location.toArray(),lamps]);
}
sc.frame_set(169);
const audit=await ba.scene.validate({});
return {times,statues:group.data.vertices.length,cam:cam.location.toArray(),audit};

// Check the animated, evaluated mesh without rendering. Include chain, lids and wing tips.
const sc=C.scene,ob=D.objects.get('leviathan'),cam=sc.camera,sub=D.objects.get('vessel');
const distances=[],hits=[],track=[];
let pass=null,near=null;
for(let f=1;f<=240;f++){
 sc.frame_set(f);C.view_layer.update();
 const live=ob.evaluated_get(C.evaluated_depsgraph_get());
 const m=live.matrix_world.inverted(),camera=m.matmul(cam.matrix_world.translation),dive=m.matmul(sub.matrix_world.translation);
 const [ca,p,n,i]=live.closest_point_on_mesh(camera),[sa,q]=live.closest_point_on_mesh(dive);
 if(!ca||!sa)throw Error('Missing evaluated geometry at '+f);
 const dist=camera.sub(p).length,sdist=dive.sub(q).length;
 if(dist<1 || sdist<1.5)hits.push(f);
 if(!pass||dist<pass.d)pass={f,d:dist,face:i};
 if(!near||sdist<near.d)near={f,d:sdist};
 distances.push([f,dist,sdist]);
}
sc.frame_set(133);
fs.write('clearance.json',JSON.stringify(distances));
return {pass,near,hits};

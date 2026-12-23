const sc=C.scene,cam=sc.camera,results=[];
for(let d of params.distances??[90,35]){
 cam.location=[0,0,-408+d];C.view_layer.update();
 let f=await ba.render.frame({path:params.dir+'/eye_'+params.id+'_'+d+'.png',width:1280,height:720,samples:16});results.push([d,f.stats.mean_luma,f.render_ms]);
}
return results;

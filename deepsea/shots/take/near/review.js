const sc=C.scene,checks=[];
sc.render.resolution_percentage=100;sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;
for(const f of params.frames??(params.kind==='city'?[391,415,451,467,483,505]:[311,357,391,415])){
 sc.frame_set(f);C.view_layer.update();
 const pic=await ba.render.frame({path:params.dir+'/'+params.kind+'_'+params.id+'_'+f+'.png',width:params.width??1280,height:params.height??720,samples:params.samples??8,percentage:100});
 checks.push([f,pic.render_ms,pic.stats.mean_luma]);
}
return checks;

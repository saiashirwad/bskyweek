const {dir,id,frames,width=960,samples=8,shot}=params;
const results=[];
if(params.reopen)await ba.session.open({path:dir+'/stage.blend'});
const sc=C.scene;
for(const f of frames){
 sc.frame_set(f);C.view_layer.update();
 const path=shot?params.root+'/third/test/'+shot+'/frame_'+String(f).padStart(4,'0')+'.png':dir+'/look_'+id+'_'+f+'.png';
 const r=await ba.render.frame({width,height:Math.round(width*804/1920),percentage:100,samples,path});
 results.push([f,r.render_ms,r.stats.mean_luma]);
}
return results;

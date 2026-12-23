const {frames,full=false,shot=4,id,dir}=params;
const prefix=dir+'/../'+({2:'2_mountain',3:'3_city',4:'4_lights',6:'6_alive'})[shot]+'/look_'+id+'_';
const r=[];
for(const f of frames){
 C.scene.frame_set(f);C.view_layer.update();
 const t=await ba.render.frame({path:prefix+f+'.png',width:full?1920:960,height:full?804:402,percentage:100,samples:8});
 r.push([f,t.stats.mean_luma,t.render_ms]);
}
return r;

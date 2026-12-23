const {dir,id,frames=[121,229],width=1920,height=804,samples=16}=params;
const log=[];
for(const frame of frames){
 C.scene.frame_set(frame);C.view_layer.update();
 const path=dir+'/look_'+id+'_'+frame+'.png';
 const r=await ba.render.frame({path,width,height,samples,percentage:100});
 log.push({frame,time:r.render_ms,path});
}
return log;

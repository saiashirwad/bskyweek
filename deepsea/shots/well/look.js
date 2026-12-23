const {dir,id,frame=109,width=1280,samples=C.scene.eevee.taa_render_samples}=params;
const path=dir+'/'+id+'.png';
if(fs.exists(path))throw new Error('Keep previous rounds. Use another image number.');
C.scene.frame_set(frame);
const result=await ba.render.frame({path,frame,width,height:width*9/16,samples});
return {path,frame,ms:result.render_ms,stats:result.stats};

const {dir,frames,id,open}=params;
if(open)await ba.session.open({path:dir+'/'+open+'.blend'});
const s=C.scene;
s.render.engine='BLENDER_EEVEE';s.render.resolution_x=1920;s.render.resolution_y=804;s.render.resolution_percentage=100;
s.render.image_settings.file_format='PNG';s.eevee.taa_render_samples=16;s.eevee.use_overscan=true;s.eevee.overscan_size=4;
const checks=[];
for(const f of frames){
 const path=dir+'/stars_'+id+'_'+f+'.png';
 s.frame_set(f);
 const r=await ba.render.frame({path,width:1920,height:804,percentage:100,samples:16,file_format:'PNG'});
 checks.push([f,r.stats.mean_luma,r.render_ms]);
}
return checks;

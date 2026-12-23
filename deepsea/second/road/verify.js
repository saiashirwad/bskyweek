const {dir,id}=params;
await ba.session.open({path:dir+'/road.blend'});
const s=C.scene,r=s.render;
const size=[r.resolution_x,r.resolution_y,r.resolution_percentage,s.eevee.taa_render_samples,s.frame_start,s.frame_end,r.fps];
if(size.join(',')!=='1920,804,100,16,1,456,24')throw Error('Unexpected shot settings '+size);
const poses=[];
for(const f of [270,289,345,359,360,408,456]){
 s.frame_set(f);C.view_layer.update();
 const cover=s['shelter'],hands=s['hands_free'];
 poses.push([f,cover,hands,D.objects.get('The last traveller | cloth').hide_render]);
 if([408,456].includes(f))await ba.render.frame({path:dir+'/hold_'+id+'_'+f+'.png',width:640,height:268,samples:5,percentage:100});
}
return {size,poses};

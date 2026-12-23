const {dir,root,id}=params;
const file=root+'/second/final/4.blend';
await ba.session.open({path:file});
const back=D.objects.get('Beyond'),previous=back.hide_render;
back.hide_render=true;
const sc=C.scene,r=sc.render;
const settings=[r.resolution_x,r.resolution_y,r.resolution_percentage,sc.eevee.taa_render_samples,sc.frame_end];
if(settings.join(',')!=='1920,804,100,16,456')throw Error('Unexpected settings: '+settings);
const original=sc.frame_current;
for(const f of [408,456]){
 sc.frame_set(f);C.view_layer.update();
 if(!back.hide_render)throw Error('Visibility override');
 const big=f===456;
 await ba.render.frame({path:dir+'/look_'+id+'_'+f+'.png',width:big?1920:640,height:big?804:268,samples:big?16:5,percentage:100});
}
return {previous,settings,original,hidden:back.hide_render};

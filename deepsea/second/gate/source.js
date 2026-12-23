await ba.session.open({path:params.root+'/concepts/avenue_video.blend'});
const info=await ba.scene.inspect({name_prefix:'Warden',limit:1});
const summary=Array.from(C.scene.objects).map(o=>o.name);
await ba.session.save({path:params.dir+'/source.blend'});
return [summary,info.objects?.length];

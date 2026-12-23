const path=params.root+'/shots/moon/';
for(let i=0;i<3;i++){
 const ob=D.objects.get('Drum '+i),back=ob.copy();back.name='Far side '+i;C.scene.collection.objects.link(back);
 back.modifiers.remove(back.modifiers.get('Round eroded lips'));
 const crop=back.modifiers.get('Insert crop'),nt=crop.node_group.copy();crop.node_group=nt;
 const n=Array.from(nt.nodes).find(n=>n.bl_idname==='ShaderNodeMath');n.operation='LESS_THAN';n.inputs[1].default_value-=9;
}
await ba.session.save({path:path+'insert.blend'});
const f=await ba.render.frame({path:path+'look_14.png'});return {ms:f.render_ms,stats:f.stats};


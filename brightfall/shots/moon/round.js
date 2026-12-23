const path=params.root+'/shots/moon/';
for(let i=0;i<3;i++){
 const ob=D.objects.get('Drum '+i),t=D.node_groups.new('Near field '+i,'GeometryNodeTree');
 for(const dir of ['INPUT','OUTPUT'])t.interface.new_socket({name:'Geometry',in_out:dir,socket_type:'NodeSocketGeometry'});
 const N=t.nodes,L=t.links,gi=N.new('NodeGroupInput'),go=N.new('NodeGroupOutput'),position=N.new('GeometryNodeInputPosition'),dist=N.new('ShaderNodeVectorMath');
 dist.operation='DISTANCE';dist.inputs[1].default_value=[30,-32,137];
 const test=N.new('ShaderNodeMath');test.operation='GREATER_THAN';test.inputs[1].default_value=[63,78,88][i];
 const cut=N.new('GeometryNodeDeleteGeometry');cut.domain='POINT';
 L.new(position.outputs[0],dist.inputs[0]);L.new(dist.outputs.get('Value'),test.inputs[0]);L.new(test.outputs[0],cut.inputs.get('Selection'));
 L.new(gi.outputs[0],cut.inputs[0]);L.new(cut.outputs[0],go.inputs[0]);
 ob.modifiers.new('Insert crop','NODES').node_group=t;
 const sub=ob.modifiers.new('Round eroded lips','SUBSURF');sub.render_levels=i===0?2:1;sub.levels=1;
}
await ba.session.save({path:path+'insert.blend'});
const r=await ba.render.frame({path:path+'look_13.png'});return {ms:r.render_ms,stats:r.stats};


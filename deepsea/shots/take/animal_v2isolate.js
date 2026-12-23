const {dir}=params;
const outputs=[];
for(const source of ['final_v1','block']){
 await ba.session.open({path:dir+'/animal_'+source+'.blend'});
 C.scene.frame_set(325);
 const id=source==='block'?138:137;
 const trial=async (id)=>{
  C.view_layer.update();
  const r=await ba.render.frame({path:dir+'/animal_'+id+'.png',width:960,height:540,samples:6});outputs.push([id,r.render_ms]);
 };
 await trial(id);
 if(source==='block'){
  for(const m of Array.from(D.materials)){
   const nt=m.node_tree;if(!nt)continue;
   if(/^(Marl|Drowned ashlar|Avenue \| amber in the arcades)$/.test(m.name)){
    const df=nt.nodes.get('Diffuse BSDF'),col=df.inputs[0].links[0].from_node.inputs[0].links[0].from_socket;
    nt.links.new(col,df.inputs[0]);
   }else if(/^(Gate stone|Gate script)$/.test(m.name)){
    for(const group of Array.from(nt.nodes))if(group.bl_idname==='ShaderNodeGroup'&&group.node_tree?.name==='DeepFog'&&group.inputs[0].is_linked){
     const src=group.inputs[0].links[0].from_node.inputs[1].links[0].from_socket;
     nt.links.new(src,group.inputs[0]);
    }
   }
  }
  await trial(139);
  const world=C.scene.world.node_tree;
  for(const n of Array.from(world.nodes))if(n.bl_idname==='ShaderNodeBackground'&&n.inputs[1].default_value>.8){
   const src=n.inputs[0].links[0].from_node.inputs[0].links[0].from_socket;
   world.links.new(src,n.inputs[0]);
  }
  await trial(140);
 }
}
return outputs;

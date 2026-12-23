const tree=D.node_groups.get('DeepFog');
const inputs=nt=>Array.from(nt.nodes).filter(n=>['ShaderNodeEmission','ShaderNodeMapRange','ShaderNodeBsdfDiffuse'].includes(n.bl_idname)).map(n=>[n.name,Array.from(n.inputs).slice(0,5).map(i=>i.is_linked?i.links[0].from_node.name:i.type==='VALUE'?i.default_value:i.default_value.toArray())]);
return {fog:inputs(tree),mats:['Sliding silt','Silt motes','Beam Cone','Ember','Scattering in silt','Searchlights'].map(k=>[k,inputs(D.materials.get(k).node_tree)])};

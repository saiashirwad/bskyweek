const fog=D.node_groups.get('DeepFog'),c=D.node_groups.get('DeepColor');
return [fog,c].map(nt=>Array.from(nt.nodes).map(n=>[n.name,n.operation??'',Array.from(n.inputs).slice(0,4).map(k=>k.is_linked?k.links[0].from_node.name:k.type==='VALUE'?Number(k.default_value.toFixed(3)):null)]));

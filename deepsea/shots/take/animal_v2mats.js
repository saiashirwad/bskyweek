const out=[];
for(const n of ['Shell Gate','Column 000','Tower 001','Outer wards | broken keeps','Saddle | mantle','Ridge','Rooms without roofs','Wards | tenements','Gate script','Well | Cliff']){
 const o=D.objects.get(n);if(!o)continue;
 const ms=Array.from(o.data.materials);
 out.push([n,ms.map(m=>m.name)]);
}
const graphs=[];
for(const m of Array.from(D.materials)){
 if(!/stone|marl|gate|ashlar|script|amber|basalt/i.test(m.name))continue;
 const N=Array.from(m.node_tree.nodes);
 graphs.push([m.name,N.filter(n=>/Group|Bsdf|Shader$|Emission|OutputMaterial/.test(n.bl_idname)).map(n=>[n.name,n.node_tree?.name,Array.from(n.inputs).filter(i=>i.is_linked).map(i=>[i.name,i.links[0].from_node.name])])]);
}
return {out,graphs};

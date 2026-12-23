const sc=C.scene;
const list=Array.from(sc.objects).filter(o=>o.type==='MESH'&&!o.hide_render);
const sizes=list.map(o=>[o.name,2*o.data.polygons.length]).sort((a,b)=>b[1]-a[1]);
const shape=Array.from(D.node_groups.get('DeepFog').nodes).filter(n=>n.bl_idname==='ShaderNodeMath'||n.bl_idname==='ShaderNodeMapRange').map(n=>[n.name,n.operation,Array.from(n.inputs).slice(0,5).map(i=>i.is_linked?i.links[0].from_node.name:i.type==='VALUE'?i.default_value:'')]);
return {count:sizes.length,total:sizes.reduce((a,b)=>a+b[1],0),large:sizes.slice(0,19),shape,lights:Array.from(sc.objects).filter(o=>o.type==='LIGHT'&&!o.hide_render).map(o=>[o.name,o.data.energy,o.data.use_shadow]),nodes:sc.eevee.taa_render_samples};

import {dsl} from 'core.js';
const ms=['Hero galleries','Piers'].map(name=>D.objects.get('Well | '+name).material_slots[0].material);
const colors=[];
for(const m of ms){
 const out=Array.from(m.node_tree.nodes).find(n=>n.type==='OUTPUT_MATERIAL'&&n.is_active_output);
 const emission=out.inputs[0].links[0].from_node.inputs[2].links[0].from_node;
 if(emission.type!=='EMISSION')throw Error(m.name);
 colors.push(emission.inputs[0].default_value.toArray());
 emission.inputs[0].default_value=[.0025,.0233,.0306,1];
}
C.scene.frame_set(1213);
const r=await ba.render.frame({path:params.dir+'/animal_'+params.id+'.png',width:640,height:360,samples:5});
return {colors,luma:r.stats.mean_luma};

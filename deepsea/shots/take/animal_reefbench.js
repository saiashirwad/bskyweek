import {dsl} from 'core.js';
const sc=C.scene,all=Array.from(sc.objects),{id,dir}=params;
const results=[];
for(const [j,label] of ['base','gardens','cloisters','solid','solid warm','solid warm 2'].entries()){
 sc.frame_set(553+j);C.view_layer.update();
 const list=all.filter(o=>!o.hide_render&&o.name.startsWith('Tidal quarter')&&o.name.endsWith(label));
 const actions=list.map(o=>o.animation_data?.action);
 for(const o of list){if(o.animation_data?.action)o.animation_data.action=null;o.hide_render=true}
 if(label==='solid'){
  for(const m of Array.from(D.materials).filter(m=>m.name.startsWith('Brine | '))){
   const nt=m.node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL');
   const mx=out.inputs[0].links[0].from_node;
   if(mx.type!=='MIX_SHADER')continue;
   N.put(out,0,mx.inputs[2].links[0].from_socket);m.use_transparent_shadow=false;
  }
 }
 const r=await ba.render.frame({path:dir+'/animal_'+(+id+j)+'.png',width:1920,height:1080,samples:16});
 results.push([label,Math.round(r.render_ms),list.length]);
 for(const [i,o] of list.entries()){o.hide_render=false;if(actions[i])o.animation_data.action=actions[i]}
}
return results;

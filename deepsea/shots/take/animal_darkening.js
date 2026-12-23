import bpy from 'bpy';
import {dsl} from 'core.js';
import {channel,sceneKey} from './rig.js';
export function darken(){
 const s=bpy.context.scene,D=bpy.data;
 const names=['Pale shaft','Shoulder','Shallow water','Under ice','Refraction','Gate key','Gate face','Gate foot','Gate uplight -1','Gate uplight 1'];
 const rows=[[1050,1],[1078,.94],[1106,.67],[1134,.33],[1165,.07],[1193,0],[1225,0]];
 for(const name of names){
  const o=D.objects.get(name);
  if(!o)continue;
  const l=o.data,fc=l.animation_data?.action?.fcurve_ensure_for_datablock(l,'energy');
  const old=fc?Array.from(fc.keyframe_points).map(k=>k.co.toArray()):[];
  const at=f=>fc&&old.length?fc.evaluate(f):l.energy;
  const b=rows.map(([f,x])=>[f,at(f)*x]);
  channel(l,'energy',[...old.filter(([f])=>f<1050),...b]);
 }
 const tree=s.world.node_tree,N=dsl(tree);
 sceneKey('depth_lighting',rows);
 for(const n of Array.from(tree.nodes).filter(n=>n.type==='BACKGROUND')){
  const k=n.inputs[1].default_value;
  if(k>.99)continue;
  N.put(n,1,N.plus(.035,N.times(k-.035,N.attr('depth_lighting','VIEW_LAYER').fac)));
 }
}

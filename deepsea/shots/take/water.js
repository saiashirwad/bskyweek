import bpy from 'bpy';
import {dsl} from 'core.js';
import {sceneKey} from './rig.js';
const D=bpy.data;
export function fog(near){
  const tree=D.node_groups.get('DeepFog'),N=dsl(tree);
  const factor=tree.nodes.get('Math.002');
  if(factor.operation!=='MULTIPLY')throw Error('Unexpected absorption network');
  N.put(factor,1,N.times(-1,N.attr('haze_density','VIEW_LAYER').fac));
  sceneKey('haze_start',near);
  N.put(tree.nodes.get('Math'),1,N.attr('haze_start','VIEW_LAYER').fac);
}
export function pivot(){
 const root=D.objects.new('Kingdom',null);
 bpy.context.scene.collection.objects.link(root);
 return root;
}

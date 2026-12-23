import bpy from 'bpy';
import {dsl} from 'core.js';
import {sceneKey} from './rig.js';
const D=bpy.data;
export function diffuse(){
 sceneKey('roof_silt',[[301,0],[480,0],[505,.29],[536,.89],[550,1],[711,1],[740,.75],[763,.04],[769,0]]);
 for(const name of ['Drowned ashlar','Avenue | amber in the arcades','Marl','Gate stone','Gate script','Head stone','Warden stone','Road stone']){
  const mat=D.materials.get(name);if(!mat)continue;
  const nt=mat.node_tree,N=dsl(nt),attr=N.attr('roof_silt','VIEW_LAYER').fac;
  const up=N.map(N.sep(N.geom('Normal'))[2],.05,.9,0,1,'SMOOTHSTEP');
  const gates=name.startsWith('Gate');
  const shade=N.times(attr,gates?.945:N.plus(.15,N.times(.603,up)));
  if(/Marl|ashlar|arcades/.test(name)){
   const df=nt.nodes.get('Diffuse BSDF'),col=df.inputs[0].links[0].from_socket;
   N.put(df,0,N.vmath('SCALE',col,undefined,N.minus(1,shade)));
  }else{
   const base=N.add('ShaderNodeBsdfDiffuse',{}, {Color:[.027,.037,.048,1],Roughness:.97}).outputs[0];
   for(const group of Array.from(nt.nodes))if(group.bl_idname==='ShaderNodeGroup'&&group.node_tree?.name==='DeepFog'&&group.inputs[0].is_linked){
    N.put(group,0,N.mixs(shade,group.inputs[0].links[0].from_socket,base));
   }
  }
 }
}

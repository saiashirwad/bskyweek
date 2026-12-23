// Keep the reflected gold beneath the travelling shadow. Only the seven
// masonry surfaces are adjusted. Jellyfish keep the original occlusion.
import {dsl} from 'core.js';
await ba.session.open({path:params.dir+'/shaft.blend'});
if(D.objects.get('Kingdom')||D.node_groups.get('Low reflected gold'))throw Error('Expected unmounted shadow version');
const group=D.node_groups.new('Low reflected gold','ShaderNodeTree'),N=dsl(group);
group.interface.new_socket({name:'Absorption',in_out:'OUTPUT',socket_type:'NodeSocketFloat'});
const z=N.sep(N.geom('Position'))[2];
N.put(group.nodes.new('NodeGroupOutput'),0,N.map(z,-293,-393,1,.54,'SMOOTHSTEP'));
for(const name of ['Cliff','Well stone','Pave','Pier stone','Joint deposits','Hero stone','Warden stone']){
 const nt=D.materials.get(name).node_tree,n=dsl(nt);
 const output=Array.from(nt.nodes).find(o=>o.bl_idname==='ShaderNodeOutputMaterial'&&o.is_active_output);
 const mix=output.inputs.get('Surface').links[0].from_node;
 if(mix.bl_idname!=='ShaderNodeMixShader')throw Error('Missing shade '+name);
 const factor=mix.inputs[0].links[0].from_socket;
 n.put(mix,0,n.times(factor,n.group(group).outputs[0]));
}
C.scene.frame_set(1201);
await ba.snapshot.save({name:'night_source'});
return 'Ready';

// Cut the shaft opening out of the mesh. This avoids evaluating the entire hide as a transparent surface.
import bpy from 'bpy';
import {dsl} from 'core.js';
export function bore(){
 const D=bpy.data,ob=D.objects.get('Ridge'),k=D.objects.get('Kingdom'),s=k['units_per_carrier'];
 const m=ob.data.materials[0],nt=m.node_tree,N=dsl(nt);
 const output=Array.from(nt.nodes).find(o=>o.bl_idname==='ShaderNodeOutputMaterial'),blend=output.inputs[0].links[0].from_node;
 if(blend.bl_idname!=='ShaderNodeMixShader')throw Error('Unexpected aperture');
 N.put(output,0,blend.inputs[1].links[0].from_socket);m.use_transparent_shadow=false;
 const t=D.node_groups.new('Cut through the back','GeometryNodeTree');
 for(const side of ['INPUT','OUTPUT'])t.interface.new_socket({name:'Geometry',in_out:side,socket_type:'NodeSocketGeometry'});
 const gi=t.nodes.new('NodeGroupInput'),go=t.nodes.new('NodeGroupOutput'),cut=t.nodes.new('GeometryNodeDeleteGeometry'),G=dsl(t);
 const p=t.nodes.new('GeometryNodeInputPosition').outputs[0],[x,y,z]=G.sep(p);
 const len=G.vmath('LENGTH',G.comb(G.plus(x,640/s-17),y,0));
 const mask=G.times(G.lt(len,164/s),G.gt(z,-24));
 cut.domain='FACE';cut.mode='ALL';
 G.put(cut,'Geometry',gi.outputs[0]);G.put(cut,'Selection',mask);G.put(go,0,cut.outputs[0]);
 const md=ob.modifiers.new('Aperture','NODES');md.node_group=t;
}

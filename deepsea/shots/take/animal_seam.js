import bpy from 'bpy';
import {dsl} from 'core.js';
import {channel,sceneKey} from './rig.js';
export function matchStone(){
 // Match the deep ambient occlusion to the shaft's close set. The light
 // sources, membrane and the Warden's reflections retain their own levels.
 const D=bpy.data,visited=new Set();
 sceneKey('well_shade',[[391,0],[1077,0],[1138,.04],[1177,.18],[1201,.31],[1225,.31]]);
 for(const name of ['Cliff','Street bed','Bridges','Hero galleries','Bridge decks','Paving','Pier tops','Piers','Deposits between the flags']){
   const m=D.objects.get('Well | '+name).material_slots[0].material;
   if(visited.has(m.name))continue;
   visited.add(m.name);
   const nt=m.node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL'&&n.is_active_output);
   const src=out.inputs[0].links[0].from_socket;
   const axis=D.objects.get('Well | common axis');
   const z=N.sep(N.add('ShaderNodeTexCoord',{object:axis}).outputs.get('Object'))[2];
   const shade=N.times(N.attr('well_shade','VIEW_LAYER').fac,N.map(z,-374,-170,.25,1,'SMOOTHSTEP'));
   N.put(out,0,N.mixs(shade,src,N.emit([0,0,0],1)));
 }
 // The close portion of the open galleries catches too much light
 // at the grazing angle. Trim the spill only on the gallery instance.
 const gallery=D.objects.get('Well | Hero galleries'),slot=gallery.material_slots[0],mat=slot.material.copy();
 slot.link='OBJECT';slot.material=mat;
 const nt=mat.node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL'&&n.is_active_output);
 const src=out.inputs[0].links[0].from_socket;
 N.put(out,0,N.mixs(N.times(2.34,N.attr('well_shade','VIEW_LAYER').fac),src,N.emit([.0025,.0233,.0306],1)));
 // Soften the same corner on the supporting pier, in well coordinates.
 const bounds=Array.from(gallery.bound_box).map(v=>[v[0],v[1],v[2]]);
 const center=[0,1].map(i=>bounds.reduce((s,v)=>s+v[i]/8,0));
 const pt=D.objects.get('Well | Piers').material_slots[0].material.node_tree,P=dsl(pt);
 const po=Array.from(pt.nodes).find(n=>n.type==='OUTPUT_MATERIAL'&&n.is_active_output);
 const coord=P.add('ShaderNodeTexCoord',{object:D.objects.get('Well | common axis')}).outputs.get('Object');
 const [x,y,z]=P.sep(coord);
 const near=P.map(P.vmath('DISTANCE',P.comb(x,y,0),[...center,0]),28,37,1,0,'SMOOTHSTEP');
 const shelter=P.times(P.times(near,P.map(z,-347,-178,0,1)),P.times(2.18,P.attr('well_shade','VIEW_LAYER').fac));
 P.put(po,0,P.mixs(shelter,po.inputs[0].links[0].from_socket,P.emit([.0025,.0233,.0306],1)));
 const veil=D.objects.get('Abyss | veil').material_slots[0].material.node_tree;
 const V=dsl(veil),c=veil.nodes.get('Emission').inputs[0];
 V.put(veil.nodes.get('Emission'),0,V.vmath('MULTIPLY',c.links[0].from_socket,[1,.935,.71]));
 return Array.from(visited);
}
export function cutHaze(){
 const D=bpy.data;
 for(const name of ['Shaft','Shine','Vault','Spill']){
  const o=D.objects.get('Haze | '+name),end=name==='Shaft'?1157:1145;
  channel(o,'hide_render',[[391,0],[end-1,0],[end,1]]);
 }
 channel(D.objects.get('Pectoral | lateral line'),'hide_render',[[391,1],[829,1],[830,0],[1068,0],[1069,1]]);
}

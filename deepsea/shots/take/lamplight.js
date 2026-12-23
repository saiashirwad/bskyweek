// Keep the pools bound to the two lenses. In open water, the rays dissipate
// in the current. Close to the eye, the membrane intercepts them.
import bpy from 'bpy';
import {dsl} from 'core.js';
import {sceneKey,channel} from './rig.js';
export function lamplight(){
 const D=bpy.data,sc=bpy.context.scene;
 const power=[[1201,1],[1336,1],[1354,1.07],[1357,1.45],[1364,1.15],[1416,1],[1424,.74],[1457,.42],[1513,.27],[1553,.09],[1569,0],[1645,0]];
 sceneKey('lampPower',power);
 const beam=D.objects.get('Twin pools of lamplight');
 const tree=beam.data.materials[0].node_tree,M=dsl(tree);
 const emit=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeEmission');
 const src=emit.inputs.get('Strength').links[0].from_socket;
 const length=M.times(M.dat().b,104);
 // Hold the source positions fixed as the far end shortens. This also
 // prevents a beam crossing the black pupil once the hull is off-screen.
 sceneKey('lamp_reach',[[1201,96],[1255,84],[1285,52],[1309,24],[1321,15],[1333,10],[1345,7.7],[1357,6.7],[1417,6.7],[1453,9],[1569,9],[1645,9]]);
 const reach=M.attr('lamp_reach','VIEW_LAYER').fac;
 const softEnd=M.map(M.over(length,reach),.42,1,1,0,'SMOOTHSTEP');
 M.put(emit,'Strength',M.times(src,softEnd));
 for(const name of ['Refracted light','Sub | reflected sky','Sounding']){
   sc.frame_set(110);
   const l=D.lights.get(name);
   if(!l)continue;
   const energy=l.energy;
   // Preserve the lamp on the hull, but soften its footprint as the
   // inverse square falloff becomes steep over the last few metres.
   const values=name==='Sounding'?[[1201,energy],[1255,energy],[1309,920],[1333,260],[1349,135],[1357,570],[1363,330],[1416,260],[1424,145],[1457,110],[1513,48],[1569,0],[1645,0]]:power.map(([f,v])=>[f,v*energy]);
   channel(l,'energy',values);
 }
}

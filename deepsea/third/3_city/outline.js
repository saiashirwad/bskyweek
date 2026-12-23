import bpy from 'bpy';
import {dsl} from 'core.js';
import {light} from 'sea.js';
const D=bpy.data;
export async function outline(){
 light('AREA','Northern skylight',[-19,29,31],{to:[-3,0,5],size:16,energy:21100,color:[.41,.75,.92],shadow:true,range:69});
 light('SPOT','Through the ruined apse',[-22,10,18],{to:[2,0,8],size:3,angle:29,blend:.95,color:[.37,.74,.9],energy:22300,range:38,shadow:true});
 const nt=D.objects.get('Ridge').data.materials[0].node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(o=>o.type==='OUTPUT_MATERIAL');
 const [x,,z]=N.sep(N.geom('Position')),edge=N.map(N.abs(x),36,95,0,1,'SMOOTHSTEP');
 const haze=N.emit([.0028,.033,.047],N.map(z,-29,7,.21,1));
 N.put(out,0,N.mixs(edge,out.inputs[0].links[0].from_socket,haze));
 // Scatter the cold shaft of light behind the near towers.
 const stone=D.objects.get('Homes | private courtyards').data.materials[0].node_tree;
 const M=dsl(stone),output=Array.from(stone.nodes).find(o=>o.type==='OUTPUT_MATERIAL');
 const pos=M.geom('Position'),alt=M.sep(pos)[2];
 const depth=M.map(M.vmath('DOT_PRODUCT',pos,[.61,-.79,0]),-22,23,0,1,'SMOOTHSTEP');
 const peak=M.map(alt,7.9,12.35,0,1,'SMOOTHSTEP');
 const rim=M.map(M.vmath('DOT_PRODUCT',M.geom('Normal'),[-.57,.12,.91]),.23,1,0,1,'SMOOTHSTEP');
 const tips=M.emit([.028,.134,.184],M.times(.33,M.times(peak,rim)));
 const shafts=M.emit([.007,.077,.103],M.plus(.58,M.times(.29,peak)));
 const fac=M.times(.56,M.pow(depth,1.12));
 M.put(output,0,M.adds(tips,M.mixs(fac,output.inputs[0].links[0].from_socket,shafts)));
}

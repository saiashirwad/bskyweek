import bpy from 'bpy';
import {dsl,smooth,fbm,gauss} from 'core.js';
import {channel,sceneKey} from './rig.js';
export function coast(){
 const D=bpy.data,o=D.objects.get('Ridge'),m=o.data;
 const p=new Float32Array(3*m.vertices.length);m.shape_keys.key_blocks.get('Rest').data.foreach_get('co',p);
 const key=o.shape_key_add({name:'Far shoulder',from_mix:false});
 for(let j=0;j<p.length;j+=3){
  const x=p[j],y=p[j+1],z=p[j+2],q=smooth(-4,-22,y)*smooth(-11,-35,x);
  const bend=3.9*gauss(x+45,16)-10.4*smooth(-48,-86,x)+.76*fbm(.11*x,.14*y,71,3);
  p[j+1]-=q*bend;p[j+2]+=q*(.69*bend+2.1*Math.sin(.114*x));
 }
 key.data.foreach_set('co',p);
 const easing=[[391,0],[869,0],[985,.43],[1020,.91],[1036,1],[1225,1]];
 channel(m.shape_keys,'key_blocks["Far shoulder"].value',easing);
 sceneKey('back_haze',[[391,0],[973,0],[990,.28],[1015,.86],[1032,1],[1225,1]]);
 const nt=m.materials[0].node_tree,N=dsl(nt);
 const output=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL');
 const source=output.inputs[0].links[0].from_socket;
 const [x,y]=N.sep(N.geom('Position'));
 // The farthest shoulder turns towards us. Its skyline runs from
 // (82,-6) on the left to (42,-23) above the arches.
 const reach=N.map(x,29,43,0,1,'SMOOTHSTEP');
 const distance=N.minus(N.times(.28,x),y);
 const fade=N.times(N.attr('back_haze','VIEW_LAYER').fac,N.times(reach,N.map(distance,10,27,0,1,'SMOOTHSTEP')));
 const fog=N.group(D.node_groups.get('DeepColor'),{Direction:N.vmath('SCALE',N.geom('Incoming'),undefined,-1)}).outputs[0];
 const pale=N.times(N.attr('pale_water','VIEW_LAYER').fac,N.map(N.sep(N.coord('Window'))[1],.48,.81,0,1,'SMOOTHSTEP'));
 const tint=N.vmath('ADD',fog,N.vmath('SCALE',[.008,.044,.052],undefined,pale));
 N.put(output,0,N.mixs(fade,source,N.emit(tint,1.53)));
}

import {dsl} from 'core.js';
const nt=D.node_groups.get('DeepFog'),N=dsl(nt),nodes=nt.nodes;
const pos=nodes.get('Geometry').outputs.get('Position'),eye=nodes.get('Vector Math.001').outputs.get('Vector'),dir=nodes.get('Vector Math.004').outputs.get('Vector');
const t=N.vmath('DOT_PRODUCT',dir,[.499,.388,-.774]);
const plane=N.vmath('ADD',eye,N.vmath('SCALE',dir,undefined,N.over(205,t)));
const v=N.vmath('ADD',plane,N.vmath('SCALE',N.vmath('SUBTRACT',pos,plane),undefined,.12));
const xy=N.sep(v);
for(const [i,num,k] of [[0,14,0],[1,17,0],[2,12,1]]){
 const input=nodes.get('Math.0'+num).inputs[k];
 if(!input.is_linked)throw Error('Unlinked '+num);
 nt.links.remove(input.links[0]);nt.links.new(xy[i],input);
}
return [eye.node.operation,dir.node.operation];

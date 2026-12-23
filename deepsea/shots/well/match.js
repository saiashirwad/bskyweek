import {dsl} from 'core.js';
const nt=D.materials.get('Below').node_tree,N=dsl(nt);
const socket=nt.nodes.get('Emission').inputs.get('Strength'),old=socket.links[0].from_socket;
const strength=N.times(old,N.map(N.attr("tracery","VIEW_LAYER").fac,.18,1,1.66,1));nt.links.remove(socket.links[0]);
N.put(nt.nodes.get('Emission'),'Strength',strength);
C.scene.frame_set(1);
return true;

import {proof} from 'proof.js';
import {xyz} from 'floor.js';
for(const [i,x,z] of [[0,params.x??-525,params.z??-37],[1,130,-23],[2,-48,-26]]){
 const o=D.objects.get('Resting place '+i);let [a,b]=xyz(x,0,0);o.delta_location=[a,b-260,z];
}
return await proof(params,73);

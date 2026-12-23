import {proof} from 'proof.js';
for(const [i,z] of [[0,-132],[1,-32],[2,-20]]){
 const o=D.objects.get('Resting place '+i);
 o.delta_location=[0,0,z];
}
return await proof(params,73);

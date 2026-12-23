import {proof} from 'proof.js';
const out=[];
for(const f of [1,25,53,81,105,121,153,177,209,240]){
 out.push(await proof({...params,id:params.id+'_'+f,width:640,height:268,samples:5},f));
}
return out;

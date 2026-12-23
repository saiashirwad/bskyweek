import {proof} from 'proof.js';
if(params.open)await ba.session.open({path:params.dir+'/'+params.open+'.blend'});
if(params.save)await ba.session.save({path:params.dir+'/'+params.save+'.blend'});
return await proof(params,1);

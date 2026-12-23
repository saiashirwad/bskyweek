import {palisade} from './palisade.js';
await ba.session.open({path:params.dir+'/stills.blend'});
const n=await palisade();
await ba.session.save({path:params.dir+'/breakers.blend'});
return {n};

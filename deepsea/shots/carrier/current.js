import {depth,plumes,lights} from './thermocline.js';
const {dir,id}=params;
await ba.session.open({path:dir+'/ridge.blend'});
depth();lights();await plumes();
await ba.session.save({path:dir+'/current.blend'});
return {ok:true};

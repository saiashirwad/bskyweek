import {animal} from 'distance.js';
import {lanterns} from 'windows.js';
import {proof} from 'proof.js';
// Only the city, its carrier and the water immediately around them change.
await ba.session.open({path:params.dir+'/vault_final.blend'});
const sc=C.scene,rig=D.objects.get('Sounding');
D.objects.remove(D.objects.get('The carrier'),{do_unlink:true});
const mesh=await animal(params,rig);
const count=lanterns(params);
return [mesh,count,await proof(params,73)];

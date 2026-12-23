import {setup} from './world.js';
await ba.session.open({path:params.dir+'/original.blend'});
const details=setup();C.view_layer.update();
const ridge=D.objects.get('Ridge');
await ba.session.save({path:params.dir+'/sleeping.blend'});
return {matrix:ridge.matrix_world.toArray(),details};

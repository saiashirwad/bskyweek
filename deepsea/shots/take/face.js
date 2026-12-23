// Local 37–109, kingdom 973–1045. End on the original frame 109
// camera and lens. The original light, eye and sub performance continue.
import {Matrix,Vector} from 'mathutils';
import {faceOrigin,faceRotation} from './take.js';
import {mount} from './rig.js';
import {pivot} from './water.js';
const k=pivot(),sc=C.scene;
const [z,x,b]=faceRotation;
k.matrix_world=Matrix.Translation(Vector(faceOrigin)).matmul(Matrix.Rotation(z,4,'Z'))
  .matmul(Matrix.Rotation(x,4,'X')).matmul(Matrix.Rotation(b,4,'Z'));
const info=mount(k,D.objects.get('vessel'),37,336,936);
sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;
D.lights.get('Cold current').volume_factor=0;
sc.frame_set(109);C.view_layer.update();
return {info,match:sc.camera.matrix_world.toArray()};

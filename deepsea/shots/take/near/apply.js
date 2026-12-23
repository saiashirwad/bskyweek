import {nearRuins} from './near_ruins.js';
const s=C.scene,k=D.objects.get('Kingdom'),tower=D.objects.get('Broken towers');
s.frame_set(415);C.view_layer.update();
const matrix=k.matrix_world.inverted().matmul(tower.matrix_world);
const transform=matrix.toArray();
return {transform,items:await nearRuins(params.root,k)};

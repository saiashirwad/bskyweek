import {take} from '../take.js';
for(const f of [217,270,311,335,357,375,391,415,439,451,467,483,495,505,510,530]){
 const s=take((f-1)/24);
 console.log(f,...s.eye.map(Math.round),s.rotation.map(v=>Math.round(v*57.296)),s.lens.toFixed(2))
}

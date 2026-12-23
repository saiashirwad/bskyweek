import {Vector} from 'mathutils';
import {rates} from './growth.js';
const obs=Array.from({length:5},(_,k)=>D.objects.get('Drum '+k));
for(let k=0;k<5;k++)obs[k].rotation_euler=[0,rates[k],0];
C.view_layer.update();
const inv=obs.map(o=>o.matrix_world.inverted()),r=[];
for(let y=0;y>=-50;y-=2){
 let s=y+' ';
 for(let x=-10;x<75;x+=2){
  let z=' ';
  for(let k=0;k<5;k++){
    const m=inv[k],orig=m.matmul(Vector([x,y,190])),dir=m.matmul(Vector([0,0,-1]));
    const [hit,pt]=obs[k].ray_cast(orig,dir);
    if(hit&&pt.z>0){z='.#234'[k];break}
  }
  s+=z;
 }
 r.push(s)
}
return r;


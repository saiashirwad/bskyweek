import {Vector} from 'mathutils';
import {rates} from './growth.js';
const obs=Array.from({length:5},(_,k)=>D.objects.get('Drum '+k));
const through=[];
for(let i=0;i<=240;i++){
 let pass=true;
 for(let k=0;k<5&&pass;k++){
 const angle=-rates[k]*(i/24-7.5),s=Math.sin(angle),c=Math.cos(angle);
 for(let j=0;j<12&&pass;j++){
  let x=5.98*Math.cos(j*Math.PI/6),y=5.98*Math.sin(j*Math.PI/6);
  pass=!obs[k].ray_cast([x*c-s*200,y,-s*x-200*c],[s,0,c])[0];
 }
 }
 if(pass)through.push(i);
}
const d=obs[0],m=d.matrix_world.inverted(),dist=[];
for(let z=142;z<=148;z++){
 const p=Vector([31,-32,z]),[hit,v]=d.closest_point_on_mesh(m.matmul(p)),w=d.matrix_world.matmul(v);
 dist.push([z,w.toArray(),w.sub(p).length]);
}
return {through,dist};


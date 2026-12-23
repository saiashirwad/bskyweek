// From shots/take. Use the same mesh construction and optical path off-line.
import {readFileSync} from 'node:fs';
import {take} from '../take.js';
const source=name=>readFileSync(name,'utf8').replace(/^import .*|^const D *= *bpy\..*/gm,'').replaceAll('export ','');
const body=source('near_ruins.js');
const get=new Function(source('../../lib/core.js')+'\n'+source('../../lib/ruins.js')+'\n'+body+'\nreturn masonry()');
const path=Array.from({length:365},(_,i)=>take((216+i)/24).eye);
function gap([l,r,b,t,u,v],min=2000){
 for(const [x,y,z] of path){
  if(b-y>min)break;
  if(y-t>min)continue;
  const dx=Math.max(l-x,x-r,0),dy=Math.max(b-y,y-t,0),dz=Math.max(u-z,z-v,0);
  const d=dx*dx+dy*dy+dz*dz;
  if(d<min*min)min=Math.sqrt(d);
 }
 return min;
}
for(const g of get()){
 let n=0,best=1e4,closest;
 for(const m of g.fs){
  let l=1e5,r=-1e5,b=1e5,t=-1e5,u=1e5,v=-1e5;
  for(let i=0;i<m;i++){
   const j=g.fv[n++]*3,x=g.p[j],y=g.p[j+1],z=g.p[j+2];
   l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y);u=Math.min(u,z);v=Math.max(v,z);
  }
  const box=[l,r,b,t,u,v];
  if(!box.every(Number.isFinite))throw Error('Invalid geometry');
  const d=gap(box,best);
  if(d<best){best=d;closest=box}
 }
 console.log(g.n,'vertices',g.fs.length,'faces, nearest:',best.toFixed(2),closest.map(Math.round));
}
const list=body.matchAll(/\['(relic_06|relic_07|weed_01)',([^\]]+)\]/g);
for(const [,type,line] of list){
 const [x,y,z,s]=line.split(',').map(Number),weed=type==='weed_01';
 const r=(weed?2:type==='relic_06'?4:5)*s;
 console.log(type,x,y,gap([x-r,x+r,y-r,y+r,z-(weed?5:1.5)*s,z+(weed?.2:4)*s]).toFixed(2));
}

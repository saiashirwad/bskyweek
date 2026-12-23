import {readFileSync} from 'node:fs';
import {take} from '../take.js';
function body(file){return readFileSync(file,'utf8').replace(/^import .*$/mg,'').replaceAll('export ','')}
const core=body('../../lib/core.js'),ruins=body('../../lib/ruins.js').replace('const D = bpy.data;',''),near=body('near_ruins.js');
const make=new Function('bpy',core+'\n'+ruins+'\n{\n'+near.split('function surface')[0]+'\nreturn masonry();}'); 
const shots=Array.from({length:295},(_,i)=>take((i+216)/24).eye);
const geometry=make({});
for(const [part,g] of geometry.entries()){
 let best=1e10,at,pt;
 for(let v=0;v<g.p.length;v+=3){
  const x=g.p[v],y=g.p[v+1],z=g.p[v+2];
  for(let i=0;i<shots.length;i+=3){
   const dx=shots[i][0]-x,dy=shots[i][1]-y,dz=shots[i][2]-z,d=dx*dx+dy*dy+dz*dz;
   if(d<best){best=d;at=i+217;pt=[x,y,z]}
  }
 }
 console.log(part,g.p.length/3,Math.sqrt(best),at,pt)
}

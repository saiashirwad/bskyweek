import { pose, visitor, SEAL, FLOOR, MATCH } from './path.js';
import assert from 'node:assert/strict';
const initial = pose(0).project;
const [cx,cy] = initial([0,0,FLOOR]);
const exact = (a,b) => assert.ok(Math.abs(a-b)<1e-8);
exact(cx,MATCH[0]);exact(cy,MATCH[1]);
for(let i=0;i<96;i++){
 const a=i*Math.PI/48,[x,y]=initial([SEAL*Math.cos(a),SEAL*Math.sin(a),FLOOR]);
 exact(Math.hypot((x-cx)*16/9,y-cy)*2,MATCH[2]);
}
const hero=[-76.366,1.695,-43.79], orb=[-69.91,-6.95,-60.38];
const coord=p=>p.map(v=>v.toFixed(3)).join(' ');
for(let f=1;f<=240;f++){
 const s=(f-1)/24, c=pose(s), sub=visitor(s), obj=[hero,orb,sub,[0,0,FLOOR]].map(c.project);
 if(f%12===1||f===240)console.log(f,coord(c.eye),c.lens.toFixed(1),...obj.map(v=>coord(v.slice(0,2))));
 for (const p of [...obj]) assert.ok(p[2]>0);
 c.place(...obj[2]).forEach((v,i)=>exact(v,sub[i]));
}
const speed=fn=>Array.from({length:239},(_,i)=>Math.hypot(...fn((i+1)/24).map((x,k)=>x-fn(i/24)[k]))*24);
for(const fn of [t=>pose(t).eye,visitor]){
 const v=speed(fn);console.log('speed',v[0],Math.max(...v),v[178],v.at(-1));
}

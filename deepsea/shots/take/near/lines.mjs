// How much of the route is occluded by new architecture, above the ground?
import {readFileSync} from 'node:fs';
import {take,project} from '../take.js';
const collect=new Function(readFileSync('near/check.mjs','utf8').split('const source=')[1].split('const path=')[0].replace(/^/,'const source=')+'return get()');
const source=readFileSync('near/check.mjs','utf8').split('const source=')[1].split('const path=')[0];
const parts=new Function('readFileSync','const source='+source+'return get()')(readFileSync);
for(const f of [311,335,357,375,391,415,439,451,467,483,505,533]){
 const c=take((f-1)/24),k=50,top=Array(k).fill(1),found=Array(k).fill('-');
 for(const [i,g] of parts.entries())for(let a=0;a<g.p.length;a+=9){
  const point=g.p.slice(a,a+3),[x,y,d]=project(c,point);
  if(x<0||x>=1||d<=0||d>330||y>1||point[2]<0)continue;
  const b=Math.floor(k*x);if(top[b]>y){top[b]=y;found[b]='TOR'[i]}
 }
 console.log(f,top.map(v=>v>=1?' ':Math.max(0,Math.floor(v*10))).join(''),'\n   ',found.join(''));
}

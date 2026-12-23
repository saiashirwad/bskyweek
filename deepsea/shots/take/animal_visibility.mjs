// Conservative visibility test. Omit all buildings from the occluders, so the hide can register slightly early.
import {take,project} from './take.js';
import {readFileSync} from 'node:fs';
const grids=JSON.parse(readFileSync('animal_topology.json','utf-8'));
const W=320,H=180,N=W*H,z=new Float32Array(N),visible=new Uint8Array(N);
const {min,max,floor,ceil}=Math;
let who=0;
function tri([x1,y1,z1],[x2,y2,z2],[x3,y3,z3]){
 if(min(z1,z2,z3)<.15)return;
 const l=max(0,ceil(min(x1,x2,x3))),r=min(W-1,floor(max(x1,x2,x3)));
 const t=max(0,ceil(min(y1,y2,y3))),b=min(H-1,floor(max(y1,y2,y3)));
 if(l>r||t>b)return;
 const f=1/((y2-y3)*(x1-x3)+(x3-x2)*(y1-y3));if(!Number.isFinite(f))return;
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const a=f*((y2-y3)*(x-x3)+(x3-x2)*(y-y3)),h=f*((y3-y1)*(x-x3)+(x1-x3)*(y-y3)),j=1-a-h;
  if(min(a,h,j)<0)continue;
  const d=1/(a/z1+h/z2+j/z3),i=x+y*W;if(d>=z[i])continue;
  z[i]=d;visible[i]=who;
 }
}
function view(f){
 const pose=take((f-1)/24);
 const t=min(1,max(0,(f-325)/64)),mix=t*t*(3-2*t);
 z.fill(1e9);visible.fill(0);
 for(const {name,data} of grids){
  who=name==='Ridge'?1:0;
  let last;
  for(const row of data){
   const px=row.map(([x,y,h,d=0])=>{const [a,b,c]=project(pose,[x,y,h+d*mix]);return [a*W-.5,b*H-.5,c]});
   if(last)for(let i=1;i<px.length;i++){
    if(name==="Ridge")who=row[i][1]<450?1:0;
    tri(last[i-1],last[i],px[i]);tri(px[i],px[i-1],last[i-1]);
   }
   last=px;
  }
 }
 return visible.reduce((x,y)=>x+y,0);
}
let first=null;
for(let f=301;f<=383;f++){const n=view(f);if(n&&first===null)first=f;console.log(f,n);if(n>2000)break;}
console.log('First unoccluded sample',first,'resume by',first-12);

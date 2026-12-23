import {take,project,diff} from './take.js';
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(f.range(lo, hi + 1));
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.gauss = () => Math.sqrt(-2 * Math.log(f() + 1e-9)) * Math.cos(TAU * f());
  return f;
}
const r=rng(5),candidates=[],points=[[170,642,404],[186,610,370],[194,540,295],[198,386,127]];
for(let i=0;i<5200;i++){
 let p;do{p=[-6,-50,11].map((c,i)=>c+(r()-.5)*[48,54,34][i]);}while(Math.hypot(...diff(p,[-9,-76,5.4]))<2.2);
 r();r();r();let size=.006+.028*r()**5;r();let tint=r();
 const delta=points.map(([f,x,y])=>{
  let t=f/24,view=take((f-1)/24);
  let pos=p.map((v,j)=>v+[.12,.05,-.1][j]*t);
  let [a,b,d]=project(view,pos);return [((a*1280-x)*36*d/(23*1280)),((b*720-y)*36*d/(23*1280)),d]
 });
 const err=Math.hypot(...delta.map(([x,y,d])=>Math.hypot(x,y,Math.min(0,d))));
 candidates.push({i,p,size,tint,err,delta})
}
console.log(candidates.sort((a,b)=>a.err-b.err).slice(0,3))

import{drifters}from'./animal_current.js';import{take,project}from'./take.js';
for(const t of [18.33,18.8,19,19.5,20,20.4,21,21.5,22,22.5,23,24,26,27,27.5,28,29,30,31,32,33,34.5,36,38]){
 const p=take(t),views=[];
 for(const [i,q] of drifters.entries()){
  const [x,y,d]=project(p,q.position(t));if(x<-.08||x>1.08||y<-.1||y>1||d<0)continue;
  const w=2*q.r*p.lens/36/d;
  if(w<.025)continue;
  views.push('#'+i+'-'+[x,y,w].map(a=>Math.round(a*100)).join('/'));
 }
 console.log(t,views.join(' '));
}

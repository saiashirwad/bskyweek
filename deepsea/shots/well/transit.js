// The same sections drive the mesh and the water shader. Positive y runs
// aft from the nose. The animal swims down the local -Y axis.
export const pass={height:96,offset:-25,cos:Math.cos(1.49),sin:Math.sin(1.49),source:[20,0,320],
  nose:[[1,207],[108,206],[145,125],[195,0],[216,-52.5],[240,-112.5]]};
const scalar={
  plus:(a,b)=>a+b,minus:(a,b)=>a-b,times:(a,b)=>a*b,over:(a,b)=>a/b,
  max:Math.max,sin:Math.sin,pow:Math.pow,
  map:(x,a,b,c=0,d=1)=>c+(d-c)*Math.max(0,Math.min(1,(x-a)/(b-a)))
};
// A round forehead, nearly parallel flanks, then a long narrow tail stock.
export function halfBreadth(y,N=scalar){
  const front=N.map(y,0,32,1,0),tail=N.map(y,172,300);
  const head=N.pow(N.max(0,N.minus(1,N.times(front,front))),.5);
  return N.times(N.times(22.5,head),N.minus(1,N.times(tail,tail)));
}
// The pectoral roots are 91 units behind the nose. The swept tips follow
// the 90-unit fins in the Carrier shot, seen in plan.
export const root=17,span=69;
export function finSection(x,N=scalar){
  const t=N.map(x,root,root+span),bow=N.sin(N.times(Math.PI,t));
  const mid=N.minus(N.plus(91,N.times(58,t)),N.times(8,bow));
  const chord=N.times(N.plus(9,N.times(4,bow)),N.pow(N.max(0,N.minus(1,N.pow(t,4))),.5));
  return [mid,chord];
}
export function occlusion(N,pos){
  const [x,y,z]=N.sep(pos),[sx,sy,sz]=pass.source;
  const k=N.over(sz-pass.height,N.minus(sz,z));
  const px=N.plus(sx,N.times(N.minus(x,sx),k)),py=N.plus(sy,N.times(N.minus(y,sy),k));
  const across=N.abs(N.minus(N.minus(N.times(px,pass.cos),N.times(py,pass.sin)),pass.offset));
  const aft=N.minus(N.plus(N.times(px,pass.sin),N.times(py,pass.cos)),N.attr('nose','VIEW_LAYER').fac);
  const body=N.min(N.min(aft,N.minus(300,aft)),N.minus(halfBreadth(aft,N),across));
  const [mid,chord]=finSection(across,N);
  const fin=N.min(N.min(N.minus(across,root),N.minus(root+span,across)),N.minus(chord,N.abs(N.minus(aft,mid))));
  return N.map(N.max(body,fin),-9.5,9.5,0,1,'SMOOTHSTEP');
}

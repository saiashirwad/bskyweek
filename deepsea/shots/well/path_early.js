// Coordinates use the 36 mm horizontal sensor. Frame 97 is the original layout.
export const FLOOR = -408, SEAL = 40, MATCH = [.4833, .5666, .2015];
const mix = (a,b,t) => a+(b-a)*t;
const sin = Math.sin, cos = Math.cos;
const radius = Math.hypot(96,78), angle = Math.atan2(78,96);
export function pose(seconds) {
  // Ease the reveal into a continuous orbit. Tangents agree on both sides of 4 s.
  const t = Math.min(1, seconds/4), drift = seconds-4;
  const u = t*t*(3-2*t) + .15*t*(1-t)*(1-t);
  const az = mix(.978,angle,u) - drift*.009;
  const r = mix(87,radius,u) + drift*.24;
  const z = mix(185.6,6,u) - drift*1.6;
  const head = az + (.742-angle)*u;
  const tilt = (Math.PI/2-.905)*u - .0025*drift*t*t;
  const eye = [-r*cos(az),-r*sin(az),z];
  const lens = mix(MATCH[2]*20.25*(192-FLOOR)/(2*SEAL),19,u);
  const right = [sin(head),-cos(head),0];
  const up = [cos(head)*cos(tilt),sin(head)*cos(tilt),sin(tilt)];
  const forward = [cos(head)*sin(tilt),sin(head)*sin(tilt),-cos(tilt)];
  const unshifted = point => {
    const dot = axis => axis.reduce((sum,v,i)=>sum+v*(point[i]-eye[i]),0);
    const d = dot(forward);
    return [.5+lens*dot(right)/(36*d),.5-lens*dot(up)/(20.25*d),d];
  };
  const center = unshifted([0,0,FLOOR]);
  const dx = (1-u)*(center[0]-MATCH[0]);
  const dy = (mix(MATCH[1],.8703601296064281,u)-center[1])*9/16*(1-Math.max(0,seconds-4)/6);
  const project = p => { const [x,y,d] = unshifted(p); return [x-dx,y+dy*16/9,d]; };
  const place = (x,y,d) => eye.map((v,i)=>v+d*(forward[i]+(x+dx-.5)*36/lens*right[i]+(.5+dy*16/9-y)*20.25/lens*up[i]));
  return {eye, rotation:[tilt,0,head-Math.PI/2],lens,dx,dy,project,place};
}
export const dive = [.075,.33,-Math.sqrt(1-.075**2-.33**2)];
export function visitor(seconds) {
  const mid = [-36.58,-56.26,-49.25];
  const end = mid.map((v,i)=>v+(seconds-4)*6.6*dive[i]);
  if(seconds>=4)return end;
  const p=pose(0).place(.498,.605,137);
  const u=seconds*.25, ease=(1-u)**2*(1+1.7*u);
  return end.map((v,i)=>v+(p[i]-mid[i]+26.4*dive[i])*ease);
}

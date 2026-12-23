// Coordinates use the 36 mm horizontal sensor. Frame 181 is the original layout.
export const FLOOR = -408, SEAL = 40, MATCH = [.4833, .5666, .2015];
const mix = (a,b,t) => a+(b-a)*t;
const sin = Math.sin, cos = Math.cos;
const radius = Math.hypot(96,78), angle = Math.atan2(78,96);
export function pose(seconds) {
  // Constant velocity in the middle, with cosine ramps on entry and exit.
  const T=7.5,a=1.35,b=1.65,tail=.185;
  const ramp=(x,w)=>.5*(x-w/Math.PI*sin(Math.PI*x/w));
  const total=T-a*.5-b*.5*(1-tail);
  const t=Math.min(seconds,T),q=Math.max(0,t-T+b);
  const u=(t<a?ramp(t,a):t-a*.5-(1-tail)*ramp(q,b))/total;
  const drift=seconds-t;
  const x=mix(-52,-96,u)-drift*.87, y=mix(-76,-78,u)-3*sin(Math.PI*u)+drift*.72;
  const z=mix(60,6,u)-1.6*drift;
  const az=Math.atan2(-y,-x);
  const head=az+(.742-angle)*u;
  const tilt=(Math.PI/2-.905)*u-.0025*drift;
  const eye=[x,y,z];
  const lens=mix(MATCH[2]*20.25*(60-FLOOR)/(2*SEAL),19,u);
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
  const dy = (mix(MATCH[1],.8703601296064281,u)-center[1])*9/16*(1-drift/2.5);
  const project = p => { const [x,y,d] = unshifted(p); return [x-dx,y+dy*16/9,d]; };
  const place = (x,y,d) => eye.map((v,i)=>v+d*(forward[i]+(x+dx-.5)*36/lens*right[i]+(.5+dy*16/9-y)*20.25/lens*up[i]));
  return {eye, rotation:[tilt,0,head-Math.PI/2],lens,dx,dy,project,place};
}
// The vessel gradually pitches more steeply into the shaft.
export function bearing(t){
  const u=Math.min(1,Math.max(0,(t-2.8)/4.35)), blend=u*u*(3-2*u);
  const x=mix(.598,.075,blend),y=mix(.262,.33,blend);
  return [x,y,-Math.sqrt(1-x*x-y*y)];
}
export const dive=bearing(0);
export function visitor(seconds) {
  const p=pose(0).place(.498,.605,107);
  for(let j=0;j<48;j++){
    const d=bearing(seconds*(j+.5)/48);
    for(let i=0;i<3;i++)p[i]+=seconds*6.57*d[i]/48;
  }
  return p;
}

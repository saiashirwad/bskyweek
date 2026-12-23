// One optical path, in avenue coordinates. Times are seconds from frame 1.
// No Blender dependencies. A camera looks along local -Z with +Y up.
export const GATE=[0,410,78], RIM=[0,640,0], SEAL=[0,640,-408];
export const WELL_ANGLE=-.30, SCALE=20, FPS=24;
export const frame=t=>1+Math.round(t*FPS);
const {hypot,sin,cos,atan2,exp,log,PI}=Math;
const rad=PI/180;
export const mix=(a,b,u)=>a+(b-a)*u;
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const diff=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,k)=>a.map(x=>x*k);
const lerp=(a,b,u)=>add(a,mul(diff(b,a),u));

const clamp=x=>Math.min(1,Math.max(0,x));
export const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
export const rotate=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
export const world=p=>add(RIM,rotate(p,WELL_ANGLE));
export const local=p=>rotate(diff(p,RIM),-WELL_ANGLE);
const distance=(a,b)=>hypot(...diff(a,b));
const view=([x,y,z])=>[atan2(hypot(x,y),-z),0,atan2(-x,y)];
export function project({eye,rotation:[pitch,roll,yaw],lens},point) {
  const [u,y,v]=rotate(diff(point,eye),-yaw);
  const x=u*cos(roll)-v*sin(roll),z=u*sin(roll)+v*cos(roll);
  const d=y*sin(pitch)-z*cos(pitch);
  return [.5+lens*x/(36*d),.5-lens*(y*cos(pitch)+z*sin(pitch))/(20.25*d),d];
}
// Interpolate value and derivative. Slopes are per second.
function spline(t,rows){
  for(let i=1;i<rows.length;i++){
    const [a,x,v=0]=rows[i-1],[b,y,w=0]=rows[i];
    if(t<=b){
      const u=clamp((t-a)/(b-a));
      return mix(x,y,u*u*(3-2*u))+(b-a)*u*(1-u)*((1-u)*v-u*w);
    }
  }
  return rows[rows.length-1][1];
}
// Integral of a cosine fade into constant speed.
function ramp(t,w){return t<=0?0:t>=w?t-w/2:.5*(t-w/PI*sin(PI*t/w))}
function avenue(t){
  // flyCamera keyed frames 1,3,...287 inclusively against a 287-frame span.
  const u=t*24/287, k=.75*u+.25*u*u*(3-2*u)-.62, e=(u-.62)*12;
  const eye=[-9+3.4*k,-76+26*k,5.4+1.4*k];
  const aim=[3,200,58+3*(u-.62)];
  const sub=[-5.4+.42*e,40+1.7*e,16.6+.35*e+.25*sin(e*.9)];
  return {eye,rotation:view(diff(aim,eye)),lens:23,sub,
    subRotation:[0,spline(t,[[0,.02],[6,-.03],[287/24,.01]]),spline(t,[[0,-.30],[4.5,-.42,-.027],[287/24,-.66]])]};
}
const stop=avenue(9.8);
const polar=([x,y,z])=>[hypot(x,y,z),atan2(-x,-y),atan2(z,hypot(x,y))];
const orbit=(centre,d,a,h)=>add(centre,[-d*cos(h)*sin(a),-d*cos(h)*cos(a),d*sin(h)]);
const start=polar(diff(stop.eye,GATE));
const wideRadius=2200;
import {oldTime} from './pace.js';
const polarAt=(d,a,h)=>orbit(GATE,d,a*rad,h*rad);
const crest=t=>polar(diff(polarAt(2500,72+1.4*t,30+5.12*t),SEAL));
const [maxD,wideA,wideH]=crest(0);
const [dd,da,dh]=mul(diff(crest(.0001),crest(-.0001)),5000);
const shaftYaw=65*rad;
// Arc length along the original avenue, with a long blended rise before
// we leave the street. Ease the orbit earlier than the climb.
function street(t,s){
 const q=s-10.6;
 const lens=23+9*ease(s,11.1,19.5);
 const d=start[0]*lens/23*exp(log(wideRadius*23/(start[0]*32))*pull(q));
 const cruise=(58*rad-start[1]-3.35*.8*rad)/(8.9-1.95-.8);
 const a=start[1]+cruise*ramp(q,3.9)+(3.35*rad-cruise)*ramp(q-7.3,1.6);
 const h=spline(s,[[10.6,start[2]],[13.5,-.85*rad,1.55*rad],[16,0,.18*rad],[19.5,2*rad,1.8*rad]]);
 const eye=orbit(GATE,d,a,h);
 if(t>=21)eye[2]=spline(t,[[21,74.584,2.703],[24,78,.75],[28,81,1.1],[30,85,3.4]]);
 return eye;
}
function pull(q){
  const area=.56;
  const integral=u=>u**3*(1.6-1.4*u+.36*u*u);
  return (q<4.1?4.1*integral(q/4.1):8.9*area-4.8*integral((8.9-q)/4.8))/(8.9*area);
}
function rise(t){
 const d=spline(t,[[30,1745.63,136],[34.5,2214,72],[37.5,2422,59],[40,2500]]);
 const a=spline(t,[[30,39.681,3.395],[34,55.8,4],[37,65.7,2.65],[40,72,1.4]]);
 const h=spline(t,[[30,.22977,.0937],[32,.653,.43],[34,2.63,1.77],[36,9.45,4.71],[40,30,5.12]]);
 return polarAt(d,a,h);
}
function exterior(t,s){
 if(s<=10.6)return avenue(t<=9?t:s-ramp(s-9,1.6));
 const eye=t<30?street(t,s):rise(t);
 const lens=23+9*ease(s,11.1,19.5);
 const a=view(diff(GATE,eye));
 // Lead the gate slightly to the left as the road becomes a skyline.
 const lead=stop.rotation[2]-view(diff(GATE,stop.eye))[2];
 const yaw=a[2]+mix(lead,-4.1*rad,ease(t,11,22))*(1-ease(t,26,39.8));
 const pitch=spline(t,[[10.3,stop.rotation[0]/rad],[15,99.141,-1.15],[19.5,93.52,-1.024],[24,90.47,-.30],[30,87.05,-.94],[33,82.8,-2.06],[35,77.6,-3.18],[37,70.44,-4.05],[40,57.3,-4.7]])*rad;
 return {eye,rotation:[pitch,0,yaw],lens};
}
// Logarithmic distance makes the membrane grow at a steady rate. Once
// the vessel settles, release the pull without changing the optical axis.
function plunge(t){
 const h=spline(t,[[40,wideH,dh],[44.5,65*rad,6.44*rad],[48,85*rad,4.8*rad],[49.8,PI/2]]);
 const a=spline(t,[[40,wideA,da],[45,68*rad],[49.8,shaftYaw]]);
 const decay=log(408/90)/6.7;
 const d=t<=56.5?exp(spline(t,[[40,log(maxD),dd/maxD],[42.6,log(2068),-.231],[49.8,log(408),-decay],[56.5,log(90),-decay]])):
  90*exp(-.07*(t-56.5)-(decay-.07)*(t-56.5-ramp(t-56.5,2*(log(90/25)-12*.07)/(decay-.07))));
 const eye=orbit(SEAL,d,a,h);
 const pitch=spline(t,[[40,57.3,-4.7],[44.5,32.2,-6.3],[48,7,-6.2],[49.8,0]]);
 const yaw=spline(t,[[40,72,1.4],[41.5,73],[47,65]]);
 return {eye,rotation:[pitch*rad,0,-yaw*rad],lens:32-9.5*ease(t,40,49.8)};
}
function vessel(t){
  if(t<=9)return avenue(t).sub;
  const start=avenue(9).sub,vel=mul(diff(avenue(9.001).sub,avenue(8.999).sub),500);
  const descent=world([8,-4,-38]);
  const stations=[[9,start,vel],[12,[-2.6,65,31],[.52,15,9]],[14,[-1.8,110,48],[.35,30,7]],[21,GATE,[0,48,6]],
    [26,[0,603,58],[0,22,-12]],[29,descent,rotate([1,2,-44],WELL_ANGLE)],
    [31.5,world([11,-6,-163]),rotate([0,0,-47],WELL_ANGLE)],
    [33.5,world([8,-10,-248]),rotate([-2,-2,-35],WELL_ANGLE)],
    [36,world([9,-11,-327]),rotate([.7,.15,-26],WELL_ANGLE)],
    [39,world([10.5,-10.3,-390]),rotate([.32,.2,-12],WELL_ANGLE)],
    [40.8,world([11,-10,-401]),[0,0,0]],
    [43.45,world([11,-10,-401]),[0,0,0]],
    [45.1,world([13.5,-12,-399]),[0,0,0]]];
  return start.map((_,i)=>spline(t,stations.map(([s,v,d])=>[s,v[i],d[i]])));
}
const clock=t=>t<=40?oldTime(t):spline(t,[[40,24.5,.89],[49.8,33,.94],[56.5,40.8,1],[59.15,43.45,1],[60.8,45.1]]);
export function take(t){
 const s=clock(t),camera=t<=40?exterior(t,s):plunge(t);
 const {eye}=camera,sub=vessel(s);
 const direction=diff(vessel(s+.001),vessel(s-.001));
 const orientation=view(direction);orientation[0]-=PI/2;
 if(s>27)orientation[2]=mix(orientation[2],-.25+.62*ease(s,29,38),ease(s,27,28.75));
 const subRotation=s<=9?avenue(s).subRotation:lerp(avenue(9).subRotation,orientation,ease(s,9,12));
 if(t>50){
   const u=ease(t,50,54.8);
   subRotation[0]=mix(subRotation[0],-1.03,u);
   subRotation[2]=mix(subRotation[2],.55,u);
 }
 const gateD=distance(eye,GATE),sealD=distance(eye,SEAL);
 const d=mix(gateD,sealD,ease(s,20,28));
 const density=mix(Math.min(.004,1.95/d),Math.min(.0036,1.55/d),ease(s,22,30));
 const focus=mix(mix(105,gateD,ease(s,10.6,18)),mix(sealD,Math.min(105,sealD),ease(s,29,33)),ease(s,22,29));
 return {...camera,sub,subRotation,density,focus,gateD,sealD};
}
export default take;

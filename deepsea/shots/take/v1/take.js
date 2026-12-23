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
const crest=dt=>polar(diff(orbit(GATE,2500,(72+dt)*rad,(30+6*dt)*rad),SEAL));
const [maxD,wideA,wideH]=crest(0);
const [dd,da,dh]=mul(diff(crest(.0001),crest(-.0001)),5000);
// Take out the extra radial velocity over two seconds. From 30.5 s
// the plunge follows exactly the previously cleared well trajectory.
const rate=log(5000/37)/15;
const earlyRate=rate+(log(maxD/5000)+dd/maxD)/3;
const depth=t=>maxD*exp(dd/maxD*(t-24.5-ramp(t-24.5,2))-earlyRate*ramp(t-24.5,2)-(rate-earlyRate)*ramp(t-26.5,4));
const heading=.742+WELL_ANGLE;
const rimTime=25.5+log(5000/432)/rate;
const rimYaw=PI/2-Math.atan2(78,96)-WELL_ANGLE;
// Integrate a single smooth bell in log screen size. The two halves
// have zero acceleration at their common peak and at both endpoints.
function pull(q){
  const area=.56;
  const integral=u=>u**3*(1.6-1.4*u+.36*u*u);
  return (q<4.1?4.1*integral(q/4.1):8.9*area-4.8*integral((8.9-q)/4.8))/(8.9*area);
}
function exterior(t){
  // Leave the old curve with its original velocity. A cosine deceleration
  // integrates to another 0.8 s on the avenue path before reversing.
  if(t<=10.6)return avenue(t<=9?t:t-ramp(t-9,1.6));
  let eye;
  if(t<=19.5){
    const q=t-10.6;
    const lens=23+9*ease(t,11.1,19.5);
    const d=start[0]*lens/23*exp(log(wideRadius*23/(start[0]*32))*pull(q));
    const cruise=(58*rad-start[1]-3.35*.8*rad)/(8.9-1.95-.8);
    const a=start[1]+cruise*ramp(q,3.9)+(3.35*rad-cruise)*ramp(q-7.3,1.6);
    const h=spline(t,[[10.6,start[2]],[13.5,-.85*rad,1.55*rad],[16,0,.18*rad],[19.5,2*rad,1.8*rad]]);
    eye=orbit(GATE,d,a,h);
  }else if(t<=24.5){
    const u=(t-19.5)/5;
    const d=mix(wideRadius,2500,u**3*(10-15*u+6*u*u));
    const a=spline(t,[[19.5,58,3.35],[24.5,72,1]])*rad;
    const h=spline(t,[[19.5,2,1.8],[24.5,30,6]])*rad;
    eye=orbit(GATE,d,a,h);
  }else{
    const d=depth(t);
    const a=spline(t,[[24.5,wideA,da],[30.5,rimYaw],[rimTime,rimYaw],[38,rimYaw+.14]]);
    const h=spline(t,[[24.5,wideH,dh],[30.5,69*rad,2*rad],[rimTime,Math.acos(hypot(96,78)/432),.035],[36,85*rad,.038],[39.6,PI/2]]);
    eye=orbit(SEAL,d,a,h);
  }
  const toward=view(diff(GATE,eye));
  const initial=view(diff(GATE,stop.eye));
  const rot=add(toward,mul(diff(stop.rotation,initial),1-ease(t,10.6,15.8)));
  // The gate rises while the horizon stays level. Release the pitch
  // offset with the change of target to the shaft.
  rot[0]-=Math.atan(.20*20.25/32)*ease(t,15,19.5);
  if(t<19.5){
    const q=t-10.6;
    // Look ahead of the travelling eye to keep the distant tail out.
    rot[0]=spline(t,[[10.6,stop.rotation[0]],[14.75,PI/2+.012,-.024],[16,PI/2,-.18*rad],[19.5,88*rad,-1.8*rad]])-Math.atan(.20*20.25/32)*ease(t,15,19.5);
    const startYaw=-stop.rotation[2]/rad;
    const cruise=(58-startYaw-3.35*2.95)/(8.9-.325-2.95);
    rot[2]=-rad*(startYaw+cruise*ramp(q,.65)+(3.35-cruise)*ramp(q-4.8,2.3));
  }
  const seal=view(diff(SEAL,eye));
  const peak=.572;
  const angle=spline(t,[[27,.02],[30.5,.065,.068],[rimTime,peak-Math.asin(hypot(96,78)/432),.035]]);
  const tilt=atan2(hypot(eye[0],eye[1]-640),eye[2]+408);
  const yaw=spline(t,[[30.5,rimYaw],[rimTime,PI/2-heading],[38,PI/2-heading+.14]]);
  // Brake the rise into the rim view and then tilt down at a bounded
  // angular speed, independently of the plunge towards the seal.
  const turn=t-rimTime;
  const descent=(ramp(turn,.9)-ramp(turn-4.85,1.4))/5.1;
  const pitch=t<rimTime?tilt+angle:peak*(1-descent);
  const down=[pitch,0,mix(seal[2],-yaw,ease(t,27,30.5))];
  const rotation=lerp(rot,down,ease(t,20.5,29.5));
  const lens=23+9*ease(t,11.1,19.5)-13*ease(t,24.5,rimTime)+1.25*ease(t,rimTime,40.5);
  return {eye,rotation,lens};
}
// The last set uses its own local coordinates. Map the optical axis at
// frame 37 of the sleeper to the downward vertical in the kingdom.
const anchor=[24.123577,126.010674,46.130177];
export const faceFrame=t=>1+(t-39)*24;
function shrine(t){
  const f=faceFrame(t),u=(f-1)/335,k=u*u*(1.35-.35*u);
  const pos=[mix(-5,20,k),mix(-38,88,.52*u+.48*k),mix(3.8,38,k)];
  const target=lerp([3,131,36],[24.8,127,45.8],ease(u,0,.73));
  const sub=add(lerp([7,96,27],[19.3,112.8,43.9],ease(f,-35,215)),[.25*sin(f*.019),-.8*ease(f,274,336),.19*sin(f*.033)+.6*ease(f,295,336)]);
  const aim=lerp(lerp([3,102,7],[3,122,22],ease(f,-21,81)),anchor,ease(f,64,171));
  return {pos,target,sub,aim};
}
const initialFace=shrine(40.5), faceAngles=view(diff(initialFace.target,initialFace.pos));
const downYaw=-(PI/2-heading+.14);
const rx=([x,y,z],a)=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
const toFace=v=>rotate(rx(rotate(v,-downYaw),faceAngles[0]),faceAngles[2]);
const fromFace=v=>rotate(rx(rotate(v,-faceAngles[2]),-faceAngles[0]),downYaw);
const arrival=add(SEAL,[0,0,37]);
const entrance=diff(initialFace.pos,toFace([0,0,-6.9]));
export const faceOrigin=diff(entrance,toFace(arrival));
export const faceRotation=[faceAngles[2],faceAngles[0],-downYaw]; // Rz Rx Rz
export const faceWorld=p=>add(arrival,fromFace(diff(p,entrance)));
function inner(t){
  const {pos,target,sub,aim}=shrine(t);
  
  const end=faceWorld(shrine(43.5).pos);
  const endVel=mul(diff(faceWorld(shrine(43.501).pos),faceWorld(shrine(43.499).pos)),500);
  const eye=t>=43.5?faceWorld(pos):arrival.map((v,i)=>spline(t,[
    [40.5,v,i===2?-rate*37:0],[43.5,end[i],endVel[i]]
  ]));
  const forward=fromFace(diff(target,pos));
  const normal=mul(forward,1/hypot(...forward));
  
  // At the vertical, retain the orientation of the frame instead of
  // allowing track-to to turn arbitrarily about its line of sight.
  const z=mul(normal,-1), x=fromFace(rotate([1,0,0],view(diff(target,pos))[2]));
  const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
  const rot=[atan2(y[2],z[2]),Math.asin(-x[2]),atan2(x[1],x[0])];
  const nose=diff(aim,sub);
  const sx=fromFace(rotate([1,0,0],view(nose)[2]));
  const sy=fromFace(mul(nose,1/hypot(...nose)));
  const sz=sx[0]*sy[1]-sx[1]*sy[0];
  const subRotation=[atan2(sy[2],sz),Math.asin(-sx[2]),atan2(sx[1],sx[0])];
  return {eye,rotation:lerp([0,0,downYaw],rot,ease(t,40.5,43.5)),lens:mix(20.25,26.5,ease(t,40.5,41.25)),
    sub:faceWorld(sub),subRotation,focus:distance(eye,faceWorld(target))};
}
function vessel(t){
  if(t<=9)return avenue(t).sub;
  const start=avenue(9).sub,vel=mul(diff(avenue(9.001).sub,avenue(8.999).sub),500);
  const descent=world([8,-4,-38]);
  const stations=[[9,start,vel],[12,[-2.6,65,31],[.52,15,9]],[14,[-1.8,110,48],[.35,30,7]],[21,GATE,[0,48,6]],
    [26,[0,603,58],[0,22,-12]],[29,descent,rotate([1,2,-44],WELL_ANGLE)],
    [31.5,world([11,-6,-163]),rotate([0,0,-47],WELL_ANGLE)],
    [33.5,world([8,-10,-248]),rotate([-2,-2,-35],WELL_ANGLE)],
    [36,world([5,-7,-323]),rotate([-1,.5,-24],WELL_ANGLE)],
    [39,world([2,-3,-387]),rotate([-1,1,-19],WELL_ANGLE)],
    [40.5,world([0,0,-417]),[0,0,-20]]];
  const p=start.map((_,i)=>spline(t,stations.map(([s,v,d])=>[s,v[i],d[i]])));
  if(t<=40.5)return p;
  // The vessel has already disappeared through the glowing surface.
  const next=inner(t).sub;
  return lerp(add(p,[0,0,-20*(t-40.5)]),next,ease(t,40.5,41.5));
}
export function take(t){
  const camera=t<=40.5?exterior(t):inner(t);
  const {eye}=camera;
  const sub=vessel(t);
  const u=Math.min(40.45,t);
  const direction=diff(vessel(u+.001),vessel(u-.001));
  const orientation=view(direction);orientation[0]-=PI/2;
  // Heading is undefined in a vertical dive. Hold a deliberate bank
  // across the vertical instead of spinning through the yaw singularity.
  if(t>27)orientation[2]=mix(orientation[2],-.25+.62*ease(t,29,38),ease(t,27,28.75));
  let subRotation=t<=9?avenue(t).subRotation:lerp(avenue(9).subRotation,orientation,ease(t,9,12));
  if(t>40.5)subRotation=lerp(subRotation,camera.subRotation,ease(t,40.5,41.35));
  const gateD=distance(eye,GATE),sealD=distance(eye,SEAL);
  const d=mix(gateD,sealD,ease(t,20,28));
  const density=mix(Math.min(.004,1.95/d),Math.min(.0036,1.55/d),ease(t,22,30));
  const focus=t>40.5?mix(37,camera.focus,ease(t,40.5,41.4)):mix(mix(105,gateD,ease(t,10.6,18)),mix(sealD,Math.min(105,sealD),ease(t,29,33)),ease(t,22,29));
  return {eye,rotation:camera.rotation,lens:camera.lens,sub,subRotation,
    density:mix(density,.0073,ease(t,40.5,41.5)),focus,gateD,sealD};
}
export default take;

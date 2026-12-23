import {V,Geo,TAU,lerp,rng,smooth,toObject} from 'core.js';
import {keys} from 'motion.js';
import bpy from 'bpy';
const {sin,cos,PI,pow,abs,min,max,atan2}=Math;
const C=bpy.context,D=bpy.data;
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const mix=(p,q,t)=>p.map((v,i)=>lerp(v,q[i],t));
const line=(g,p,r=.006,m=2,n=5)=>{g.mat=m;g.tube(p,r,n)};
const bead=(g,p,r=.02,m=4)=>{g.mat=m;g.sphere(...p,r,8,5)};
function tether(g,p,q,r=.007){
 line(g,sample(10,t=>V.add(mix(p,q,t),[.017*sin(PI*t),.009*sin(PI*t),.044*sin(PI*t)])),r,2);
 bead(g,p,r*2.1); bead(g,q,r*2.4);
}
// A double bias braid, closed at the foot, finishing on a stiff hoop.
// The mouth angles toward the swimmer and carries a necklace of scallops.
function sleeper(g,foot,mouth,r,child){
 const axis=V.norm(V.sub(mouth,foot));
 const side=V.norm(V.cross([0,0,1],axis)),normal=V.norm(V.cross(axis,side));
 const point=(t,a,offset=0)=>{
  const opening=smooth(.68,1,t);
  const radius=offset+r*(.058+.84*pow(sin(t*PI*.758),.63)+.15*t+.07*cos(PI*t*2))* (1+.063*sin(4*a+3*t));
  const tilt=.45*opening+.047;
  const across=V.add(V.mul(side,cos(a)),V.mul(V.sub(V.mul(normal,.78),V.mul(axis,tilt)),sin(a)));
  const belly=V.mul(side,-r*.234*sin(PI*t));
  return V.add(V.add(mix(foot,mouth,t),belly),V.mul(across,radius));
 };
 const count=child?5:8;
 for(const s of [-1,1]){
  for(let i=0;i<count;i++){
   const a=i*TAU/count;
   line(g,sample(child?21:36,t=>point(t,a+s*(t+.095*sin(PI*t))*TAU*(child?.58:.788))),child?.0037:.0045,2,4);
  }
 }
 for(const a of [0,PI]){
  line(g,sample(25,t=>point(t,a)),child?.006:.009,4);
  for(let i=1;i<(child?4:7);i++){
   const p=point(i/(child?4:7),a,.011);
   bead(g,p,child?.011:.017,i%2?4:1);
  }
 }
 for(const t of [0,.946,1])line(g,sample(28,u=>point(t,u*TAU)),(child?.008:.0115)*(t===.946?.52:1),2,6);
 for(let j=0;j<(child?6:11);j++){
  const a=TAU*j/(child?6:11);
  const p=point(1,a,.013);
  g.push(Geo.along(p,V.sub(p,mouth),child?.013:.021,a));
  g.mat=j%3?4:1;
  g.lathe([[.04,-.62],[.74,-.36],[.94,.22],[.79,.52],[.17,1.02]],10,{mod:u=>1+.11*cos(5*u)});
  g.pop();
 }
 // Stretch the open end by three lines without closing it.
 const pin=child?[.846,.203,-.572]:[.467,.712,-.544];
 for(let i=0;i<3;i++)tether(g,point(1,TAU*(i+.21)/3),pin,child?.0047:.0069);
 tether(g,foot,child?[-.32,-.807,-.582]:[-.583,-.654,-.582],child?.006:.009);
}
function twins(g){
 sleeper(g,[-.378,-.29,-.662],[.233,.379,-.406],.168,false);
 sleeper(g,[-.016,-.409,-.546],[.405,-.137,-.419],.094,true);
}
// The lyre is part of the wall. Its strings have separate tuning pegs
// in the stone. There is no second rail or base beneath the soundboard.
function harp(g){
 const arc=t=>[-.431+.274*t+.129*sin(t*PI),-.53+.843*t,-.559+.112*sin(t*PI)];
 const peg=t=>[-.698+.043*t+.058*sin(PI*t),-.448+.695*t,-.421];
 line(g,sample(25,arc),t=>.012+.019*sin(PI*t)**.7,4,8);
 line(g,sample(22,t=>V.add(arc(t),[.042*sin(t*PI),.01,.009])),.006,2);
 for(let j=0;j<9;j++){
  const t=(j+.42)/9,q=arc(t),p=peg(t);
  line(g,[p,q],j%3?.005:.007,2,4);
  bead(g,p,.022);bead(g,q,.012,1);
 }
 for(const i of [0,1]){
  const q=arc(i);
  tether(g,q,i?[.107,.784,-.502]:[-.544,-.629,-.533],.014);
  g.push(Geo.trs(q,[0,.57,0],.047));g.mat=2;
  g.lathe([[.05,-.23],[.72,-.19],[.95,0],[.78,.183],[.15,.29]],11,{mod:a=>1+.16*cos(6*a)});
  g.pop();
 }
}
const cords=[
 [[-.687,.471,-.58],[.612,.555,-.492],.079,[-.046,.015,.004],7],
 [[.729,.334,-.536],[.259,-.754,-.598],-.14,[.038,.044,.015],8],
 [[-.516,.638,-.43],[.354,-.649,-.393],-.068,[-.043,-.011,.008],6],
 [[-.224,-.75,-.486],[.48,.598,-.614],.072,[.045,-.127,.016],5]
];
function cord(i,t){
 const [a,b,c,skew]=cords[i];
 return V.add(mix(a,b,t),V.add(V.mul(skew,sin(t*PI)),[c*sin(t*PI),.038*sin(t*TAU),.091*sin(t*PI)]));
}
function music(g){
 harp(g);
 for(let i=0;i<cords.length;i++){
  line(g,sample(32,t=>cord(i,t)),.0059,2,5);
  for(let t of [0,1])bead(g,cord(i,t),.026,4);
 }
}
function pendant(r,kind){
 const g=new Geo();
 g.push(Geo.trs([0,0,0],[0,0,0],r));
 if(kind===0){
  g.mat=2;g.lathe([[.24,-.125],[.79,-.146],[.943,-.101],[1,0],[.928,.152],[.39,.21],[.24,.14],[.24,-.125]],20,{mod:t=>1+.068*sin(t*9)});
  g.mat=4;g.lathe([[.632,.185],[.67,.244],[.721,.193]],20);
 }else if(kind===1){
  g.mat=4;
  g.surf(25,9,(u,v)=>{
   const a=(u-.5)*2.429,s=.095+v*(1+.078*sin(46*u));
   return [s*sin(a),s*cos(a)*1.54-.624,(.25+.103*cos(u*TAU*7))*sin(v*PI*.82)];
  });
  for(let j=0;j<7;j++){
   const a=(j/6-.5)*2.429;
   line(g,sample(7,t=>[t*sin(a),t*cos(a)*1.54-.624,.33*sin(t*PI*.82)]),.046,2,4);
  }
 }else{
  g.mat=2;g.push(Geo.trs([0,0,0],[-PI/2,0,0]));
  g.lathe([[.05,-1.13],[.43,-.64],[.573,.117],[.52,.61],[.13,1.16]],12,{mod:a=>1+.15*cos(6*a)});g.pop();
  g.mat=4;g.sphere(0,-1.19,0,.16,6,4);
 }
 g.pop();return g;
}
// Pivot each token about the tangent of its own cord. The room has
// already been turned one quarter-turn relative to the street.
export async function turnShells(mats,host){
 const R=rng(9902);
 const rack=D.objects.new('Carved calendar',null);C.scene.collection.objects.link(rack);
 rack.parent=host;rack.location=[0,-1.5,0];rack.rotation_euler=[PI/2,0,0];
 const turns=[];
 for(let i=0;i<cords.length;i++){
  const count=cords[i][4];
  for(let j=0;j<count;j++){
   const t=(j+R.range(.37,.66))/count;
   const p=cord(i,t),d=V.sub(cord(i,t+.01),cord(i,t-.01));
   const k=(j+2*i)%3;
   const size=R.range(.033,.061)*(j%3===1?1.19:.95);
   const token=await toObject(pendant(size,k),'Notched shell',{mats});
   token.parent=rack;token.location=p;
   const a=R.range(-.72,.81);
   token.rotation_euler=[Math.atan2(d[2],Math.hypot(d[0],d[1])),a,atan2(-d[0],d[1])];
   if((i+j)%3===1){
    const w=R.range(.38,.78),phase=R()*TAU;
    keys(token,'rotation_euler',sample(12,t=>[1+Math.round(239*t),a+1.03*sin(phase+w*t*10)]),{index:1});
    turns.push(token.name);
   }
  }
 }
 return turns;
}
// A buoyant spindle turns a tether taut. In the inverted doorway
// its heavy end is at the attachment, its hollow end out in the flow.
function trade(g){
 const gear=[
 [[.566,-.178,-.24],[.65,.572,-.592],[.082,-.281,.04],0],
 [[.377,-.336,-.269],[.538,.631,-.57],[-.051,-.282,-.016],1],
 [[.147,-.412,-.291],[-.367,.73,-.587],[.045,-.328,.028],2],
 [[-.011,-.133,-.465],[-.207,.79,-.559],[.136,-.232,-.056],3],
 [[.281,.136,-.372],[.823,.165,-.588],[.088,-.226,.051],1]
 ];
 for(const [p,q,d,i] of gear){
  const start=V.sub(p,V.mul(d,.539));
  line(g,sample(19,t=>V.add(mix(start,q,t),[.048*sin(PI*t),.011*sin(PI*t),.026*sin(t*PI)])),.006,2);
  bead(g,q,.025);bead(g,start,.018,4);
  g.push(Geo.along(p,d,V.len(d)));
  g.mat=2;
  g.lathe([[.012,-.55],[.04,-.482],[.031,-.371],[.033,.342],[.052,.39],[.013,.535]],9);
  if(i===0||i===3){
   g.mat=4;
   g.lathe([[.036,-.269],[.218,-.239],[.178,-.193],[.086,-.155],[.105,.135],[.196,.163],[.217,.19],[.039,.21]],14,{mod:a=>1+.093*cos(8*a)});
   line(g,sample(56,t=>[.116*cos(t*TAU*6),.116*sin(t*TAU*6),-.168+.283*t]),.035,2);
  }else if(i===1){
   // Forked tweezers with an eye in the handle.
   g.mat=4;
   for(let s of [-1,1])line(g,sample(10,t=>[s*(.115*sin(PI*.79*t)+.057*t),.064*sin(PI*t),-.146+t*.636]),t=>.042-.021*t,2);
   line(g,sample(18,t=>[.106*sin(t*TAU),.002,-.23+.136*cos(t*TAU)]),.037,4);
  }else{
   // Comb carved from a piece of ribbed shell.
   line(g,[[-.209,0,.1],[.18,0,.1]],.05,2);
   for(let j=-2;j<=2;j++)line(g,[[j*.085,0,.1],[j*.095,.042,.466-.045*abs(j)]],t=>.033-.019*t,2);
  }
  g.pop();
 }
}
export function furnish(g,type){
 if(type===0)twins(g);
 else if(type===2)music(g);
 else if(type===3)trade(g);
 else sleeper(g,[-.48,-.191,-.593],[.332,.274,-.486],.146,false);
}

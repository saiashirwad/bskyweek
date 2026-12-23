import {V,rng,TAU,Geo,toObject,lerp} from 'core.js';
import {samples,loop,onFace} from './masonry.js';
const {PI,sin,cos,abs,pow}=Math;
const line=(g,p,r=.008,m=2,n=6)=>{g.mat=m;g.tube(p,r,n)};
function ring(g,x,y,z,r,m=4){
 g.push(Geo.trs([x,y,z]));loop(g,r,0,.011,18,m);g.pop();
}
function bowl(g,x,y,z,r,clay=5){
 g.push(Geo.trs([x,y,z],[-PI/2,0,0],r));
 g.mat=clay;g.lathe([[.01,0],[.49,.002],[.52,.12],[.72,.24],[.94,.49],[1,.73],[.91,.75],[.87,.58],[.68,.33],[.16,.21],[.006,.21]],26);
 loop(g,.968,.701,.052,26,4);g.pop();
}
function basket(g,x,y,z,s,R){
 g.push(Geo.trs([x,y,z],[0,0,.17],s));
 for(let j=0;j<13;j++){
  const a=j/13*TAU;
  line(g,samples(8,t=>[cos(a)*(.71+.29*sin(t*PI*.77)),-.86+.98*t,sin(a)*(.71+.29*sin(t*PI*.77))]),.04,2,5);
 }
 for(let j=0;j<9;j++){
  const h=j/8;
  line(g,samples(28,t=>{const r=.71+.29*sin(h*PI*.77)+.027*cos(t*TAU*13+j*PI);return [cos(t*TAU)*r,h*.98-.86,sin(t*TAU)*r]}),.05,2,5);
 }
 for(let j=0;j<4;j++){
  const a=TAU*j/4;
  line(g,[[.9*cos(a),.11,.9*sin(a)],[0,1.77,-.42]],.042);
 }
 for(let i=0;i<6;i++){g.mat=i%2?5:4;g.sphere(R.range(-.51,.51),-.1,R.range(-.39,.39),.264,8,5)}
 g.pop();
}
function loom(g,R){
 // A narrow pegged frame. The unfinished cloth ends on a sloping row
 // of knots, with individual warp ends still running to the lower beam.
 g.push(Geo.trs([-1.001,-.49,.445],[.14,-.34,.12]));
 for(const s of [-1,1]){
  line(g,[[s*.277,-.49,0],[s*.277,.56,0]],.031,4);
  line(g,[[-.356,s*.432,0],[.37,s*.432,0]],.039,4);
 }
 for(let i=0;i<17;i++){
  const x=(i-8)*.029;
  line(g,[[x,-.445,.031],[x,-.23,.072],[x,.43,.03]],.0044,i%3===0?1:2,4);
 }
 for(let j=0;j<25;j++){
  line(g,samples(35,t=>[-.243+.487*t,.405-.016*j+.036*t+.013*sin(3*t+j*.21),.053+.007*cos(16*PI*t+j*PI)]),.0087,j%8<5?6:5,4);
 }
 line(g,[[-.182,-.206,.071],[.181,-.17,.095]],.019,1,6);
 for(let i=0;i<3;i++)line(g,samples(12,t=>[.151+.07*sin(t*4+i),-.19-.53*t,.102+.08*t]),.0033,6,4);
 g.pop();
}
function plaything(g){
 // A little carved ferry with a ridged back and a tail on a string.
 g.push(Geo.trs([.86,-.703,.344],[.17,-.27,-.41]));
 line(g,samples(16,t=>[.03*sin(PI*t),.63*t,.087*sin(PI*t)]),.005);
 g.mat=6;g.sphere(0,0,0,.084,14,8);
 g.push(Geo.trs([.014,0,0],[0,PI/2,0]));
 g.lathe([[.006,-.183],[.051,-.124],[.078,-.063],[.08,.045],[.044,.12],[.021,.168]],15);
 g.pop();
 for(const s of [-1,1]){
  g.mat=1;g.sphere(-.083,.022,s*.051,.013,8,4);
  line(g,[[.157,0,.001],[.21,.023,s*.096]],t=>.03*(1-.87*t),4);
  line(g,[[0,.003,s*.046],[.058,-.037,s*.146]],t=>.032*(1-.88*t),6);
 }
 for(let j=0;j<4;j++)line(g,[[j*.032-.06,.028,0],[j*.032-.06,.119,0]],.01,5);
 g.pop();
}
function gardens(g,R,x,y,z,a,h){
 g.push(Geo.trs([x,y,z],[0,0,a]));
 const n=R.int(11,20);
 for(let k=0;k<n;k++){
  const l=h*R.range(.33,1.33),bend=R.range(-.81,.81),s=R.range(-.16,.16),f=R()*TAU;
  const axis=t=>[s+bend*t+.086*sin(t*6+f)*t,t*l-.19*t*t,.081+.24*t+.061*sin(f+t*7)];
  const w=R.range(.012,.061);
  g.mat=k%4?3:5;
  g.surf(3,12,(u,t)=>{
   const [px,py,pz]=axis(t),v=2*u-1,q=w*v*(.08+sin(PI*pow(t,.68))**.68)*(1+.08*cos(45*t));
   return [px+q*cos(f+t*5),py-q*bend,pz+q*sin(f+t*5)+abs(q)*.24];
  });
  if(k%4===1){
   line(g,samples(9,axis),t=>.009*(1-.8*t),3,4);
   for(let j=0;j<3;j++){
    g.mat=5;g.sphere(...axis(.51+j*.125),.017,7,4,{sz:1.6});
   }
  }
 }
 bowl(g,0,-.092,.09,.194,4);
 g.pop();
}
export async function workshop(mats,i){
 const R=rng(i*78+731),g=new Geo();
 g.push(onFace(0));
 if(i===1)loom(g,R);else basket(g,-1.05,-.431,.407,i===0?.261:.197,R);
 for(let j=0;j<3;j++)bowl(g,-.29+.237*j,-.99-.026*cos(j*4),.227,.111+.034*sin(j*2),j===1?6:5);
 if(i===0)plaything(g);else basket(g,.958,-.532,.349,.179,R);
 for(const s of [-1,1]){
  line(g,samples(18,t=>[s*(1.01+.049*sin(t*PI)),.19-.126*sin(t*PI),.193-.139*cos(t*PI*1.39)]),.018,4,7);
  ring(g,1.02*s,.104,.264,.07);
 }
 line(g,[[-.64,-1.018,.191],[.71,-1.018,.191]],.061,0);
 gardens(g,R,-.974,.73,.038,.66,1.13);
 gardens(g,R,.93,.61,.028,-1.07,1.16);
 if(i%2)gardens(g,R,-.38,-1.24,.036,PI-.43,1.47);
 g.pop();
 g.push(onFace(1+i%2));gardens(g,R,.15,1.01,.056,-.61,1.21);basket(g,.828,.425,.294,.157,R);g.pop();
 return await toObject(g,'A family threshold '+i,{mats});
}
export async function fishingNet(mats,origin,width,h,slant){
 const g=new Geo();
 function at(u,t){
  return [origin[0]+width*u+slant*t+.063*sin(4*t),origin[1]+.248*sin(u*PI)+.23*t,origin[2]-h*t-.344*sin(u*PI)*(.55+t)];
 }
 for(let s of [-1,1])for(let j=-12;j<24;j++){
  const p=[];
  for(let k=0;k<=10;k++){
   let u=j/12+s*k/12;
   if(u>=0&&u<=1)p.push(at(u,k/10));
  }
  if(p.length>1)line(g,p,.006,2,4);
 }
 // The two corners are tied back to the houses and the overhead line.
 const top=origin[0]<0?[[-4.82,11.05,2.31],[-1.32,12.29,1.81]]:[[3.93,12.09,1.75],[5.06,11.94,.83]];
 for(let k=0;k<2;k++)line(g,samples(10,t=>at(k,0).map((q,i)=>lerp(q,top[k][i],t)-(i===2?.075*sin(PI*t):0))),.016);
 line(g,samples(16,t=>at(t,0)),.019);
 line(g,samples(16,t=>at(t,1)),.012);
 for(let i=0;i<9;i++){g.mat=5;g.sphere(...at(i/8,1),.033,8,5)}
 return await toObject(g,'An empty net',{mats});
}

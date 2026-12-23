// Nose +Y. Section proceeds from throat, around the lip to the trailing edge.
import {Geo,V,clamp,smooth,gauss,noise3,fbm,TAU,rng,toObject,lerp} from 'core.js';
const {sin,cos,sqrt,abs,max,min,PI,exp,pow,hypot}=Math;
export const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
const R=rng(488);
const leading=a=>39 + 22*exp(-((a/27)**4))-47*(a/140)**2.6+3.1*gauss(a-52,16);
const trailing=a=>-30-42*gauss(a,23)+6*sin(PI*a/142)**1.4-8*gauss(a-91,32)+18*(a/140)**9+2.7*fbm(.14*a,1,1,4);
const arch=a=>3*gauss(a-75,41)-5*(a/140)**6;
const width=a=>1-smooth(17,23,a);
const lip=a=>-3.05+1.2*(a/20)**2+.28*cos(.27*a);
const gap=a=>4.2*(1-.22*(a/23)**2)*width(a);
export function surface(x,t,side){
 const a=abs(x), l=leading(a),w=width(a),b=trailing(a), fin=smooth(27,67,a), wing=1-a/140;
 const c=clamp((t-.205)/.795), round=sqrt(max(0,1-((1-c)**2)));
 const depth=(l-b)*c, naca=2.3*round*(1-c)**1.1*(1.26-.45*c);
 const size=11.8*gauss(a,38)+7.7*wing**.54;
 const h=size*naca*(.93+.07*side)+.22*sin(c*PI);
 let y=l-depth, z=arch(a)-3.3*gauss(a,29)*gauss(c,.12) - fin*.115*(y+8) + side*h;
 if(t<.33){
  const m=clamp(t/.205),inset=1-m;
  const G=gap(a), fold=sin(m*PI*.5)**.28, corner=1-smooth(20,28,a);
  const inner=G*fold*(.96+.1*sin(m*PI*2)),outer=G+2.4*corner+size*sqrt(c)*1.45;
  const rim=smooth(.175,.216,t);
  const oy=lerp(l-(24*w+.08)*inset**1.5, l-depth,rim);
  const oz=lip(a)+side*lerp(inner,outer,rim)+side*.48*gauss(t-.207,.012);
  const k=corner*(1-smooth(.213,.339,t));
  y=lerp(y,oy,k);z=lerp(z,oz,k);
  // round the section continuously around the anterior rim
  const baseZ=arch(a)-3.3*gauss(a,29) - fin*.115*(l+8);
  const th=min(1,t/.205)*PI/2;
  const blend=1-smooth(.205,.321,t);
  const flesh=(1-corner)*blend;
  y+=flesh*(.32+1.4*gauss(a-27.8,6))*cos(th)**2;
  z+=side*flesh*(.88+2.61*gauss(a-27.8,7))*sin(th);
  const lower=gauss(a-25.7,6)*gauss(t-.2,.11);
  z-=1.38*lower;
 }
 const strain=a+3*sin(y*.08)+.12*z;
 let d=.73*fbm(x*.12,y*.08,z*.1,4)+.25*fbm(x*.46,y*.34,z*.32,3);
 d+=(abs(sin(.66*strain+.33*sin(y*.31)))**.52-.67)*1.34*gauss(a-38,9)*gauss(y-22,25);
 d+=(abs(sin(x*1.27/(1.11-.003*y)+.19*sin(.34*y)))**.42-.64)*1.12*gauss(y-28,25)*gauss(a,18)*(side<0?1:.09);
 d+=(abs(sin(.67*y+.17*a+.002*a*a+.3*sin(.24*a)))**.68-.57)*.98*fin*c;
 // Long healed rakes and raised lips around the cuts.
 let scar=0;
 for(let k=0;k<3;k++){
  const dist=(x+35)-.48*(y-32)-3.1*k+.96*sin(.24*y+.4*k)+.68*noise3(x*.21,y*.45,2);
  const f=gauss(y-33+k*3,15);
  d+=f*(.46*gauss(dist,.71)-.65*gauss(dist,.24));scar+=f*gauss(dist,.42);
 }
 if(side<0 && a>9 && a<35){
  for(let j=0;j<5;j++){
   const r=y-(22-4.7*j+.041*(a-16)**2-.2*a);
   const w=gauss(a-20+j*.72,7);
   d+=w*(1.16*gauss(r-1.08,1.23)-2.75*gauss(r,.68));
  }
 }
 const cover=smooth(.13,.21,t)*(1-smooth(.87,1,t));
 z+=d*side*cover;
 y+=d*.6*gauss(t-.216,.056);
 z=lerp(z,arch(140),smooth(130,140,a)); y=lerp(y,-13,smooth(130,140,a));return [x,y,z,side<0?smooth(.19,.32,t)*(1-.67*fin):0,1-smooth(.12,.207,t),scar,cover];
}
export const EYE=[-27.2,leading(27.2)-.45,1.15];
export const back=(x,y)=>surface(x,.205+.795*clamp((leading(abs(x))-y)/(leading(abs(x))-trailing(abs(x)))),1)[2];
function eyes(g,s){
 const o=[-EYE[0]*s,EYE[1],EYE[2]],f=[.76*s,.65,0],u=[.65*s,-.76,0];
 function pt(x,z,y){return [o[0]+u[0]*x+f[0]*y,o[1]+u[1]*x+f[1]*y,z+o[2]-.105*x];}
 g.mat=0;
 g.surf(160,74,(a,v)=>{
  const t=a*TAU,k=sin(t),c=cos(t),p=v*8;
  const rx=2.26+p*(1+.4*c),rz=(k>0?.92:1.09)+p*(.77-.19*c);
  const x=c*rx,z=k*rz*(.78+.22*abs(k))+.1*cos(t*2)-.14;
  const crease=p+.055*sin(t*8+p)+.023*sin(t*19+p*4);
  const noise=fbm(x*.5,z*.55,3,4);
  const ridges=.49*gauss(crease-.38,.25)+.66*gauss(crease-1.36,.53)+.34*gauss(crease-2.56,.39)+.23*gauss(crease-3.75,.6)+.21*gauss(crease-5,.43);
  const h=2.69-.035*x*x-.026*z*z+.74*gauss(p-1.28,1.15)*max(k,0)+ridges+.44*noise*smooth(0,1,p)-.029*p*p-.06*p;
  return [...pt(x,z,h),.08,0,0,0];
 },{wrapU:true,flip:s<0});
 // Cornea, limbus and iris fibres share a convex surface. Inner rings move with the pupil.
 g.mat=1;
 g.surf(160,56,(a,v)=>{
   const t=a*TAU,r=.001+v*2.43,x=r*cos(t),z=r*sin(t);
   return [...pt(x,z,2.97-.137*x*x-.18*z*z),r,noise3(11*cos(t),11*sin(t),2)+.46*noise3(62*cos(t),62*sin(t),4),z,x];
 },{wrapU:true,flip:s>0});
}
export function scroll(g,s){
 g.mat=0;
 // A folded sheet with two distinct margins. The leading margin spirals back under itself.
 const p=(u,t)=>{
  const a=t*TAU,w=cos(a),q=sin(a),k=sin(PI*u);
  const twist=.34+1.13*u+.1*s+.1*sin(8*u);
  const th=-.09+4.42*u**1.6;
  const h=(1-.17*u)*(1-smooth(.935,1,u))**.36;
  const W=(7.35+2.22*k+1.39*gauss(u,.24))*h;
  let X=21.64+4.92*sin(PI*u)-4.82*u,Y=37.7+34.9*sin(u*2.68)+2.9*sin(5.66*u), Z=-8.95-13.7*smooth(.12,.81,u)+4.76*smooth(.76,1,u)+s*k;
  const v=w+.062*sin(5*u+3*w)+.053*noise3(w*3,u*8,s);
  let furrow=0;
  for(const [a,b,d] of [[-.82,.04,.36],[-.71,.06,.65],[-.38,.13,.78],[.12,.072,.66],[.49,.11,.91],[.65,.05,.34]]){
   const e=v-a+.06*sin(3*a+9*u);
   furrow+=(gauss(e+b,b*1.6)*.54-gauss(e,b*.56))*d;
  }
  const m=4.4*(1-smooth(.04,.53,u))+2.26-1.41*u;
  const c=h*(2.3*k*w*w+q*(m+furrow*(.35+k))+.61*fbm(w*5,u*9,s,4));
  X+=w*W*cos(twist)+sin(twist)*c;
  const b=w*W*sin(twist)-cos(twist)*c;
  Y+=b*sin(th);Z+=b*cos(th);
  return [s*X,Y,Z,.31+.29*q,0,0,0];
 };
 g.surf(132,132,(u,v)=>p(v,u),{wrapU:true,flip:s<0});
}
function rake(g){
 const r=rng(33);
 for(const side of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<93;i++){
  const x=-20.7+.45*i+.1*j, a=abs(x),q=gap(a), y=leading(a)-1.34-4.95*j;
  const l=(side>0?1.06:.35)+.27*j+.28*pow(a/21,3)+r.range(-.13,.13);
  g.mat=2;g.surf(8,12,(u,v)=>{
   const t=u*TAU;
   return [x+.115*cos(t)*(1-v*.77)-.043*x*v*v,y-2.48*v+.72*sin(t)*(1-v*.66),lip(a)+side*q*(1.32-l*v),v,j,0,0];
  },{wrapU:true,flip:side>0});
 }
}
export function tail(g){
 g.mat=0;
 g.surf(32,138,(u,v)=>{
  const a=TAU*u,r=(10*(1-v)**4+.22)*(1-smooth(.98,1,v));
  return [r*cos(a)+17*v*sin(5*v),-45-119*v,r*sin(a)*.73+10*v*sin(4*v)+.7,.31-.31*sin(a),0,0,0];
 },{wrapU:true});
 for(let s of [-1,1])g.surf(52,60,(u,v)=>{
   const t=TAU*u,r=(10*(1-v)+5*sin(v*PI)),x=s*(1+22*v),y=-49-32*v-7*v*v+r*cos(t);
   return [x,y,1.8*sin(t)*r*.13+7*v*v-1,.28,0,0,0];
 },{wrapU:true,flip:s<0});
}
export function links(g,path,n,r,start=0){
 const arc=line(400,path),lens=[0];for(let i=1;i<arc.length;i++)lens.push(lens[i-1]+V.len(V.sub(arc[i],arc[i-1])));
 const L=lens[400],step=L/n;
 function p(f){const d=clamp(f)*L;let k=1;while(lens[k]<d&&k<400)k++;return V.add(arc[k-1],V.mul(V.sub(arc[k],arc[k-1]),(d-lens[k-1])/(lens[k]-lens[k-1])||0));}
 for(let j=0;j<n;j++){
  const t=(j+.5)/n,loc=p(t),dir=V.norm(V.sub(p(t+.5/n),p(t-.5/n))),e=V.norm(V.cross(dir,abs(dir[0])>.92?[0,1,0]:[1,0,0])),f=V.cross(dir,e),a=j*PI/2+.41+start;
  const lat=V.add(V.mul(e,cos(a)),V.mul(f,sin(a)));
  g.tube(line(22,u=>V.add(loc,V.add(V.mul(dir,cos(u*TAU)*(step*.5+r*1.22)),V.mul(lat,sin(u*TAU)*r*2.43)))),r,7,{cap:false});
 }
}
const girdle=(v,s,a=39)=>{
 const t=v*TAU,side=sin(t)>0?1:-1,k=(1-cos(t))*.5;
 const x=s*(a+3.5*sin(PI*k)+1.8*k),p=surface(x,.205+.795*k,side);
 return p.slice(0,3);
};
function yoke(g,s){
 g.mat=3;
 for(let i=0;i<38;i++){
  const pt=(u,v)=>{
   const f=(v*.985+i)/38,t=f*TAU,d=cos(u*TAU),x=39+2.38*d;
   const p=girdle(f,s,x),l=sin(u*TAU)*1.27+.41+.09*noise3(x*4,p[1],p[2])+.33*abs(d)**7;
   return [p[0],p[1]+l*cos(t),p[2]+l*sin(t),v*4,d,0,0];
  };
  g.surf(30,7,pt,{wrapU:true,flip:s>0});
  if(i%2===0)for(let k=-1;k<=1;k++){
   g.tube(line(19,t=>pt(.25+.079*sin(PI*t)+.05*k,.13+.73*t)),.15,6);
  }
 }
 // shell clasp sunk in the front of the yoke
 const o=girdle(.011,s,39);g.push(Geo.along(o,[.34*s,.94,.13]));
 g.lathe([[3,-1.62],[3.4,.7],[3.25,1.33],[2.91,1.51],[2.73,1.24],[2.56,1.26],[2.45,1.46],[.02,1.55]],60);
 for(let i=-5;i<=5;i++){
  const a=i*.213;g.tube(line(22,t=>[(.26+2.46*t)*sin(a),-1+(.26+2.95*t)*cos(a),1.54+.25*sin(PI*t)]),t=>.07+.22*t,7);
 }
 for(let i=0;i<22;i++)g.sphere(3*cos(i*TAU/22),3*sin(i*TAU/22),1.48,.126,7,4);
 g.pop();
 g.mat=4; links(g,t=>girdle(t,s,46),49,.54);
 for(const a of [36.7,41.2,45,48]){
  g.mat=0;
  for(const i of [.04,.29,.56,.88]){
   const b=g.n;g.tube(line(46,t=>girdle(i+t*.153,s,a+.66*sin(8*t))),t=>(.28+R()*.17+.77*sin(t*PI))*(.42+.59*sin(t*PI)),12);for(let m=b;m<g.n;m++)g.dat.splice(4*m,4,.16,0,0,0);
  }
 }
}
function crust(g){
 g.mat=5;
 const r=rng(2026);
 for(let j=0;j<374;j++){
   const s=r.pick([-1,1]),neck=j<148;
   const a=neck?r.pick([35.7,42.4,44.6,47.8])+r.gauss()*.73:r.range(11,123);
   const v=neck?r.range(.217,.64):r.range(.213,.275);
   const L=r.range(.85,4.72),W=r.range(.2,.86),phase=r()*TAU;
   const path=(u,w)=>{
    const k=u*2-1,b=sin(u*PI)**.34*(1+noise3(9*u,j*.4,2)*.63),bend=.4*sin(6*u+phase)+.28*sin(3*u+phase)+.21*noise3(12*u,phase,3);
    const x=s*(a+(neck?bend+W*w*b:L*k)),t=max(.209,v+(neck?L*k:bend+W*w*b)*.007);
    const p=surface(x,t,1);return p;
   };
   g.surf(34,6,(u,w)=>{
    const h=w*2-1,p=path(u,h);
    p[2]+=(.12+.39*r()**3)*sin(u*PI)**.61*(1-h*h)-.1*h*h-.06;
    return [...p,u,w,0,0];
   },{flip:s<0});
   for(let i=0;i<17;i++){
    const p=path(r(),r.range(-1.2,1.2));g.push(Geo.along(p,[r.gauss()*.3,r.gauss()*.26,1],r.range(.045,.154),r()*TAU));
    g.lathe([[1.2,-.62],[.91,.75],[.59,r.range(.89,1.62)],[.31,.62]],5,{mod:()=>r.range(.48,1.34)});g.pop();
   }
 }
}
export function stroke(ob,offset=0,eye=null){
 const me=ob.data,n=me.vertices.length,co=new Float32Array(n*3),q=new Float32Array(n*3);me.vertices.foreach_get('co',co);
 ob.shape_key_add({name:'Rest'});
 for(let j=0;j<2;j++){
  const k=ob.shape_key_add({name:['Shoulder','Tip'][j],from_mix:false});k.slider_min=-1;
  q.set(co);for(let i=0;i<n;i++){
   const x=co[3*i],y=co[3*i+1],z=co[3*i+2],a=clamp((abs(x)-32)/108),f=clamp((-y-59)/128),ph=j*PI/2+2.16*a-.008*y-.1*Math.sign(x);
   q[3*i+2]+=a**1.92*(26*cos(ph)-.14*(y+9)*sin(ph))+f*9*cos(j*PI/2-3*f);
   q[3*i+1]+=a**1.8*8*sin(ph);q[3*i]+=f*11*sin(j*PI/2-4*f);
   if(y>54&&abs(x)>11&&abs(x)<37)q[3*i+2]+=1.8*smooth(54,72,y)*cos(j*PI/2+.19*z);
  }
  k.data.foreach_set('co',q);
  for(let f=-7;f<305;f+=8){
   k.value=sin((f-121)/192*TAU+.78+offset+j*PI/2);k.keyframe_insert('value',{frame:f});
  }
 }
 if(eye){
  q.set(co);
  const k=ob.shape_key_add({name:'Light reflex',from_mix:false});
  for(const [i,j,s] of eye)for(let a=i;a<j;a++){
   const y=(a-i)/160|0,r=y/56*2.43+.001,t=((a-i)%160)/160*TAU;
   const rr=r-.59*min(r/.86,1)*clamp((1.76-r)/.9),dx=(rr-r)*cos(t),dz=(rr-r)*sin(t),dh=(r*r-rr*rr)*(.137*cos(t)**2+.18*sin(t)**2);
   q[a*3]+=s*(dx*.65+dh*.76);q[a*3+1]+=-.76*dx+.65*dh;q[a*3+2]+=dz-.105*dx;
  }
  k.data.foreach_set('co',q);
  for(const [f,a] of [[1,0],[141,0],[146,.23],[151,1],[160,.9],[182,.25],[214,0]]){k.value=a;k.keyframe_insert('value',{frame:f});}
 }
}
export async function animal(mats){
 const g=new Geo(),ranges=[];
 for(const s of [-1,1])g.surf(848,208,(u,v)=>{const t=2*u-1;return surface(85*t+55*t**5,v,s);},{flip:s>0});
 rake(g);tail(g);
 for(const s of [-1,1]){
  scroll(g,s);eyes(g,s);ranges.push([g.n-160*57,g.n,s]);yoke(g,s);
 }
 crust(g);
 const ob=await toObject(g,'leviathan',{mats});stroke(ob,0,ranges);return ob;
}

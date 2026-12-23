// All offsets in units, +Y forward. The front foot plants for half the
// two-step cycle. Its speed relative to the pelvis cancels the root motion.
import {smooth as S,lerp as L,TAU} from 'core.js';
const {sin,cos,abs,max,min,exp}=Math;
export const CENTER=[0,.104,.268],DOWN=[0,.155,.040];
export function foot(c){
 const t=c-Math.floor(c);
 if(t<=.5)return [.135-.54*t,0];
 const v=(t-.5)*2;
 return [-.135+.27*(v-sin(v*TAU)/TAU),.029*sin(v*Math.PI)**2];
}
export function sway(c){return [.009*sin(TAU*c),.002*sin(2*TAU*c),.009*sin(TAU*c)**2]}
export function deform(kind,c,label,x,y,z){
 const side=x>0?1:-1,arm=label==='sleeve',hand=['digit','palm','thumb'].includes(label);
 const shoe=label==='shoe',head=['face','hood','cowl lining','veil'].includes(label);
 const cloth=['tunic','mantle','stole'].includes(label);
 const t=TAU*c,front=S(-.02,.043,y),base=S(.201,.02,z),back=S(.015,-.066,y);
 if(kind==='Step'){
   const [dx,dy,dz]=sway(c);
   const [stride,lift]=foot(c+(side===1?0:.5));
   if(shoe)return [x,y+stride*(1-.52*S(.024,.078,z)),z+lift];
   const [a,h]=foot(c),[b,k]=foot(c+.5);
   const spread=S(-.021,.021,x);
   const march=L(b,a,spread);
   const knee=max(0,march*.54+L(k,h,spread)*1.7);
   const lead=(max(a,b)*.50+march*.26)*front+min(a,b)*.39*back+march*.25*(1-front-back);
   const f=S(.022,.205,z);
   const loose=arm?(1-S(.018,.069,y))*S(.32,.21,z):0;
   return [x+dx*(.38+.62*f)+.005*base*sin(t-.85),
     y+dy*f+base*(lead-.01)+knee*front*exp(-(((z-.116)/.063)**2))*.69+.008*loose*side*cos(t-.48),
     z+dz*f+base*(.008*front+.009*abs(sin(t-.37))+.009*side*sin(t-.67))];
 }
 if(kind==='Bow'){
   const angle=.425*S(.314,.376,z),u=z-.341,v=y-.004;
   return [x,.004+v*cos(angle)+u*sin(angle),.341+u*cos(angle)-v*sin(angle)];
 }
 if(kind==='Float'){
   return [x+.023*base,y-base*.059+.006*back,z+base*.018];
 }
 if(kind==='Current'){
   const d=base*.011+(arm?.004:0);
   return [x+d,y+.55*d*side,z+d*.36];
 }
 if(kind==='Kneel'){
   if(shoe)return [x,y*.58-.066,z*.47];
   // Sit over folded calves, folding the cloth round the knee. The
   // spine curls progressively from the waist up through the neck.
   const a=.24+.68*S(.214,.394,z),co=cos(a),si=sin(a),q=z-.211;
   const upperY=-.025+y*co+q*(.19+.46*S(.213,.476,z));
   const upperZ=.101+q*(.89-.21*S(.28,.467,z))-y*si;
   const f=S(.114,.215,z),knee=S(.03,.12,z)*S(.206,.143,z);
   const lowY=y*(.81+.18*knee)-.021+.052*knee*front,lowZ=z*.448;
   const reaching=hand?1:arm?S(-.009,.069,y)*S(.315,.219,z):0;
   return [x*(1+.22*base),L(L(lowY,upperY,f),y+.051,reaching),
     max(.002,L(L(lowZ,upperZ,f),z-.228,reaching))];
 }
 if(kind==='Empty'){
   let s=hand?1:arm?S(.01,.068,y):0;
   return [x+s*side*.047,y-s*.072,z-s*.069];
 }
 return [x,y,z];
}
export function rig(ob,geo,labels,parts=null){
 ob.shape_key_add({name:'Basis'});
 const add=(kind,i,c=0)=>{
   const key=ob.shape_key_add({name:kind+i,from_mix:false});
   const dst=new Float32Array(geo.p.length);
   for(let j=0;j<labels.length;j++){
     const a=j*3;
     const member=parts?.find(p=>p.start<=j&&p.end>j);
     const X=member?.x??0,h=member?.h??1;
     let v=deform(kind,c,labels[j],(geo.p[a]-X)/h,geo.p[a+1]/h,geo.p[a+2]/h);
     if(labels[j]==='prop'){
       const d=kind==='Step'?sway(c):[0,0,0];
       v=d.map((u,k)=>geo.p[a+k]+u);
     }
     dst.set([X+v[0]*h,v[1]*h,v[2]*h],a);
   }
   key.data.foreach_set('co',dst);
   key.value=0;
   if(kind==='Current')key.slider_min=-1;
 };
 for(let i=0;i<12;i++)add('Step',i,i/12);
 for(const k of parts?['Current']:['Kneel','Bow','Float','Current','Empty'])add(k,'');
}

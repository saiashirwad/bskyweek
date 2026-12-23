// Same lofts as lib/warden2.mjs. Start before erosion. No masonry, regalia, plinth or shell.
import {Geo,clamp as cl,smooth as S,lerp as L} from 'core.js';
export function costume(lod,{bare=false,free=false}={}){
const kind='a',headless=false;
const detail={
  near:{face:[64,52],hood:[72,22],'cowl lining':[36,16],veil:[24,18],tunic:[76,38],mantle:[74,34,1],stole:[14,22,1],sleeve:[34,38],digit:[8,8],thumb:[8,10],palm:[12,12],shoe:[12,7]},
  middle:{face:[16,13],hood:[28,8],'cowl lining':[14,8],veil:[8,6],tunic:[24,14],mantle:[20,10,1],stole:[4,7,1],sleeve:[12,14],thumb:[5,4],palm:[7,6],shoe:[7,5]},
  far:{'cowl lining':[8,5],face:[6,4],tunic:[10,8],sleeve:[6,6],palm:[4,3],shoe:[5,3]}
}[lod];
const {abs:A,cos:C,sin:B,PI:P,exp:E,sqrt:Q,hypot:H,min,max,floor,round,atan2,sign}=Math,T=2*P;
const G=(d,w)=>E(-((d/w)**2)), D=(d,w,f=.36)=>S(w,w*f,A(d)),repeat=x=>x-round(x);
const path=(t,p)=>{
 let i=0;while(i<p.length-2&&t>p[i+1][0])i++;
 const a=p[max(i-1,0)],b=p[i],c=p[i+1],d=p[min(i+2,p.length-1)],w=c[0]-b[0],u=cl((t-b[0])/w);
 let q=[];for(let k=1;k<b.length;k++)q.push(L(b[k],c[k],u*u*(3-2*u))+w*u*(1-u)*((1-u)*(c[k]-a[k])/(c[0]-a[0])-u*(d[k]-b[k])/(d[0]-b[0])));
 return q;
};
const pos=[],tag=[],wear=[],idx=[],sz=[],parts=[];
let abrasion=1;
function pt(x,y,z,m=0,s=abrasion){
 if(!Number.isFinite(x+y+z+m+s))throw Error('bad vertex '+[x,y,z,m,s]);
 pos.push(x,y,z);tag.push(m);wear.push(s);return tag.length-1;
}
function face(...q){sz.push(q.length);idx.push(...q)}
function piece(label,f){
 const v=tag.length,h=idx.length,m=sz.length;f();let vol=0;
 for(let i=m,j=h;i<sz.length;j+=sz[i++])for(let k=2;k<sz[i];k++){
  const a=3*idx[j],b=3*idx[j+k-1],c=3*idx[j+k];
  vol+=pos[a]*(pos[b+1]*pos[c+2]-pos[b+2]*pos[c+1])+pos[a+1]*(pos[b+2]*pos[c]-pos[b]*pos[c+2])+pos[a+2]*(pos[b]*pos[c+1]-pos[b+1]*pos[c]);
 }
 if(vol<0)for(let i=m,j=h;i<sz.length;j+=sz[i++])for(let k=0;k<sz[i]>>1;k++){const l=j+sz[i]-1-k,t=idx[l];idx[l]=idx[j+k];idx[j+k]=t}
 parts.push({label,v,n:tag.length-v,vol:A(vol/6),h,m,end:sz.length});
}
// A continuous circular cross section, sealed at either end or joined as a loop.
function loft(name,n,m,fn,loop=false){
 if(!detail[name])return;[n,m]=detail[name];piece(name,()=>{
 const start=tag.length;
 for(let j=0;j<m+!loop;j++)for(let i=0;i<n;i++)pt(...fn(i/n*T,j/m,i,j));
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
 const l=start+j*n,r=start+((j+1)%(m+!loop))*n,k=(i+1)%n;face(l+i,l+k,r+k,r+i)}
 if(!loop)for(let end=0;end<=1;end++){
 const k=start+end*m*n,avg=[0,0,0];for(let i=0;i<n;i++)for(let j=0;j<3;j++)avg[j]+=pos[(k+i)*3+j]/n;
 const c=pt(...avg,0,0);
 for(let i=0;i<n;i++)end?face(k+i,k+(i+1)%n,c):face(k+(i+1)%n,k+i,c);
 }
 });
}
// Paired surfaces with stepped edges. u across, v along, w through thickness.
function slab(name,n,m,k,fn){
 if(!detail[name])return;[n,m,k]=detail[name];piece(name,()=>{
 const count=(n+1)*(m+1),start=tag.length;
 for(const s of [0,1])for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 const a=pt(...fn(i/n,j/m,s,i,j));if(i&&j)s?face(a-n-2,a-n-1,a,a-1):face(a-n-2,a-1,a,a-n-1);
 }
 let rim=[];
 for(let i=0;i<n;i++)rim.push([i,0]);for(let j=0;j<m;j++)rim.push([n,j]);
 for(let i=n;i>0;i--)rim.push([i,m]);for(let j=m;j>0;j--)rim.push([0,j]);
 let prev=rim.map(([i,j])=>start+j*(n+1)+i);
 for(let t=1;t<=k;t++){
 const next=rim.map(([i,j])=>t===k?start+count+j*(n+1)+i:pt(...fn(i/n,j/m,t/k,i,j)));
 prev.forEach((a,i)=>{const h=(i+1)%rim.length;face(a,prev[h],next[h],next[i])});prev=next;
 }
 });
}
function visage(){
 const profile=[[-.965,.028,.06,.34],[-.917,.193,.238,.293],[-.82,.306,.409,.213],[-.67,.41,.534,.125],[-.48,.502,.615,.077],[-.24,.59,.665,.045],[-.112,.617,.685,.031],[.09,.624,.72,.015],[.37,.637,.744,-.002],[.61,.591,.716,-.02],[.83,.442,.57,-.04],[1.01,.054,.09,-.02]];
 // The sampling density peaks on the midline. Relief is shaped on the oval before the head bows.
 loft('face',400,340,(t,v)=>{
 const u=t-.636*B(t),h=L(-.96,.99,v),[w,d,cy]=path(h,profile);
 let x=B(u)*w,y=C(u)*d+cy,a=A(x);
 if(C(u)>0){
 const eye=(a-.285)/.203,ey=h+.034-.057*eye*eye-.018*eye,eu=S(1.14,.82,A(eye)),e=max(0,1-eye*eye);
 let r=-.108*G(a-.287,.236)*G(h-.048,.164)+.052*G(a-.372,.18)*G(h+.163,.119);
 const brow=h-.202+.73*(a-.285)**2+.021*G(a,.16);
 r+=.052*G(brow,.091)*G(a-.22,.30)+.025*G(brow,.029)*S(.538,.38,a)*S(.039,.13,a)-.017*G(brow+.053,.024)*G(a-.3,.205);
 // Wide closed eyes, double edge with a lifted canthus
 r+=.078*G(h-.015,.12)*G(eye,.86);
 r+=eu*(.034*G(ey-.039,.048)+.023*G(ey+.032,.022)-.043*G(ey,.012)-.024*G(ey-.096*e-.023,.014));
 r-=.012*G(ey+.078-.01*eye,.014)*G(eye,.81);
 // High continuous bridge, tip, columella and alae
 const [nh,nw]=path(h,[[-.345,0,.04],[-.301,.038,.045],[-.277,.148,.057],[-.244,.211,.081],[-.198,.233,.087],[-.128,.207,.073],[.071,.115,.063],[.202,.045,.091],[.37,0,.13]]);
 r+=nh*E(-((a/nw)**2.38))+.044*G(a,.138)*G(h+.097,.248);
 r+=.091*G(a-.102,.045)*G(h+.245,.052)-.063*G(a-.082,.028)*G(h+.278-.15*(a-.08),.014);
 r-=.016*G(a-.147,.015)*G(h+.25,.037);
 r+=.009*G(a-.042,.023)*G(h+.353,.073);
 // Cupid's bow and closed mouth
 let l=a/.242,yy=h+.47+.009*G(l,.19)-.008*G(l-.39,.215)-.023*l*l,edge=S(1.07,.72,l),top=.061*(1-l*l)+.018*G(l-.29,.21),bottom=-.083*max(0,1-l*l);
 r+=.029*G(a,.236)*G(h+.45,.151)+edge*(.057*G(yy-.022,.043)+.069*G(yy+.042,.047)-.044*G(yy,.011)-.012*G(yy-top,.013)-.012*G(yy-bottom,.015));
 r-=.025*G(a-.226,.034)*G(yy,.025)+.02*G(a,.156)*G(h+.59,.049);
 r+=.036*G(a,.18)*G(h+.715,.084);
 // gill cuts wrap around the mandible
 for(let i=0;i<4;i++){
 const j=A(atan2(B(u),C(u))),f=j-.72+i*.035,b=h+.355+i*.084-.32*f-.151*f*f;
 r+=(.022*G(b+.031,.025)-.056*G(b,.016))*S(-.06,.11,f)*S(.88,.53,f);
 }
 y+=r*S(0,.31,C(u));
 }
 return [x,.184+.986*y+.168*h,8.52+.986*h-.168*y,0,.18];
 });
}
// Front and back of the mantle share a family of non-parallel pleats.
const torso=[[.53,1.914,1.453,-.101],[.78,1.868,1.414,-.097],[1.29,1.653,1.233,-.097],[2.65,1.344,1.035,-.056],[3.86,1.155,.85,-.012],[4.28,1.08,.811,0],[4.86,1.18,.852,0],[5.71,1.344,.885,0],[6.42,1.532,.823,-.018],[6.83,1.468,.785,-.027],[7.12,1.012,.694,0],[7.51,.526,.48,.048],[8.05,.421,.41,.068]];
function pleat(a,t){
 const b=a+.58*B(a+.22*t)+.12*B(2*a-.26*t),y=repeat(b/T);
 return .117*G(y-.135,.204)-.126*G(y+.18,.091)+.041*G(y+.369,.083)-.041*G(y+.308,.054);
}
function garment(){
 loft('tunic',416,220,(u,t)=>{
 const z=L(.531,7.95,t),[w,d,c]=path(z,torso),a=atan2(B(u),C(u)),b=A(a);
 const phi=19*u+1.39*B(u*5+z*.74)+1.28*B(u*4-z*.85)+2.58*B(u*3.0+z*.45)+.44*B(7*u+.75*z)+1.13*z;
 let r=pleat(phi,u*5)*(.72+.63*S(4,1,z))*S(.22,.51,b)*S(7.49,5.82,z);
 const sw=z*2.4-1.54*b+.47*B(u*7+z*.43);
 r+=S(.24,.81,b)*S(2.2,4.05,z)*S(6.73,5.25,z)*(.089*B(sw*3)+.033*B(sw*6));
 r+=.052*G(z-.751,.067)+.041*G(z-.93,.033);
 let X=(w+r)*B(u),Y=c+(d+r)*C(u),Z=z;
 if(headless&&z>5.95){
 const f=1-.978*cl((z-7.036)/.914);
 X*=f;Y*=f;
 Z=L(z,split(X,Y)-.154,cl((z-5.95)/1.086)**2.8);
 }
 return [X,Y,Z,0,.96];
 });
 slab('mantle',266,130,6,(u,v,f)=>{
 const z=L(.526,7.066,v),[w,d,c]=path(z,torso),open=.803+.107*B(z*1.14+.47)+.059*B(2.21*z)+.17*S(2.74,.56,z)-.23*S(5.6,7.1,z);
 const a=L(open,T-open,u),q=min(u,1-u)*6.2;
 const phi=15*T*u+2.63*B(u*T*3+z*.497)+1.53*B(T*u*5-z*.39)+1.27*z+1.11*B(T*u+z*1.75);
 const s=S(6.99,5.76,z),fold=1.54*pleat(phi,T*u*3)+.081*B(T*u*6+z*.72)+.034*B(T*u*12+z*1.07);
 const r=.074+.217*f+.112*S(2.6,.62,z)+S(.14,.7,q)*s*fold+f*(.089*G(q-.092,.068)+.056*G(q-.269,.036));
 const X=(w+r)*B(a),Y=c+(d+r)*C(a);
 return [X,Y,headless?L(z,split(X,Y)-.067,S(6.113,7.29,z)):z,q<.22&&f>.9?1:0,1.16];
 });
 slab('stole',116,242,6,(u,v,f)=>{
 const l=2*u-1,z=L(.733,6.382,v)+.217*l*l*(1-v)**6,[w,d,c]=path(z,torso);
 const x=l*(.477+.086*S(3,1,z)+.062*S(4.2,6,z)),a=A(l),b=.045*B(3*z+.43);
 const m=0;
 const cut=.046*m+.026*G(a-.716,.038)+.025*G(repeat((z-.987)/.714),.042)*S(.732,.62,a);
 const rim=.072*G(a-.87,.084)+.034*G(a-.982,.042)+.021*B(z*30)*G(a-.788,.041);
 let y=c+d*Q(1-(x/w)**2)+L(-.137,.148+b+rim-cut,f);
 return [x,y,z,f>.9&&(m>.23||a>.764||cut>.018)?1:0,.59];
 });
}
function hands(s){
 const put=(x,y,z,m=0,w=.34)=>[x*s,y,z,m,w];
 loft('palm',86,62,(u,t)=>{
 const [x,y,z,w,d,rot]=path(t,[[0,1.134,1.052,5.108,.233,.218,.06],[.252,.767,1.443,5.107,.197,.164,.39],[.518,.528,1.65,5.119,.269,.17,.584],[.83,.391,1.859,5.126,.315,.14,.656],[.97,.347,1.975,5.136,.262,.113,.658],[1,.35,2.002,5.152,.15,.051,.651]]);
 const a=w*B(u),b=d*C(u)+.011*G(t-.666,.223)*C(7*u);
 return put(x+a*C(rot)-b*B(rot),y+a*.415*(1-t),z+a*B(rot)+b*C(rot));
 });
 for(let i=0;i<4;i++){
 const angle=.227+i*.264,start=-.163+.031*i,stop=[.76,1.11,1.206,1.193][i];
 loft('digit',30,52,(u,t)=>{
 let th=L(start,stop,t),phi=angle+.083*(1-t)+.034*B(t*P)+(.105*i-.093)*t**2;
 const nail=D(t-.861,.092,.77)*D(atan2(B(u),C(u)),.742,.827);
 const r=(.084-.023*t-.007*(i===0)+.006*G(t-.423,.061)+.005*G(t-.741,.034)+.007*nail-.004*G(t-.708,.017))*Q(max(.005,1-cl((t-.897)/.103)**2));
 let l=.604+.029*G(t-.43,.139)+.03*G(t-.737,.099)-.024*t+r*C(u),off=r*B(u);
 return put(l*C(th)*B(phi)+off*C(phi),1.86+l*B(th),5.62-l*C(th)*C(phi)+off*B(phi));
 });
 }
 loft('thumb',36,54,(u,t)=>{
 const [x,y,z,r]=path(t,[[0,.625,1.496,5.114,.121],[.267,.561,1.539,5.324,.137],[.621,.509,1.525,5.516,.095],[.804,.479,1.515,5.607,.087],[.95,.438,1.488,5.699,.059],[1,.421,1.475,5.725,.012]]);
 return put(x+r*C(u),y+r*B(u),z-.47*r*B(u));
 });
}
function sleeves(s){
 const lost=kind==='c'&&s===1;
 loft('sleeve',196,174,(u,t)=>{
 const v=lost?min(.437,.62*t):t;
 const [x,y,z,w,d,ang]=path(v,[[0,1.13,-.036,7.016,.192,.188,0],[.066,1.28,-.021,6.896,.523,.469,.084],[.173,1.445,.073,6.508,.553,.608,.183],[.357,1.514,.174,5.683,.542,.605,.22],[.516,1.573,.446,4.951,.548,.583,.93],[.646,1.414,.777,4.778,.558,.697,1.534],[.873,1.017,1.23,4.776,.461,.781,1.784],[.925,.949,1.322,4.769,.464,.82,1.78],[.955,.943,1.326,4.8,.341,.643,1.75],[1,1.138,1.072,4.908,.226,.413,1.63]]);
 // Tilt the cuff plane inwards. Fine radial ridges merge into deeper elbow pleats.
 const p=S(.388,.766,v)*.918,f=.955*S(.522,.274,v)+.81*S(.529,.876,v);
 const fold=f*(.061*C(7*u+v*7+.472*B(u*3+v*13))+.031*C(14*u+v*14))+.046*B(v*33+2*B(u*3)+u*2)*G(v-.495,.191)+.054*C(5*u-v*5)*G(v-.676,.184);
 const rim=.052*G(v-.842,.009)+.037*G(v-.866,.009)+.071*G(v-.918,.012)+.019*G(v-.891,.021)*C(32*u);
 const r=fold*(1-S(.733,.869,v))+rim+.022*C(11*u-7*v)*G(v-.783,.053);
 const a=(w+r)*B(u),b=(d+r)*C(u),front=b*C(ang);
 let X=x+a*C(p)-front*B(p),Y=y+a*B(p)+front*C(p),Z=z+b*B(ang);
 if(lost){
 const h=cl((t-.705)/.295),j=S(.251,.437,v);
 X=L(X,x,h*.972);Y=L(Y,y,h*.972);Z=L(Z,5.246+.582*F(3.18*X,3.18*Y,seed,5)+.223*(X-1.5)-.271*Y,j);
 }
 if(headless)Z=L(Z,min(Z,split(s*X,Y)-.027+.072*B(17*X)*C(Y*8)),S(6.23,6.61,Z));
 return [s*X,Y,Z,!lost&&v>.831&&v<.932?1:0,1];
 });
 if(!lost){hands(s)}
}

if(bare){delete detail.hood;delete detail.veil;delete detail['cowl lining']}
if(free){delete detail.sleeve;delete detail.palm;delete detail.digit;delete detail.thumb}
visage(); garment(); sleeves(1);sleeves(-1);
detail.shawl=lod==='near'?[84,30]:lod==='middle'?[24,10]:[8,4];
loft('shawl',84,30,(u,t)=>{
 const a=atan2(B(u),C(u)),front=(C(u)+1)/2,b=A(a);
 const w=1.018+1.002*S(0,.81,t),d=.864+.46*S(0,.81,t);
 const z=8.10-t*(1.67+.54*C(2*u)+.25*C(u))+.09*B(4*u+.46);
 const drape=.076*C(5*P*t+1.72*C(u*2)+.52*B(3*u))+.115*G(t-.91,.046)+.046*C(13*u-3*t);
 const pinch=1-.24*S(.86,1,t);
 return [(w+drape)*B(u)*pinch,(d+drape)*C(u)*pinch-.075,z,0];
});
for(const side of [-1,1]){
 loft('shoe',12,7,(u,t)=>{
   const [w,d,c]=path(t,[[0,.25,.68,.13],[.19,.323,.8,.18],[.46,.331,.79,.177],[.7,.302,.53,-.06],[1,.27,.36,-.12]]);
   return [side*.529+w*B(u),c+d*C(u),.704*t];
 });
}
const geo=new Geo(),labels=[];
geo.fs=sz;geo.fv=idx;
for(const p of parts){
 const hand=['palm','digit','thumb'].includes(p.label),arm=p.label==='sleeve';
 const shoe=p.label==='shoe',cloth=['tunic','stole','mantle'].includes(p.label);
 const skin=p.label==='face'||hand,trim=p.label==='stole';
 for(let i=p.v;i<p.v+p.n;i++){
   let [x,y,z]=pos.slice(3*i,3*i+3);
   const w=S(5,.5,z),k=S(6.4,8.6,z);
   let X=x*(.039+.001*k-.006*w),Y=y*(.043+.003*k),Z=.016+(z-.526)*.0464;
   if(shoe){X=x*.044;Y=y*.049;Z=z*.105}
   if(cloth){
     Z+=w*w*(.003+.003*B(x*4+y*1.6)+.003*C(x*2-y*3)+.007*S(.4,1.3,y));
     Y-=w*w*.013;
   }
   if(arm||hand){
     const t=hand?1:S(.54,1.52,y);
     X=L(X,x*.059,t);Y=L(Y,.104+(y-1.86)*.068,t);Z=L(Z,.268+(z-5.62)*.064,t);
   }
   if(p.label==='face')Y-=.005;
   if(['face','hood','cowl lining','veil'].includes(p.label)){
    X*=p.label==='face'?1.03:1.083;
    Z+=.003+.037*S(9.88,7.45,z);
    Y+=.012*S(7.2,9.5,z);
   }
   if(p.label==='shawl'){X*=1.09;Z-=.014*S(0,.035,Y)}
   geo.p.push(X,Y,Z);labels.push(p.label);
   geo.dat.push(tag[i],skin?1:0,Z/.45,arm?1:0);
 }
 for(let i=p.m;i<p.end;i++)geo.fm.push(skin?1:shoe?3:trim?2:0);
}
// Single hood, rolled around the open front. An elliptical crown flows
// into one continuous skirt of cloth at the nape. No secondary headpiece.
if(!bare){
 geo.mat=0;
 const n=lod==='near'?80:lod==='middle'?28:10,m=lod==='near'?48:lod==='middle'?17:7;
 geo.surf(n,m,(u,v)=>{
   const a=T*u,h=v*P*.5,t=B(h),z=.326+.124*t;
   const drape=S(.415,.326,z),arch=Q(max(.0001,1-(max(0,z-.403)/.047)**2));
   const full=.040+.022*drape*drape;
   const w=full*arch,d=(.046+.012*drape)*arch;
   const plait=.0021*C(a*9+12*z)*drape+.00072*B(5*a-22*z)*drape;
   const x=(w+plait)*B(a);
   let y=.009+.005*S(.37,.45,z)+(d+plait)*C(a);
   const oval=H(x/.026,(z-.404)/.033);
   if(C(a)>0)y+=arch*(.0031*G(oval-1.05,.102)-.047*S(1.045,.854,oval));
   return [x,y,z,0,0,z/.45,0];
 },{wrapU:true,flip:true});
}else{
 geo.mat=1;geo.push(Geo.trs([0,-.006,.404],[.12,0,0],[.026,.026,.032]));
 geo.sphere(0,0,0,1,lod==='middle'?16:8,lod==='middle'?10:4);geo.pop();
}
geo.mat=bare?1:0;
geo.tube([[0,0,.334],[0,0,.367],[0,.002,.397]],.022,lod==='far'?6:14);
while(labels.length<geo.n)labels.push('hood');
return {geo,labels};
}



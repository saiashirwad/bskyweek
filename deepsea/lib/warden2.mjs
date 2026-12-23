// node warden2.mjs a /private/tmp/warden2.ply [bust]
// All dimensions in Warden space. Closed lofts, broad reliefs and dressed masonry.
import fs from 'node:fs';
const [kind='a',out='/private/tmp/warden2.ply',mode='all']=process.argv.slice(2);
const core=fs.readFileSync(new URL('core.js',import.meta.url),'utf8');
const {noise3:N,clamp:cl,smooth:S,lerp:L,fbm:F,V,rng}=await import('data:text/javascript,'+encodeURIComponent(core.slice(core.indexOf('export const TAU'),core.indexOf('export class Geo'))));
const {abs:A,cos:C,sin:B,PI:P,exp:E,sqrt:Q,hypot:H,min,max,floor,round,atan2,sign}=Math,T=2*P;
const G=(d,w)=>E(-((d/w)**2)), D=(d,w,f=.36)=>S(w,w*f,A(d)),repeat=x=>x-round(x);
const seed='abcd'.indexOf(kind)*12.315+2.11,headless=kind==='b';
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
 piece(name,()=>{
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
 piece(name,()=>{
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
function pearl(name,x,y,z,a,b,c,mask=1,n=24){
 loft(name,n,18,(u,v)=>{const t=(v-.5)*3.08;return [x+a*C(t)*B(u),y+b*C(t)*C(u),z+c*B(t),mask,.24]});
}
function cord(name,n,fn,sides=10,loop=false){
 loft(name,sides,n,(u,t)=>{
 let [x,y,z,r,m=1,f=1]=fn(t),q=V.norm(V.sub(fn(loop?t+.001:min(1,t+.001)),fn(loop?t-.001:max(0,t-.001)))),a=V.norm(V.cross(q,[0,1,0])),b=V.cross(q,a);
 return [x,y,z].map((v,k)=>v+r*(C(u)*a[k]+f*B(u)*b[k])).concat(m,.25);
 },loop)
}
function letter(x,y,i){
 const r=H(x,y),a=atan2(y,x)+i*1.95;let q=D(r-.34,.058)*S(.36,.44,A(repeat(a/T)*T));
 if(i%4!==2)q=max(q,D(r-.167,.047)*(i%3===0?S(-.7,-.55,C(a)):1));
 if(i%2)q=max(q,D(y-.09*B(i),.04)*D(x,.44,.91));
 if(i%3!==1)q=max(q,D(x,.043)*D(y,.44,.92));
 if(i%4===2)q=max(q,D(r,.106));
 if(i%3===1)q=max(q,D(C(4*a),.32)*D(r-.39,.068));
 return q;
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
function hood(){
 // vaulted temple opening. Concentric fillets turn at the sides of the jaw.
 loft('hood',320,88,(u,t)=>{
 const a=atan2(B(u),C(u)),b=A(a),v=t*T,r=(1-C(v))*.5,f=B(v),j=S(1.4,2.6,b);
 let w=.649+.33*r+.037*G(b-1.35,.36)+.58*j+.18*G(b-2.29,.303), z=1.023+.296*r+.064*G(a,.24)+.074*j;
 let y=.115+.516*f+.213*C(u)+.121*j;
 if(f>0)y+=.071*G(r-.09,.067)+.057*G(r-.25,.043)+.064*G(r-.55,.16)-.061*G(r-.383,.051)+.022*C(35*r+2*B(a*5))*S(.35,.7,r);
 return [w*B(u),y,8.499+z*C(u)-.53*j,r<.31&&r>.175&&f>0?1:0,.62];
 },true);
 loft('cowl lining',144,62,(u,v)=>{let z=L(6.78,9.76,v),w=path(z,[[6.78,.76],[7.09,.858],[7.2,.921],[7.91,.812],[8.58,.828],[9.22,.721],[9.57,.481],[9.76,.051]])[0],q=w+.038*C(u*14+z)*S(9.72,9.27,z);
 return [q*B(u),-.17+q*.781*C(u),z,0,.7]});
 for(let s of [-1,1]){
 loft('veil',112,88,(u,v)=>{
 const z=L(6.78,8.8,v),[x,y,w,d]=path(z,[[6.78,1.18,-.015,.355,.617],[7.18,1.035,-.082,.364,.547],[7.65,.771,-.087,.211,.455],[8.24,.764,-.061,.136,.392],[8.8,.79,.118,.12,.334]]);
 const f=.041*C(6*u+.86*z)+.017*C(12*u+z*1.72),r=S(8.8,7.75,z);
 return [s*(x+(w+f*r)*B(u)),y+(d+f*r)*C(u),z,0,.72];
 });
 }
}
function regalia(){
 const hoop=(u,t,e=0)=>{let a=A(atan2(B(u),C(u))),z=8.806+.106*B(a*1.64)+.188*t;
 return [(.661+e)*B(u),.26+(.681+e)*C(u)-.042*t,z]};
 loft('diadem',320,40,(u,v)=>{
 let t=.5-.5*C(T*v),m=B(T*v),e=m<0?m*.081:.034*m+.027*G(t-.11,.069)+.024*G(t-.87,.055)+.015*C(u*56)*G(t-.5,.224);
 return [...hoop(u,t,e),1,.26];
 },true);
 for(let s of [-1,1])for(let i=0;i<3;i++)cord('crest vane',42,t=>{
 const x=.047+.424*t-.029*i*t,y=.981-.292*t*t-.026*i*t,z=8.904+.12*i+(.358-.065*i)*t+.025*B(t*P);
 return [s*x,y,z,.017+.029*B(t*P)**.62,1,1.43]});
 cord('mandorla',96,t=>[.119*B(T*t)*(1-.31*C(T*t)),.993-.053*C(t*T),8.999+.221*C(T*t),.022],12,true);
 pearl('brow pearl',0,.982,8.976,.094,.095,.17,1,36);
 for(let i=-3;i<=3;i++)pearl('diadem stud',...hoop(i*.196,.49,.038),.036,.031,.04);
}
function shell(){
 const lobes=15;
 slab('scallop',lobes*28,156,14,(u,v,w)=>{
 const a=(u-.5)*3.31,phi=a*lobes/3.31,flute=Q(max(0,1-(2*repeat(phi))**2)),b=A(a);
 const len=3.836-.908*(a/1.65)**2-.194*(1-flute),dx=B(a)*.856,dz=C(a);
 let cut=10;
 if(kind==='c'||kind==='d'){
 // Terminate the flutes individually so the fractured outline survives the haze.
 const k=-phi,broken=kind==='d';
 const profile=broken?
 [[-1.1,4.1],[.02,3.76],[.54,3.88],[.95,3.51],[1.41,3.048],[1.82,3.11],[2.25,3.147],[2.64,2.524],[3.14,2.203],[3.48,1.766],[3.67,2.332],[4.12,2.636],[4.37,2.58],[4.71,2.161],[5.29,2.082],[5.56,2.598],[5.92,2.85],[6.39,2.909],[6.57,3.37],[7.5,3.58]]:
 [[-7.5,.55],[-2,.648],[-1,1.101],[-.25,.929],[.48,1.569],[1,1.243],[1.54,2.537],[1.786,2.759],[2.2,2.138],[2.53,2.673],[2.89,3.47],[3.14,3.701],[3.61,3.758],[7.55,3.83]];
 cut=path(k,profile)[0]+.316*F(a*8.63,seed,w*.52,4)+.064*B(49*a+w)+.074*B(87*a+2*w);
 }
 const r=L(.275,min(len,max(cut,.36)),v),g=S(.38,2.53,r),rib=(.5+.5*C(T*phi))**.54;
 const h=r-.137*flute*S(.8,3.3,r)+.012*B(a*8),band=G(h-3.438,.043)+G(h-2.93,.056)+G(h-2.124,.048);
 const rings=.014*G(repeat(h*4.67+.14*B(h*7)),.127)+.005*B(h*71);
 let y=-.832+.031*r*r-.038*r+.128*b*b-.158*(1-w)+.141*w;
 y+=g*((rib-.52)*.227+.026*C(T*phi*3)+.014*C(T*phi*5)+(w*2-1)*(rings+.051*band+.045*G(r-len+.073,.041)));
 y+=.049*(1-g)*C(T*phi)-.029*G(r-len,.034)*(w*2-1);
 return [dx*r,y,6.605+dz*r,0,1.04];
 });
}
function normals(){
 const n=new Float32Array(pos.length);
 for(let i=0,j=0;i<sz.length;j+=sz[i++]){
 const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3,d=idx[j+sz[i]-1]*3;
 const u=pos[c]-pos[a],v=pos[c+1]-pos[a+1],w=pos[c+2]-pos[a+2],x=pos[d]-pos[b],y=pos[d+1]-pos[b+1],z=pos[d+2]-pos[b+2];
 const f=1;
 for(let k=0;k<sz[i];k++){const q=3*idx[j+k];n[q]+=f*(v*z-w*y);n[q+1]+=f*(w*x-u*z);n[q+2]+=f*(u*y-v*x)}
 }
 for(let i=0;i<n.length;i+=3){let l=H(n[i],n[i+1],n[i+2])||1;for(let k=0;k<3;k++)n[i+k]/=l}
 return n;
}
// Distance to the nearest piece, sampled a hand and a forearm along the normal.
function cavities(n){
 const scale=29,nx=266,ny=264,nz=422,o=[132,131,83],xy=nx*ny,grid=new Float32Array(xy*nz).fill(1e6);
 for(let i=0;i<pos.length;i+=3){
 const x=round(pos[i]*scale)+o[0],y=round(pos[i+1]*scale)+o[1],z=round(pos[i+2]*scale)+o[2];grid[x+y*nx+z*xy]=0;
 }
 const p=new Int32Array(nz),end=new Float64Array(nz+1),val=new Float32Array(nz);
 function edt(offset,stride,l){
 let j=-1;end[0]=-Infinity;
 for(let i=0;i<l;i++){const a=grid[offset+i*stride];if(a>1e5)continue;
 let h=-Infinity;while(j>=0){h=.5*(i+p[j]+(a-val[j])/(i-p[j]));if(h>end[j])break;j--}
 j++;end[j]=j?h:-Infinity;p[j]=i;val[j]=a;
 }
 if(j<0)return;
 end[j+1]=Infinity;j=0;
 for(let i=0;i<l;i++){while(end[j+1]<i)j++;grid[offset+i*stride]=val[j]+(i-p[j])**2}
 }
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)edt(k*xy+j*nx,1,nx);
 for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)edt(k*xy+i,nx,ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)edt(j*nx+i,xy,nz);
 function sample(i,d){
 const x=(pos[i]+n[i]*d)*scale+o[0],y=(pos[i+1]+n[i+1]*d)*scale+o[1],z=(pos[i+2]+n[i+2]*d)*scale+o[2];
 const q=floor(x)+nx*floor(y)+xy*floor(z),u=x-floor(x),v=y-floor(y);
 const plane=k=>L(L(grid[k],grid[k+1],u),L(grid[k+nx],grid[k+nx+1],u),v);
 return Q(L(plane(q),plane(q+xy),z-floor(z)))/scale;
 }
 return i=>{
 const a=sample(i,.14),b=sample(i,.75),c=sample(i,.36);
 return [cl(a/.136),cl(min(b/.73,c/.24,a/.072))];
 };
}
function save(){
 const n=normals(),cav=cavities(n);
 const buf=Buffer.alloc(tag.length*28+sz.length+idx.length*4);
 let q=0,orb=100,lo=[100,100,100],hi=[-100,-100,-100];
 for(let i=0;i<tag.length;i++){
 const j=3*i,x=pos[j],y=pos[j+1],z=pos[j+2];
 orb=min(orb,H(x,y-1.86,z-5.62));
 for(let k=0;k<3;k++){lo[k]=min(lo[k],pos[j+k]);hi[k]=max(hi[k],pos[j+k])}
 for(const f of [x,y,z,...cav(j),cl((z+1.9)/12.4),tag[i]]){if(!Number.isFinite(f))throw Error('bad attribute at '+j);buf.writeFloatLE(f,q);q+=4}
 }
 for(let i=0,j=0;i<sz.length;i++){buf[q++]=sz[i];for(let k=0;k<sz[i];k++){buf.writeInt32LE(idx[j++],q);q+=4}}
 fs.writeFileSync(out,Buffer.concat([Buffer.from('ply\nformat binary_little_endian 1.0\nelement vertex '+tag.length+'\nproperty float x\nproperty float y\nproperty float z\nproperty float da\nproperty float db\nproperty float dc\nproperty float dd\nelement face '+sz.length+'\nproperty list uchar int vertex_indices\nend_header\n'),buf]));
 console.log(parts.filter(a=>a.n>4000).map(a=>a.label+' '+a.n).join(', '),{vertices:tag.length,orb,lo,hi});
}
function build(){
 if(!headless){shell();visage();hood();regalia()}
 if(mode!=='bust')body();
 age();
 if(process.env.AUDIT)check();
 save();
}
// Front and back of the mantle share a family of non-parallel pleats.
const torso=[[.53,1.914,1.453,-.101],[.78,1.868,1.414,-.097],[1.29,1.653,1.233,-.097],[2.65,1.344,1.035,-.056],[3.86,1.155,.85,-.012],[4.28,1.08,.811,0],[4.86,1.18,.852,0],[5.71,1.344,.885,0],[6.42,1.532,.823,-.018],[6.83,1.468,.785,-.027],[7.12,1.012,.694,0],[7.51,.526,.48,.048],[8.05,.421,.41,.068]];
function pleat(a,t){
 const b=a+.58*B(a+.22*t)+.12*B(2*a-.26*t),y=repeat(b/T);
 return .117*G(y-.135,.204)-.126*G(y+.18,.091)+.041*G(y+.369,.083)-.041*G(y+.308,.054);
}
function split(x,y){
 // Three tectonic facets with a sheared edge across the remaining shoulders.
 const u=x+.43*y+.035*N(6*x,6*y,2.9)+.066*N(1.9*x,1.9*y,8),v=y-.24*x;
 const facet=min(7.48-.285*x+.11*y,7.142+.389*x-.23*y);
 const ledge=max(6.749-.087*x-.128*y,facet);
 const step=.225*S(.183,.268,u)-.137*S(.734,.819,u);
 const plane=min(ledge-step,7.392-.494*v+.175*x);
 return plane+.016*F(27*x,27*y,1.849,3)+.009*N(7*x,7*y,3.164);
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
 const m=letter(l*.747,(z-1.34)/.714-round((z-1.34)/.714),round((z-1.34)/.714)+9);
 const cut=.046*m+.026*G(a-.716,.038)+.025*G(repeat((z-.987)/.714),.042)*S(.732,.62,a);
 const rim=.072*G(a-.87,.084)+.034*G(a-.982,.042)+.021*B(z*30)*G(a-.788,.041);
 let y=c+d*Q(1-(x/w)**2)+L(-.137,.148+b+rim-cut,f);
 return [x,y,z,f>.9&&(m>.23||a>.764||cut>.018)?1:0,.59];
 });
}
// Layered pectoral on the shoulder line. The lowest arcs frame a hanging pearl.
function collar(){
 loft('gorget',468,168,(u,v)=>{
 const q=v<.83333?v*1.2:(1-v)*6,f=B(v<.83333?P*q:T-P*q),a=A(atan2(B(u),C(u)));
 let t=q;
 if(headless){
 const k=cl((7.66-split(B(u)*1.312,C(u)*.898))/(1.623-.974*S(0,1.63,a)),.25,.936);
 t=k+(1-k)*q;
 }
 const z=7.651-t*(1.623-.974*S(0,1.63,a))+.065*B(a*3)-.196*G(a,.208)*t*t;
 const glyph=letter(repeat(u*26/T), (t-.668)*3.92,round(u*26/T)+8);
 let e=f>0?.061*G(t-.068,.038)+.06*G(t-.174,.043)+.098*G(t-.34,.077)+.031*G(t-.469,.022)+.071*G(t-.524,.027)+.064*G(t-.811,.024)+.104*G(t-.91,.064)+.027*G(t-.977,.018)- .032*glyph:.196*f;
 e+=f>0?.038*G(t-.242,.031)*C(u*45)+.016*C(u*76)*G(t-.918,.036):0;
 e*=1-.54*S(.783,1.53,a);
 const X=(.58+1.189*t+e)*B(u),Y=(.614+.41*t+.107*B(P*t)+e)*C(u)+.108;
 const Z=headless?min(z-.507*S(.946,1.427,a),split(X,Y)-.077-.073*q):z;
 const sink=headless?1-.318*S(.91,1.46,a):1;
 return [X*sink,Y*sink,Z,f>0&&(glyph>.3||G(t-.34,.083)>.44||t>.824)?1:0,.56];
 },true);
 for(let s of [-1,1]){
 for(let i=0;i<3;i++)cord('clasp rays',29,t=>[s*(.065+.229*t),1.212-.149*t,6.255+.105*i+.192*t,.012+.025*B(t*P)]);
 }
 cord('clasp ring',72,t=>[.162*B(t*T),1.209,6.276+.231*C(t*T),.035],12,true);
 pearl('clasp',0,1.182,6.284,.133,.155,.181,1,32);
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
function wristlet(s){
 loft('wristlet',64,36,(u,v)=>{
 const t=.5-.5*C(v*T),r=.208+.044*B(T*v)+.026*(G(t-.13,.085)+G(t-.88,.08))+.011*C(22*u)*G(t-.5,.26);
 return [s*(.822-.143*t+r*B(u)*.702),1.349+.143*t+r*B(u)*.712,5.111+r*.898*C(u),1,.42];
 },true)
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
 if(!lost){hands(s);wristlet(s)}
}
function plinth(){
 const levels=[[3.42,3.175,-1.9,-.397],[2.979,2.73,-.479,.123],[2.546,2.305,.036,.643]];
 levels.forEach(([a,b,bottom,top],i)=>{
 const h=top-bottom,div=[238,98,167][i],steps=[76,27,49][i],corner=8;
 loft('stylobate',4*(div+corner),steps+2,(u,v,j,row)=>{
 const side=floor(j/(div+corner)),k=j%(div+corner),l=2*min(1,k/div)-1;
 const t=cl((row-1)/steps),z=bottom+h*t,rad=.166;
 const wide=side%2?b:a,high=side%2?a:b;
 const point=l*(wide-rad),alpha=max(0,(k-div)/corner)*P*.5;
 const edge=min(z-bottom,top-z),fade=S(0,.152,edge)*S(1,.935,A(l));
 const cap=.032*G(top-z-.074,.049);
 const bevel=.061*G(edge,.037)+.076*(row===0||row===steps+2);
 const X=repeat(l*4.5)*.68,Y=(t-.317)*1.6,arc=atan2(X,Y),rho=H(X,Y);
 const fan=S(1.072,.936,A(arc))*S(.434,.382,rho-.024*C(14*arc))*S(.023,.083,rho)*(.042+.017*C(14*arc)+.019*G(rho-.328,.025));
 const wave=.041*G(t-.496-.156*B(point*9.25),.083);
 const motif=fade*[fan,0,wave][i];
 const radius=rad-.026+cap+motif-bevel;
 const x=point+radius*B(alpha),y=high-rad+radius*C(alpha);
 return [[x,y,-x,-y][side],[y,-x,-y,x][side]-.1,z,motif>.012?1:0,S(.005,.074,edge)*(.491+.345*S(.775,.965,A(l)))];
 });
 });
}
function body(){
 garment();collar();sleeves(1);sleeves(-1);plinth();
 if(headless)slab('fracture',208,129,9,(u,v,w)=>{
 const a=2*u-1,b=2*v-1;
 const j=a*Q(1-.5*b*b),k=b*Q(1-.5*a*a),r=H(j,k);
 const e=S(.79,1,r),cut=.053*N(7*j,7*k,31)+.023*N(19*j,19*k,15);
 const x=j*(1.702+.23*k*k+e*cut),y=k*(1.028+.044*j*j+e*cut)-.028;
 const z=L(6.181,split(x,y)-.078*S(.914,1,r+.51*cut),w);
 return [x*(.785+.215*S(.14,1,w)),y*(.802+.198*S(.14,1,w)),z,0,.12];
 });
}
function age(){
 const n=normals();
 for(let j=0;j<tag.length;j++){
  let i=j*3,x=pos[i],y=pos[i+1],z=pos[i+2],e=wear[j],s=x+seed;
  const moss=S(-.21,.46,N(s*1.49,y*1.42,z*1.12)),chip=S(.29,.617,N(s*3.2,y*3.2,z*3.2)+.161*N(13*s,13*y,13*z)),pit=S(.373,.689,N(16*s,16*y,16*z));
  const line=x+.384*z+.102*y+.13*F(s*3,y*2,z*3,4)+([0,.41,-.472,-.748]["abcd".indexOf(kind)]),a=G(line-3.48,.015)*S(7.78,8.36,z)*S(9.92,9.41,z);
  const fault=x-.477*z+.154*y+.276*F(s*2.3,y*2.3,z*2.3,4),b=G(fault+.412,.039)*S(2.11,3.882,z)*S(8.09,6.79,z);
  const c=G(line+1.143,.033)*S(4.5,2.9,z);
  const r=e*(.045*F(s*1.27,y*1.21,z*1.31,4)-.078*chip*(.29+.72*moss)-.026*pit*(.18+.94*moss)-.041*(b+c))-.031*a*e**.46;
  if(z> -1.899)for(let k=0;k<3;k++)pos[i+k]+=r*n[i+k]*S(-1.9,-1.761,z);
  if(headless&&z>6.3&&j<parts.at(-1).v){const hit=split(pos[i],pos[i+1])-.061; if(pos[i+2]>hit)pos[i+2]=hit-.014*(pos[i+2]-hit)+.004*N(5*x,5*y,7*z)}
  const dx=pos[i],dy=pos[i+1]-1.86,dz=pos[i+2]-5.62,d=H(dx,dy,dz);
  if(d<.527){const t=(.519+.008*E(-((d-.527)**2)/.00021))/d;pos[i]=dx*t;pos[i+1]=1.86+dy*t;pos[i+2]=5.62+dz*t}
 }
}
build();
// Audit closed oriented edges, lamp clearance and physical attachment. The fitted
// stones remain separate closed surfaces within the one render mesh.
function check(){
 const points=new Map(),set=parts.map((o,i)=>i),key=(x,y,z)=>x*1e8+y*1e4+z;
 const root=i=>set[i]===i?i:(set[i]=root(set[i]));
 let bad=0,mind=Infinity;
 const ptAt=i=>pos.slice(i*3,i*3+3);
 const lamp=[0,1.86,5.62];
 function dist(a,b,c){
  const e=V.sub(b,a),f=V.sub(c,a),g=V.sub(lamp,a),n=V.norm(V.cross(e,f));
  const edge=(u,v)=>{const ab=V.sub(v,u),ao=V.sub(lamp,u),x=V.dot(ab,ao);return V.len(V.sub(ao,V.mul(ab,cl(x/(V.dot(ab,ab)||1)))))};
  const side=(u,v)=>V.dot(V.cross(V.sub(v,u),V.sub(lamp,u)),n)>=0;
  return side(a,b)&&side(b,c)&&side(c,a)?A(V.dot(g,n)):min(edge(a,b),edge(b,c),edge(c,a));
 }
 for(const [id,p] of parts.entries()){
 const edges=new Map();
 for(let i=p.m,j=p.h;i<p.end;j+=sz[i++]){
  for(let k=0;k<sz[i];k++){
   const a=idx[j+k],b=idx[j+(k+1)%sz[i]],key=min(a,b)*1e6+max(a,b);
   if(a===b)bad++;
   if(edges.has(key)){if(edges.get(key)===(a<b))bad++;edges.delete(key)}else edges.set(key,a<b);
  }
  const a=ptAt(idx[j]);if(V.len(V.sub(a,lamp))<1.7){
   for(let k=2;k<sz[i];k++)mind=min(mind,dist(a,ptAt(idx[j+k-1]),ptAt(idx[j+k])));
   if(sz[i]===4)mind=min(mind,dist(ptAt(idx[j+1]),ptAt(idx[j+2]),ptAt(idx[j+3])),dist(a,ptAt(idx[j+1]),ptAt(idx[j+3])));
  }
 }
 if(edges.size)bad+=edges.size;
 for(let i=p.v;i<p.v+p.n;i++){
  const k=key(round(pos[i*3]*48),round(pos[i*3+1]*48),round(pos[i*3+2]*48));
  if(points.has(k))set[root(id)]=root(points.get(k));else points.set(k,id);
 }
 }
 console.log('edge faults',bad,'closest face',mind,'contact groups',Object.values(Object.groupBy(parts,(_,i)=>root(i))).map(g=>g.map(p=>p.label).join(',')));
}

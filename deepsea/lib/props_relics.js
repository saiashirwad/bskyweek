import {splitSaddles,orient} from './props_topology.js'
import {TAU,V,Geo,rng,material,lerp,smooth,noise3,clamp,fbm,gauss} from './core.js'
import {Parts,arc,range,spline,finish,studio,bounds} from './props_tools.js'
import {polygonize,smin,smax,box,ell,cap,face} from './sculpt.js'
await ba.session.reset({width:1600,height:900,fps:30})
const {cos,sin,abs,sqrt,PI,pow,hypot,max,min,atan2,round,ceil}=Math
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],O=[0,0,0],sides=[-1,1]
let g,R
function ornament(f){const t=g.tag;g.tag=1;f();g.tag=t}
const band=(p,d,r,b,n=88,k=12)=>ornament(()=>g.ring(0,p,d,r,b,n,k))
const tube=(pts,r,n=12,k=0)=>g.rod(0,pts,r,n,k)
const pearl=(p,r,n=20,k=14)=>g.ball(0,p,r,n,k)
function volume(nx,ny,nz,f){
 const grid=new Int32Array((nx+1)*(ny+1)*(nz+1)).fill(-1)
 function point(x,y,z){
   const id=(z*(ny+1)+y)*(nx+1)+x
   if(grid[id]<0)grid[id]=g.vert(...f(x/nx,y/ny,z/nz))
   return grid[id]
 }
 function plane(w,h,F,flip){
   for(let i=0;i<w;i++)for(let j=0;j<h;j++){
     let a=F(i,j),b=F(i+1,j),c=F(i+1,j+1),d=F(i,j+1)
     if(flip)g.face(a,d,c,b);else g.face(a,b,c,d)
   }
 }
 for(let k=0;k<2;k++){
   plane(nx,ny,(x,y)=>point(x,y,k*nz),!k)
   plane(ny,nz,(y,z)=>point(k*nx,y,z),!k)
   plane(nz,nx,(z,x)=>point(x,k*ny,z),!k)
 }
}
function stone(p,s,r=.048,h=.058,carve=null){
 const dims=s.map(x=>max(4,ceil(x/h))),half=s.map(x=>x/2)
 r=min(r,...half.map(a=>a*.84))
 volume(...dims,(u,v,w)=>{
   const q=[u,v,w].map((a,j)=>s[j]*(a-.5)),core=q.map((a,j)=>clamp(a,-half[j]+r,half[j]-r))
   const [x,y,z]=V.add(core,V.mul(V.norm(V.sub(q,core)),r))
   return V.add(p,carve?carve(x,y,z,u,v,w):[x,y,z])
 })
}
function lathe(prof,n=128,h=.028,F=null,loop=false){
 const rows=[]
 for(let i=0;i<(loop?prof.length:prof.length-1);i++){
   const a=prof[i],b=prof[(i+1)%prof.length],k=ceil(hypot(a[0]-b[0],a[1]-b[1])/h)
   for(let j=0;j<k;j++)rows.push([lerp(a[0],b[0],j/k),lerp(a[1],b[1],j/k)])
 }
 if(!loop)rows.push(prof[prof.length-1])
 g.skin(0,n,rows.length,(a,j)=>{
   const [r,z]=rows[j]
   return F?F(a,r,z,j):[r*cos(a),r*sin(a),z]
 },loop)
}
function sdf(f,lo,hi,h,mask=()=>0){
 const {p,fv}=polygonize(f,lo,hi,h,2.2),n=p.length/3
 const par=new Int32Array(n)
 for(let i=0;i<n;i++)par[i]=i
 function root(i){while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i}
 for(let i=0;i<fv.length;i+=4)for(let j=1;j<4;j++)par[root(fv[i+j])]=root(fv[i])
 const cnt=new Int32Array(n)
 let best=-1
 for(let i=0;i<n;i++){const k=root(i);cnt[k]++;if(best<0||cnt[k]>cnt[best])best=k}
 for(let k=0;k<2;k++){
   const acc=new Float32Array(n*3),c=new Uint8Array(n)
   for(let i=0;i<fv.length;i+=4)for(let j=0;j<4;j++){
     const a=fv[i+j],b=fv[i+((j+1)%4)]
     for(let r=0;r<3;r++)acc[3*a+r]+=p[3*b+r]
     c[a]++
   }
   for(let i=0;i<n;i++)if(c[i])for(let q=0;q<3;q++)p[3*i+q]=lerp(p[3*i+q],acc[3*i+q]/c[i],.44)
 }
 const first=g.fs.length,base=g.n,ids=new Int32Array(n)
 for(let i=0;i<n;i++)if(root(i)===best){
   const x=p[3*i],y=p[3*i+1],z=p[3*i+2]
   ids[i]=g.vert(x,y,z);g.dat[ids[i]*4+3]=mask(x,y,z)
 }
 for(let i=0;i<fv.length;i+=4)if(root(fv[i])===best)g.face(ids[fv[i]],ids[fv[i+1]],ids[fv[i+2]],ids[fv[i+3]])
 splitSaddles(g,first,base)
}
function fan(p,size,rot=[0,0,0],broken=0,N=13){
 g.push(Geo.trs(p,rot,size))
 ornament(()=>{
   volume(N*12,4,48,(u,v,t)=>{
     const a=(u-.5)*2.39,flute=.5+.5*cos(N*TAU*u),f=pow(flute,.54)
     const chip=broken*smooth(.52,.8,u)*(.28+.13*sin(23*u)+.08*noise3(17*u,3*v,2))
     const l=.108+t*(.83+.166*cos(a)-.025*cos(2*a)+.046*f-chip)
     const rim=.024*sin(t*PI*8)*smooth(.68,.85,t)
     const y=(v-.5)*(.21-.126*t)+.14*sin(t*PI)-.104*t*t+.084*t*f+rim
     return [l*sin(a),y,l*cos(a)]
   })
   pearl([0,0,.108],[.204,.144,.128],28,18)
   for(const s of sides)pearl([s*.17,0,.115],[.108,.087,.066])
 })
 g.pop()
}
function seal(p,d,r,seed=0){
 g.push(Geo.along(p,d,r))
 ornament(()=>{
   g.cyl(0,O,Z,.98,.18,48)
   band([0,0,.087],Z,.899,.084,48,8)
   band([0,0,.099],Z,.572,.038,44,8)
   band([0,0,.099],Z,.327,.069,36,8)
   pearl([0,0,.081],[.175,.175,.16],16,10)
   arc(11,(a,i)=>{
     if((i+seed)%7===0)return
     const d=i%3===0?.585:.684
     tube([[d*cos(a),d*sin(a),.102],[.806*cos(a+.061),.806*sin(a+.061),.102]],.047,7)
   })
 })
 g.pop()
}
function erode(strength,offset){
 const p=g.p
 for(let i=0;i<p.length;i+=3){
   const x=p[i]+offset,y=p[i+1],z=p[i+2],l=1/strength
   const a=noise3(x*1.54*l,y*1.54*l,z*1.54*l),b=noise3(x*4*l,y*4*l,z*4*l),c=noise3(x*10*l,y*10*l,z*10*l)
   const k=.034*smooth(.33,.74,b+.27*a+.37*c),d=.021*smooth(.036,0,abs(a+.18*b))+.009*c
   p[i]+=strength*(.036*a+.018*b+d*.49-k)
   p[i+1]+=strength*(.025*b+.026*noise3(z*1.7*l,x*1.7*l,y*1.7*l)+k*.86-d)
   p[i+2]+=strength*(.032*noise3(y*1.1*l,z*1.1*l,x*1.1*l)+.015*b-d-k)
 }
}
function barge(){
 const H=t=>.02+.19*t*t+(.93+.19*t)*t**6
 const W=t=>1.018-.176*t*t-.762*t**4
 const q=spline([[0,0],[.334,.051],[.64,.228],[.87,.516],[1,.919],[1.027,1.042],[.996,1.103],[.879,1.11],[.837,1.045],[.76,.699],[.564,.447],[.28,.403],[0,.404]],5)
 const section=[...q,...q.slice(1,-1).reverse().map(([x,z])=>[-x,z])]
 g.skin(0,section.length,176,(_,j,i,v)=>{
   const t=v*2-1,[x,z]=section[i]
   return [-x*W(t),3.38*t,H(t)+z]
 })
 // Three raised strakes, shield bosses and transverse frames.
 for(const s of sides){
   for(const [x,z,r] of [[.895,.581,.037],[.961,.799,.034],[1.017,1.044,.056],[.864,1.082,.036]]){
     ornament(()=>tube(range(146,a=>[s*W(2*a-1)*x,(2*a-1)*3.382,H(2*a-1)+z]),r,12))
   }
   for(let j=-5;j<=5;j++){
     const t=j*.155, w=W(t)
     ornament(()=>tube(range(30,(_,i)=>{const [x,z]=q[i];return [s*(x*w+.012),t*3.38+.052*z,H(t)+z]}),.042,10))
     if(j<5){
       const f=t+.081
       seal([s*.93*W(f),3.38*f,H(f)+.69],[s,-s*0+(.11*f+1.06*f**3),-.29],.108,j+5)
     }
   }
   for(const j of [-1,1]){
     const p=[s*.607,j*1.644,1.22]
     g.push(Geo.trs(p,[0,0,-s*j*.17],.74))
     lathe([[.164,-.75],[.153,-.44],[.108,-.415],[.092,-.07],[.144,-.018],[.13,.042]],48)
     pearl([0,0,.066],.117)
     g.pop()
   }
 }
 for(const j of [-2,-1,0,1,2])stone([0,j*.894,.49],[1.32-.106*abs(j),.878,.173],.044,.071)
 // Long, tapered bier with a carved death mask and folded shroud.
 stone([0,0,.754],[1.064,2.994,.419],.128,.045,(x,y,z)=>[x*(.855-.112*y),y,z])
 ornament(()=>stone([0,0,.991],[1.128,3.045,.141],.06,.04,(x,y,z)=>[x*(.855-.112*y),y,z]))
 stone([0,.26,1.08],[.912,2.236,.284],.129,.033,(x,y,z)=>[x*(.823-.135*y),y,z+.046*cos(x*34+y*4)*smooth(.01,.13,z)])
 g.push(Geo.trs([0,-.993,1.151],[PI*.5,0,0],.427))
 sdf(face,[-.7,-.78,-1.13],[.7,.96,1.1],.027,()=>1)
 g.pop()
 for(const s of sides)ornament(()=>tube([[s*.34,-.72,1.114],[s*.342,-.34,1.22],[s*.123,-.161,1.273],[-s*.083,-.402,1.25]],t=>.089-.023*t,12,8))
 for(const y of [.01,.71,1.21])seal([0,y,1.22],Z,.118)
 // Rising stem and volute at the stern.
 for(const s of sides){
   tube([[0,s*2.77,.655],[0,s*3.29,1.002],[0,s*3.477,1.69],[0,s*3.47,2.356],[0,s*3.377,2.458]],t=>.117+.084*sin(t*PI),24,12)
 }
 fan([0,3.419,1.909],1.208,[-.085,0,0],.5)
 seal([0,3.643,2.119],Y,.245)
 for(const s of sides){
   const path=range(87,t=>{const a=t*PI*2.45,r=.48-.399*t;return [s*.068,-3.05-r*cos(a),2.267+r*sin(a)]})
   ornament(()=>tube(path,t=>.132-.071*t,14))
 }
}
function stele(){
 // Three blank inset writing beds and an arched lintel.
 for(const [w,d,h,z] of [[2.51,1.42,.346,.173],[2.29,1.22,.181,.396],[2.01,.926,.23,.568]])stone([0,0,z],[w,d,h],.047,.048)
 const F=(x,y,z)=>{
   const a=abs(x),b=abs(y),k=hypot(x,max(0,z-3.599))
   let d=max(k-.902,b-.331,.524-z)
   const r=hypot(x,z-3.591)
   d=smax(d,-box(x,y-.366,z-2.017,.685,.104,1.063,.062),.028)
   d=smax(d,-box(x,y+.353,z-2.17,.681,.105,1.227,.085),.021)
   d=smax(d,-box(x,y-.366,z-1.214,.782,.087,.129,.021),.026)
   d=min(d,max(abs(k-.816)-.048,b-.365,.552-z))
   d=max(d,x*.83+.36*z-2.058+.167*noise3(4*x,5*y,z))
   return d
 }
 sdf(F,[-1.02,-.42,.41],[1.02,.42,4.66],.025,(x,y,z)=>abs(y)>.234&&abs(x)<.694&&z>.95&&z<(y>0?3.055:3.38)?1:0)
 for(const s of sides){
   ornament(()=>tube([[s*.706,.329,.65],[s*.706,.329,3.03]],.036))
   stone([0,s*.318,.827],[1.701,.138,.124],.028,.045)
 }
 seal([0,.338,3.646],Y,.463)
 for(const z of [1.307,2.222])ornament(()=>stone([0,.267,z],[1.373,.067,.048],.013,.04))
 band([0,.353,3.646],Y,.525,.028)
 fan([0,-.292,3.296],.866,[0,0,PI],.72)
}
function brazier(){
 lathe([[.697,0],[.732,.052],[.726,.123],[.624,.142],[.604,.218],[.501,.235],[.46,.31],[.285,.488],[.22,.598],[.182,1.028],[.208,1.145],[.345,1.267],[.362,1.351],[.313,1.392]],144,.018,(a,r,z)=>{
   const d=r+.027*cos(16*a)*smooth(.222,.41,z)*smooth(1.29,1.17,z)
   return [d*cos(a),d*sin(a),z]
 })
 for(const [r,z,b] of [[.594,.21,.032],[.265,.572,.037],[.257,1.197,.046],[.36,1.309,.033]])band([0,0,z],Z,r,b)
 // Basin of radiating shell valves.
 lathe([[.184,1.324],[.424,1.37],[.716,1.489],[.92,1.699],[1.007,1.93],[.971,1.992],[.877,1.991],[.809,1.753],[.658,1.598],[.324,1.493],[.016,1.462]],224,.02,(a,r,z)=>{
   const t=smooth(1.332,1.947,z),d=r+.073*t*cos(15*a)
   return [d*cos(a),d*sin(a),z+.088*t**3*cos(15*a)]
 })
 for(let j=0;j<3;j++){
   const a=j*TAU/3
   g.push(Geo.trs(O,[0,0,a]))
   fan([0,.452,1.345],.612,[-.789,0,0],j===2?.89:0,9)
   g.pop()
 }
}
function amphora(broken){
 const profile=[[.253,0],[.281,.041],[.268,.091],[.157,.127],[.153,.199],[.248,.285],[.386,.531],[.476,.879],[.476,1.046],[.396,1.236],[.234,1.354],[.176,1.413],[.149,1.598],[.161,1.755],[.226,1.798],[.231,1.872],[.176,1.894],[.141,1.87],[.109,1.771],[.093,1.576],[.108,1.397],[.176,1.295],[.319,1.179],[.403,1.036],[.386,.79],[.254,.463],[.115,.305],[.021,.288]]
 const amp=spline(profile,6)
 function surface(a,r,z){
   const l=smooth(.231,.82,z)*smooth(1.288,1.042,z)
   const d=r+.017*cos(18*a+.74*z)*l
   return [d*cos(a),d*sin(a),z]
 }
 if(!broken)lathe(amp,172,.017,surface)
 else{
   const section=spline(profile.slice(0,9),7)
   function radius(z){
     let i=1
     while(i<section.length-1&&section[i][1]<z)i++
     const a=section[i-1],b=section[i]
     return lerp(a[0],b[0],clamp((z-a[1])/(b[1]-a[1])))
   }
   const n=208
   g.skin(0,n,146,(a,j)=>{
     // Each face of the fracture is a plane through the outer and inner skins.
     const t=clamp((j-71)/4),x=(.462-.095*t)*cos(a),y=(.462-.095*t)*sin(a)
     const plane=.92+.195*x-.43*y
     const step=max(.538+.28*x,.814-1.724*abs(x+.046)-.463*y)
     const notch=max(.593+.102*x,.482+1.293*abs(x-.214)+.294*(.42-y))
     const cut=min(plane,notch,1.143-.64*x-.09*y,max(step,.803+.64*x-.64*y))-.026*abs(2*t-1)**4
     const z=j<72?cut*j/71:lerp(cut,.292,clamp((j-75)/70))
     const r=radius(z)-t*(.095+.009*cos(3*a))
     return surface(a,r,z)
   })
   g.push(Geo.trs([.507,-.095,.229],[1.49,.184,.289]))
   lathe([[.217,-.25],[.154,-.159],[.149,.057],[.227,.103],[.232,.165],[.175,.19],[.141,.17],[.099,.048],[.095,-.17],[.152,-.273]],124,.016,(a,r,z)=>[r*cos(a),r*sin(a),z+max(-.043,.058*sin(a)-.067*cos(a),.11*cos(a)-.043)*smooth(-.12,-.27,z)],true)
   band([0,0,.088],Z,.201,.019)
   g.pop()
 }
 if(!broken){
   for(const s of sides){
     const pts=[[s*.147,0,1.673],[s*.348,0,1.694],[s*.459,0,1.608],[s*.412,0,1.391],[s*.36,0,1.236]]
     ornament(()=>tube(pts,t=>.056+.013*cos(t*4*PI),16,13))
     seal([s*.442,.046,1.617],Y,.088)
   }
   for(const [z,r] of [[1.071,.468],[1.194,.424],[1.41,.174],[1.714,.158],[1.835,.229]])band([0,0,z],Z,r,.018)
   ornament(()=>arc(18,a=>pearl([.451*cos(a),.451*sin(a),1.132],.036,12,8)))
 }
 band([0,0,.081],Z,.251,.023)
}
function hand(){
 const F=(x,y,z)=>{
   let d=ell(x,y+.091,z-.565,1.073,1.135,.416)
   d=smin(d,cap(x,y,z,0,-.58,.553,0,-2.45,.619,.569,.782),.237)
   d=smin(d,ell(x-.537,y+.113,z-.81,.449,.688,.397),.146)
   const t=clamp((-y-.85)/1.14),r=hypot(x,(z-.655)*1.106)
   d=min(d,max(abs(y+1.666)-.336,r-.841-.058*cos(18*atan2(x,z-.655))))
   d=min(d,max(abs(y+2.391)-.432,r-1.033-.053*cos(14*atan2(x,z-.655)+.38*y)))
   const wrist=max(-2.584+.164*x+.117*z,-2.77-.559*x+.141*z,-2.522+.904*(z-1.09)-.566*x,-2.357+.53*x-.916*z)
   d=max(d,wrist-y, -2.387-y+.738*x-.452*z, -2.281-y-.743*x-1.155*z)
   if(y<-.987)return d
   for(let i=0;i<4;i++){
     const u=(i-1.5)*.474,l=[.744,.963,1,.902][i],b=i===0?.195:.214
     if(abs(x-u)>.54)continue
     const a=[u,.464,.62],c=[u*1.142,.493+.786*l,.751],e=[u*1.099,.497+1.158*l,.719+.64*l],f=[u*.913,.461+.92*l,.757+1.102*l]
     let finger=smin(cap(x,y,z,...a,...c,b*1.136,b),cap(x,y,z,...c,...e,b,b*.877),.081)
     finger=smin(finger,cap(x,y,z,...e,...f,b*.852,b*.731),.076)
     if(i===0)finger=max(finger,z-1.214+.079*noise3(x*7,y*5,z*5))
     d=smin(d,finger,.096)
   }
   let thumb=smin(cap(x,y,z,.696,-.478,.887,1.235,-.223,1.283,.314,.254),cap(x,y,z,1.235,-.223,1.283,1.347,.136,1.644,.251,.213),.136)
   thumb=smin(thumb,cap(x,y,z,1.347,.136,1.644,1.024,.446,1.836,.217,.17),.074)
   d=smin(d,thumb,.109)
   return smax(d,1.066-hypot(x-.017,y-.58,z-1.891),.054)
 }
 sdf(F,[-1.42,-3.1,-.74],[1.81,2.061,2.226],.023,(x,y,z)=>+(y< -1.365&&y> -1.958))
 for(const y of [-1.378,-1.955])band([0,y,.636],Y,.818,.068)
 seal([0,-1.653,1.394],Z,.296)
}
// Keyed voussoirs with raised setting bands on both edges and hand-cut roundels.
function arch(){
 const R0=3.36
 for(let i=-5;i<=5;i++){
   const a=i*.208,inner=i===0?2.687:2.776,outer=i===0?4.147:3.994,depth=R.range(.848,.979)
   function curve(u,v,w){
     const t=a+(u-.5)*.2055,r=lerp(inner,outer,v),br=(i===-5?1-u:i===5?u:0)**3
     const d=t+(i<0?1:-1)*br*(.091*v+.036*noise3(6*v,3*w,4))
     const z=w*depth+.06*i/5*v+.109*br*noise3(7*u,5*v,3*w)
     const cleft=smooth(.6,1,v)*(.025+.056*noise3(3*u,3*w,i)+.106*br),dr=r-cleft
     return [dr*sin(d),dr*cos(d)-2.791,z-.18*br*w*v]
   }
   volume(16,30,21,curve)
   for(const [v,r] of [[.09,.093],[.203,.044],[.779,.033],[.906,.106]]){
     ornament(()=>tube(range(19,u=>curve(u,v,1)),r,12))
   }
   if(i===-5||i===5)continue
   if(!i){
     const p=curve(.5,.49,1)
     fan([p[0],p[1]+.464,p[2]],.623,[PI/2,0,0],.1,9)
   }else{
     seal(curve(.5,.493,1),Z,.249,i)
   }
 }
}
function dome(){
 for(let i=0;i<19;i++){
   if(i===3||i===4)continue
   const open=i===2||i===5
   function wedge(u,v,w){
     const crack=(open?.26:.099)*noise3(5*v,3*w,i+2)*smooth(.78,1,u)
     const shortened=(i===2||i===5)?.38*(i===2?v:1-v)**1.8:.0
     const r=lerp(2.88,3.271,w),phi=.261+1.266*u-crack-shortened*u**4
     let a=TAU*(i+.006+v*.988)/19
     if(open)a+=(i===2?-1:1)*(.154*u+.061*noise3(9*u,3*w,2)+.019*noise3(23*u,5*w,3))*(i===2?v:1-v)**2
     const x=r*sin(phi)*(1+.025*sin(v*PI)*w),z=2.337*cos(phi)*(r/3.27)+.118*w
     const drop=i===6?.221*smooth(.46,.99,u):0
     return [x*cos(a),x*sin(a),z-drop]
   }
   volume(67,18,7,wedge)
   ornament(()=>tube(range(69,t=>wedge(t,.487,1)),t=>.046+.067*t,12))
   for(const u of [.068,.774,.929])ornament(()=>tube(range(18,t=>wedge(u,t,1)),u>.8?.071:.045,10))
   if(!open)seal(wedge(.844,.49,1),[cos((i+.5)*TAU/19),sin((i+.5)*TAU/19),.19],.171,i)
 }
 lathe([[.688,1.936],[.946,2.125],[1.013,2.4],[.964,2.448],[.821,2.469],[.802,2.59],[.687,2.615],[.633,2.542],[.631,2.126]],144,.041,null,true)
 band([0,0,2.464],Z,.928,.049)
}
function shrine(){
 for(const [z,w,h] of [[.156,3.361,.312],[.371,3.136,.168],[.596,2.834,.325]]){
   stone([0,0,z],[w,w*.79,h],.058,.052)
 }
 // Backing niche, seat and a concentric stepped canopy.
 stone([0,-.73,1.851],[2.531,.422,2.531],.116,.055)
 stone([0,-.21,1.139],[1.621,1.084,.968],.077,.061)
 for(const s of sides){
   g.push(Geo.trs([s*1.15,.624,.707]))
   lathe([[.332,0],[.348,.148],[.303,.217],[.238,.228],[.211,.381],[.159,2.103],[.195,2.21],[.35,2.363],[.353,2.48]],76,.029,(a,r,z)=>{
     const cut=s>0?0:smooth(.492,.711,z)*smooth(1.38,1.243,z)
     const d=r+.023*sin(12*a)*smooth(.32,.466,z)*smooth(2.222,2.094,z)
     return [d*cos(a),d*sin(a)-.091*cut,z]
   })
   for(const z of [.237,2.19,2.358])band([0,0,z],Z,z>.3?(z>2.22?.34:.194):.254,.031)
   g.pop()
 }
 for(let i=0;i<13;i++){
   volume(11,17,23,(u,v,w)=>{
     const a=PI*(i+.01+w*.979)/13,r=.918+.525*u+.186*(i===6?1:0)*u
     const chip=i===3?.22*smooth(.64,1,u)*smooth(.5,1,v):0
     return [(r-chip)*cos(a),lerp(-.975,.943,v)+.076*sin(a*13)*v**6,3.125+(r-chip)*sin(a)]
   })
 }
 for(const r of [.979,1.343])ornament(()=>tube(range(113,t=>[r*cos(t*PI),.962,3.125+r*sin(t*PI)]),.067,14))
 seal([0,1.011,4.314],Y,.251)
 // Kneeling lamp keeper. Face is cut using the same model as the avenue figures.
 g.push(Geo.trs([0,0,.672]))
 const F=(x,y,z)=>{
   const a=abs(x),t=atan2(x,y+.11)
   let d=ell(x,y+.084,z-1.428,.548,.435,.763)-.036*cos(t*16)*smooth(2.034,1.252,z)
   d=smin(d,cap(a,y,z,.327,-.153,.843,.413,.531,.856,.304,.263),.159)
   d=smin(d,cap(a,y,z,.419,.531,.845,.36,.661,.213,.249,.167),.113)
   d=smin(d,ell(a-.349,y-.797,z-.167,.186,.343,.137),.052)
   d=smin(d,cap(a,y,z,.502,-.051,1.811,.737,.224,1.181,.213,.189),.141)
   d=smin(d,cap(a,y,z,.737,.224,1.181,.242,.697,1.258,.179,.136),.112)
   d=smin(d,ell(a-.191,y-.747,z-1.247,.173,.17,.104),.062)
   d=smin(d,cap(x,y,z,0,0,1.823,0,0,2.314,.21),.092)
   if(z>1.856)d=smin(d,.48*face(x/.48,(y-.045)/.48,(z-2.374)/.48),.069)
   return d
 }
 sdf(F,[-1.041,-.681,-.13],[1.041,1.297,2.964],.021)
 ornament(()=>pearl([0,.72,1.549],.307,40,26))
 fan([0,-.366,1.744],1.199,[0,0,0],.41)
 for(const r of [.452,.525])band([0,-.158,2.366],Y,r,.031)
 for(const s of sides)ornament(()=>tube([[s*.404,.083,1.926],[s*.284,.27,1.731],[0,.347,1.572]],.048,10,9))
 g.pop()
}
function stairs(){
 const rise=.293,run=.566
 for(let j=0;j<8;j++){
   const z=rise*(j+1),y=1.98-j*run
   stone([0,y,z*.5],[4.47,run+.003,z],.049,.072,(x,y,z,u,v,w)=>{
     const chip=smooth(.669,.98,u)*smooth(2.8,0,j)+smooth(.4,.04,u)*smooth(4.9,7,j)
     const loss=chip*(.62+.276*fbm(y*3,z*3,x*3,4))+.16*smooth(.36,.69,noise3(x*1.82,3.5*y,z*3))*v*w
     return [x-Math.sign(x)*loss,y-.074*w*(1-v)+.011*x,z-.038*loss]
   })
   ornament(()=>stone([-.195,y+.25,z-.129],[3.42,.064,.069],.023,.064))
   if(j===5||j===6)continue
   g.push(Geo.trs([-1.854,y,z-.069]))
   lathe([[.229,0],[.229,.127],[.185,.157],[.176,.277],[.138,.438],[.089,.547],[.104,.709],[.17,.804],[.201,1.076]],56,.044,(a,r,z)=>{
     const d=r+.018*cos(9*a)
     return [d*cos(a),d*sin(a),z-(j===7?.5+.121*noise3(9*r*cos(a),8*r*sin(a),4):0)*smooth(.255,.904,z)]
   })
   band([0,0,.184],Z,.186,.026,48,8)
   if(j!==7)band([0,0,.811],Z,.17,.029,48,8)
   g.pop()
 }
 g.push(Geo.trs([-1.857,.915,1.84],[-.478,0,0]))
 stone(O,[.51,3.24,.33],.064,.042,(x,y,z,u,v,w)=>[x,y+.215*(1-v)**6*noise3(x*7,y,z*4),z])
 ornament(()=>stone([0,0,.128],[.581,3.262,.117],.049,.046))
 g.pop()
 for(const s of sides){
   stone([s*1.847,2.057,.77],[.642,.684,1.434],.058,.046)
   seal([s*1.847,2.39,.946],Y,.274)
   if(s<0){
     stone([s*1.847,2.057,1.492],[.764,.769,.193],.043,.051)
     ornament(()=>pearl([s*1.847,2.057,1.728],.226))
   }
 }
}
function drums(){
 for(let i=0;i<3;i++){
   g.push(Geo.trs([(i-1)*1.651,i===2?.378:0,i===2?.966:1.06],[0,PI*.5,i===2?.29:-.016]))
   const r=1.053-.058*i
   lathe([[.142,-.785],[r*.892,-.79],[r,-.742],[r,-.611],[r*.95,-.571],[r*.95,.569],[r,.61],[r,.751],[r*.94,.791],[.141,.793],[.141,.647],[.193,.598],[.193,-.596]],159,.033,(a,b,z)=>{
     const u=smooth(.646,.52,abs(z))*smooth(.38,.82,b),d=b-.075*abs(sin(11*a))**.71*u
     const chip=i===2?.57*smooth(.24,.84,z)*smooth(-.12,-.96,cos(a))*(1+.55*noise3(3*b,a,5*z)):0
     return [d*cos(a),d*sin(a),z-chip]
   },true)
   band([0,0,-.623],Z,r,.046)
   if(i<2)band([0,0,.614],Z,r,.044)
   if(!i)for(const z of [-.8,.8])for(const k of [.53,.824])band([0,0,z],Z,k,.027)
   g.pop()
 }
}
function chain(){
 // Perpendicular elliptical links thread the central opening of their neighbour.
 for(let i=0;i<2;i++){
   g.push(Geo.trs([i?1.112:-1.112,0,.701],[i?.777:-.793,0,.044]))
   g.surf(46,208,(u,v)=>{
     const a=v*TAU,t=u*TAU,d=.239+.023*cos(6*t+2*a)+.006*cos(11*a)
     const n=V.norm([.698*cos(a),1.538*sin(a),0])
     return [1.538*cos(a)+n[0]*d*cos(t),.698*sin(a)+n[1]*d*cos(t),-d*sin(t)]
   },{wrapU:true,wrapV:true})
   for(const s of sides){
     g.push(Geo.trs([0,s*.698,0],[0,PI/2,0]))
     lathe([[.206,-.252],[.266,-.211],[.293,-.179],[.273,-.108],[.274,.154],[.296,.188],[.251,.239],[.21,.254]],64,.024)
     for(const z of [-.146,.135])band([0,0,z],Z,.29,.029,56,10)
     g.pop()
     seal([0,s*.698,.254],Z,.144)
   }
   g.pop()
 }
}

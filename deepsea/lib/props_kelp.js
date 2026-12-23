import {TAU,Geo,V,material,clamp,smooth,lerp,rng,noise3} from './core.js'
import {Parts,range,finish,studio,bounds} from './props_tools.js'
import {orient} from './props_topology.js'
await ba.session.reset({width:1600,height:900,fps:30})
const {PI,sin,cos,sqrt,abs,max,min,pow}=Math
let R,g
function paint(first,t,id,alpha=0,tip=t,across=null){
 for(let i=first;i<g.n;i++){
   const p=i*4,u=g.dat[p],v=g.dat[p+1]
   g.dat[p]=across?across(u,i-first):.5
   g.dat[p+1]=clamp(lerp(t,tip,v));g.dat[p+2]=id;g.dat[p+3]=alpha
 }
}
function stalk(pts,r,sides,t,tip,id){
 const first=g.n;g.tube(pts,r,sides)
 paint(first,t,id,0,tip,(a)=>.5+.15*cos(a*TAU))
}
function blade(root,dir,l,w,t,weed,n=21){
 const id=R(),a=R()*TAU,k=R.range(-1.9,1.9),f=R.range(1.35,2.66),r=w*R.range(.31,.478)
 const drift=weed?[.022,.14,-.67]:[R.range(-.11,.11),R.range(.354,.952),R.range(-.49,.31)+.358*t]
 const end=clamp(t+(weed?.116:.067)),A=V.norm(dir),axial=V.norm(V.cross([0,0,1],A))
 const b=V.add(root,V.mul(A,r*2.25))
 let first=g.n
 g.push(Geo.along(b,A))
 g.skin(0,8,7,(theta,j)=>{
   const v=j/6,u=.12+(PI-.24)*v,d=r*sin(u)*(.76+.39*v)
   return [d*cos(theta),d*sin(theta),-r*1.99*cos(u)]
 })
 g.pop()
 paint(first,t,id,1,t,(_,i)=>.5+.5*cos(i*TAU/8))
 stalk([root,V.add(root,V.mul(A,1.69*r))],r*.276,5,t,t,id)
 const start=V.add(root,V.mul(A,r*3.74))
 const pts=range(n,v=>{
   const ease=pow(v,1.444),dev=l*v*.052*sin(a+v*TAU*f),z=weed?-1:1
   const q=V.add(start,V.mul(V.add(V.mul(A,v-.52*ease),V.mul(drift,ease)),l))
   return [q[0]+dev*axial[0],q[1]+dev*axial[1],q[2]+.054*l*v*sin(a+v*8.6)*z]
 })
 // Parallel-transport a closed, cambered blade profile. Six stations across
 // each side carry an arched central rib and waves of opposite phase at the margins.
 const sides=12
 let normal=V.norm(V.cross(A,axial))
 first=g.n
 for(let j=0;j<n;j++){
   const v=j/(n-1),T=V.norm(V.sub(pts[min(j+1,n-1)],pts[max(j-1,0)]))
   normal=V.norm(V.sub(normal,V.mul(T,V.dot(T,normal))))
   const side=V.cross(T,normal),twist=a+k*v+.482*sin(v*f*PI+a)
   const U=V.add(V.mul(normal,cos(twist)),V.mul(side,sin(twist))),B=V.cross(T,U)
   const width=w*(.069+.943*pow(max(0,sin(PI*pow(v,.738))),.714))*(1+.063*sin(v*27+a))
   for(let i=0;i<sides;i++){
     const theta=i*TAU/sides,x=cos(theta),wave=sin(27.14*v+1.21*x+a),fold=.24*x*x*wave+.133*x*x+.102*(1-abs(x))
     const thick=sin(theta)*(.047+.057*max(0,1-abs(x)*3))
     const P=V.add(pts[j],V.add(V.mul(U,width*(x+.081*x*wave)),V.mul(B,width*(fold+thick))))
     const idx=g.vert(...P)
     g.dat[idx*4]=.5+.5*x;g.dat[idx*4+1]=lerp(t,end,v);g.dat[idx*4+2]=id
   }
 }
 for(let j=0;j<n-1;j++)for(let i=0;i<sides;i++){
   const a=first+j*sides+i,b=first+j*sides+(i+1)%sides
   g.face(a,b,b+sides,a+sides)
 }
 g.seal(first,sides,n)
}
function holdfast(){
 stalk([[0,0,.041],[0,0,.229],[0,0,.51],[0,0,.81]],t=>.153-.084*t,10,0,.02,.37)
 for(let i=0;i<19;i++){
   const a=TAU*i/19,l=R.range(.437,1.087),k=R.range(-.69,.69),r=R.range(.034,.083)
   const pts=range(18,v=>{
     const b=a+k*v+.162*sin(11*v+a),w=l*v
     return [w*cos(b),w*sin(b),.05+.033*sin(a+v*17)+.779*(1-v)**3]
   })
   stalk(pts,v=>r*(1-.903*v),7,0,.011,R())
   for(let j=0;j<2;j++){
     const p=pts[6+j*5],b=a+(j?1:-1)*R.range(.41,1.616)
     stalk(range(8,t=>[p[0]+t*.307*cos(b+t),p[1]+t*.324*sin(b+t),p[2]*(1-t)+.035*t+.034*sin(PI*2*t)]),t=>r*.476*(1-.91*t),5,0,.01,R())
   }
 }
}
function plant(i,H){
 holdfast()
 const cnt=[1,2,2,3,1,3][i],a=R.range(-1.8,1.8),flow=[.252,.154,.326,.266,.215,.367][i]
 const N=[67,92,113,125,82,127][i]
 for(let j=0;j<cnt;j++){
   const phase=TAU*j/cnt+R.range(-.226,.226),h=j===0?H:H*R.range(.631,.945),w=R.range(.062,.093)
   const k=R.range(1.16,1.85),dx=j===0?.02:R.range(-.13,.13),offset=R.range(.65,1.45)
   function path(t){
     const z=t*h,b=phase+k*t*TAU
     const x=h*(.042*(sin(a+t*TAU*1.13)-sin(a))+dx*t*t)+offset*sin(b)*smooth(0,.21,t)*(.471+.388*t)
     const y=h*(flow*t*t+.043*sin(t*TAU*(1.18+.045*i)+.244*i)-.043*sin(.244*i)+.036*sin(t*PI))+.51*cos(b)*smooth(0,.17,t)+.159*sin(t*18)
     const base=smooth(0,.117,t)
     return [x*base,y*base,z+.041]
   }
   const n=Math.floor(N/cnt),start=.093+R()*.178
   stalk(range(123,path),v=>w*(1.383-1.204*v+.061*sin(39*v))*(1+.716*max(0,1-11*v)),9,0,1,R())
   for(let m=0;m<n;m++){
     const v=(m+R.range(0,.692))/n,t=start+(1-start)*(1-pow(1-v,1.476))
     const theta=m*2.91+.508*sin(m)+phase+.547*sin(7*t),side=1.14+.36*cos(3*t)
     const dir=[cos(theta),side*sin(theta)+.16*t,R.range(.19,1.21)+t*.16]
     const l=R.range(1.537,3.912)*(.663+.458*smooth(.23,.82,t))*(1-.297*smooth(.966,1,t))
     blade(path(t),dir,l,l*R.range(.041,.067),t,false,28)
   }
 }
}
function curtain(i,H){
 const n=8+i*2,anchors=[]
 for(let j=0;j<n;j++){
   const a=R()*TAU,dx=(j/(n-1)-.5)*H*.309,dy=R.range(-.283,.29),h=j===1?H:R.range(.361,.924)*H
   const k=R.range(-.178,.121),lift=H*.029*(.623+.5*cos(1.93*j)+.136*sin(a))
   function path(t){
     const b=TAU*1.167*t+a
     return [dx+h*(.028*sin(b)+k*t)+.043*sin(27*t),dy+h*t*(.108+.042*sin(9*t+a)),-h*t-lift]
   }
   anchors.push(path(0))
   stalk(range(46,path),v=>.021*(1.33-1.11*v),7,0,1,R())
   const count=R.int(6,10)
   for(let m=0;m<count;m++){
     const t=(m+R.range(.31,.945))/count,theta=a+m*2.738
     const dir=[.716*cos(theta),.62*sin(theta)+.183,-.782]
     const l=R.range(.462,1.447)*(.76+.057*H)
     blade(path(t),dir,l,l*R.range(.027,.058),t,true,18)
   }
 }
 for(let j=0;j<n;j++){
   const p=anchors[j],q=anchors[(j+1)%n]
   for(let k=0;k<3;k++){
     const a=2.39*k+1.29*j
     stalk(range(9,t=>[p[0]+t*.135*cos(a+1.57*t),p[1]+t*.135*sin(a+t*1.97),p[2]+.113*t+.042*sin(4*t)]),t=>.022-.016*t,6,0,.01,.21)
   }
   if(j<n-1)stalk(range(10,t=>[lerp(p[0],q[0],t)+.035*sin(t*TAU),lerp(p[1],q[1],t),lerp(p[2],q[2],t)-.094*sin(PI*t)]),.016,6,0,.008,.32)
 }
}
const stats=[]
for(let i=0;i<10;i++){
 g=new Parts();R=rng(35065+231*i)
 const weed=i>=6,H=[14.6,17.9,21.8,24.6,27.4,29.8,3.2,4.7,6.2,7.9][i]
 if(weed)curtain(i-6,H);else plant(i,H)
 const [lo,hi]=bounds(g)
 for(let j=2;j<g.p.length;j+=3)g.p[j]=(g.p[j]-(weed?hi[2]:lo[2]))*H/(hi[2]-lo[2])
 orient(g)
 if(g.n>=60000)throw Error('Budget exceeded '+i+' '+g.n)
 stats.push(await finish(g,(weed?'weed_':'kelp_')+'0'+(weed?i-6:i),[],null,false,false))
}
if(params.save)await ba.session.save({path:params.root+'/assets/kelp.blend'})
const clay=material('Leaf study',N=>{
 const d=N.dat(),rib=N.abs(N.minus(d.a,.5))
 let color=N.mixc(N.plus(N.times(.55,d.c),N.times(.45,d.b)),[.087,.118,.082],[.533,.591,.334])
 color=N.mixc(N.map(rib,.382,.491),color,[.716,.633,.348])
 color=N.mixc(d.d,color,[.917,.637,.26])
 N.out(N.bsdf({'Base Color':color,Roughness:.62,'Emission Color':color,'Emission Strength':.087}))
})
const show=params.ids??[0,1,2,3,4,5],space=params.space??9.32
for(let i=0;i<stats.length;i++){
 const {name,size,min:lo}=stats[i],ob=D.objects.get(name)
 ob.data.materials.append(clay)
 const k=show.indexOf(i)
 ob.hide_render=k<0
 if(k<0)continue
 const angle=params.angle??1.03
 const [x,y]=size.map((s,j)=>.5*s+lo[j])
 ob.rotation_euler=[0,0,angle]
 ob.location=[(.5*(show.length-1)-k)*space-x*cos(angle)+y*sin(angle),-x*sin(angle)-y*cos(angle),0]
}
studio([0,58,params.z??15],[0,0,params.z??15],52,params.ortho??61)
C.scene.render.engine="BLENDER_EEVEE";C.scene.eevee.taa_render_samples=48
const f=await ba.render.frame({path:params.still})
return {stats,ms:f.render_ms}

import bpy from 'bpy';
import {Geo,V,TAU,lerp,clamp,material,toObject} from './core.js'
import {setup,camera,light} from './sea.js'
const {sin,cos,PI,min,max,abs}=Math
export const range=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
export const arc=(n,f)=>range(n,(_,i)=>f(TAU*i/n,i))
export function spline(p,n=6){
 const q=[]
 for(let i=1;i<p.length;i++){
   const [a,b,c,d]=[p[max(0,i-2)],p[i-1],p[i],p[min(p.length-1,i+1)]]
   for(let j=0;j<n;j++){
     const t=j/n
     q.push(b.map((v,k)=>lerp(v,c[k],t*t*(3-2*t))+.5*t*(1-t)*((1-t)*(c[k]-a[k])-t*(d[k]-v))))
   }
 }
 q.push(p[p.length-1]);return q
}
export class Parts extends Geo{
 constructor(){super();this.tag=0}
 vert(x,y,z,a=0,b=0,c=0,d=0){return super.vert(x,y,z,a,b,c,this.tag)}
 seal(base,n,rows){
   this.face(...range(n,(_,i)=>base+n-i-1));this.face(...range(n,(_,i)=>base+(rows-1)*n+i))
 }
 skin(m,n,rows,f,loop=false){
   this.mat=m
   const b=this.surf(n,loop?rows:rows-1,(u,v,i,j)=>f(TAU*u,j,i,v),{wrapU:true,wrapV:loop})
   if(!loop)this.seal(b,n,rows)
 }
 rev(m,p,dir,prof,n=48,loop=false){
   this.push(Geo.along(p,dir))
   this.skin(m,n,prof.length,(a,j)=>[prof[j][0]*cos(a),prof[j][0]*sin(a),prof[j][1]],loop)
   this.pop()
 }
 cyl(m,p,d,r,l,n=32,e=r*.08){
   const h=l*.5,b=min(h*.6,r*.45,e)
   this.rev(m,p,d,[[r-b,-h],[r-.25*b,-h+.2*b],[r,-h+b],[r,h-b],[r-.25*b,h-.2*b],[r-b,h]],n)
 }
 ring(m,p,d,r,b,n=48,k=10){
   this.rev(m,p,d,arc(k,a=>[r+b*cos(a),b*sin(a)]),n,true)
 }
 ball(m,p,s,n=24,k=14){
   if(typeof s==='number')s=[s,s,s]
   this.skin(m,n,k,(a,j)=>{
     const t=PI*(.5+j)/k
     return [p[0]+s[0]*sin(t)*cos(a),p[1]+s[1]*sin(t)*sin(a),p[2]-s[2]*cos(t)]
   })
 }
 block(m,p,size,b=.01,r=[0,0,0],n=4){
   this.push(Geo.trs(p,r))
   const [x,y,z]=size.map(k=>k/2); b=min(b,x*.96,y*.96,z*.96)
   const prof=[[-z,.06],[-z+.26*b,.7],[-z+b,1],[z-b,1],[z-.26*b,.7],[z,.06]]
   this.skin(m,n*4,prof.length,(_,j,i)=>{
     const q=Math.floor(i/n),a=(q+(i%n)/(n-1))*PI*.5, [h,w]=prof[j]
     return [(q===0||q===3?1:-1)*(x-b)+cos(a)*b*w,(q<2?1:-1)*(y-b)+sin(a)*b*w,h]
   })
   this.pop()
 }
 rod(m,p,r,n=10,k=0){this.mat=m;this.tube(k?spline(p,k):p,r,n)}
}
export function bounds(g){
 const a=[1e6,1e6,1e6],b=[-1e6,-1e6,-1e6]
 for(let i=0;i<g.p.length;i++){const j=i%3;a[j]=min(a[j],g.p[i]);b[j]=max(b[j],g.p[i])}
 return [a,b]
}
// Rasterize triangle surfaces, then sweep a chamfer distance transform through the volume.
// Sample the resulting clearance along each normal at both stone shader radii.
function cavity(ob,g,a,b){
 const p=g.p, norm=new Float32Array(p.length), h=.032
 ob.data.vertices.foreach_get('normal',norm)
 const [nx,ny,nz]=b.map((v,j)=>Math.ceil((v-a[j])/h)+5), plane=nx*ny
 const v=new Float32Array(plane*nz).fill(32)
 const ix=(x,j)=>Math.round((x-a[j])/h)+2
 for(let i=0;i<p.length;i+=3)v[ix(p[i],0)+nx*ix(p[i+1],1)+plane*ix(p[i+2],2)]=0
 let off=0
 for(const n of g.fs){
   const A=3*g.fv[off]
   for(let j=2;j<n;j++){
     const B=3*g.fv[off+j-1],E=3*g.fv[off+j]
     let d=0
     for(let k=0;k<3;k++)d=max(d,abs(p[B+k]-p[A+k]),abs(p[E+k]-p[A+k]),abs(p[B+k]-p[E+k]))
     if(d<h)continue
     const L=Math.ceil(d/h)
     for(let l=0;l<=L;l++)for(let t=0;t<=L-l;t++){
       let id=0
       for(let k=0;k<3;k++)id+=ix((p[A+k]*(L-l-t)+p[B+k]*l+p[E+k]*t)/L,k)*(k===0?1:k===1?nx:plane)
       v[id]=0
     }
   }
   off+=n
 }
 for(const s of [1,-1]){
   let q=s>0?plane+nx+1:v.length-2-plane-nx
   const l=s*nx,u=s*plane
   for(let i=0;i<v.length-2*(plane+nx+1);i++,q+=s){
     v[q]=min(v[q],1+min(v[q-s],v[q-l],v[q-u]),1.414+min(v[q-l-s],v[q-l+s],v[q-u-s],v[q-u+s],v[q-u-l],v[q-u+l]),1.732+min(v[q-u-l-s],v[q-u-l+s],v[q-u+l-s],v[q-u+l+s]))
   }
 }
 for(let i=0;i<g.n;i++){
   for(let j=0;j<2;j++){
     let c=1
     const r=j?.75:.14
     for(let t=r;t>.062;t*=.53){
       const x=ix(p[3*i]+norm[3*i]*t,0),y=ix(p[3*i+1]+norm[3*i+1]*t,1),z=ix(p[3*i+2]+norm[3*i+2]*t,2)
       if(x>=0&&y>=0&&z>=0&&x<nx&&y<ny&&z<nz)c=min(c,(v[x+y*nx+z*plane]+.35)*h/t+.28*(1-t/r))
     }
     g.dat[4*i+j]=clamp(c)
   }
   g.dat[4*i+2]=clamp((p[3*i+2]-a[2])/(b[2]-a[2]))
 }
 ob.data.attributes.get('dat').data.foreach_set('color',new Float32Array(g.dat))
}
export async function finish(g,name,mats=[],sharp=null,ground=true,stone=true){
 const [a,b]=bounds(g)
 if(ground){
   for(let i=2;i<g.p.length;i+=3)g.p[i]-=a[2]
   b[2]-=a[2];a[2]=0
 }
 const ob=await toObject(g,name,{mats,sharp})
 if(stone)cavity(ob,g,a,b)
 ob.data.update()
 return {name,n:g.n,size:V.sub(b,a).map(x=>+x.toFixed(3)),min:a.map(x=>+x.toFixed(3))}
}
export function studio(from,to,lens,ortho=0){
 const C=bpy.context,D=bpy.data
 setup({width:1600,height:900,samples:16,gi:false})
 const sc=C.scene
 sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=12;sc.cycles.use_denoising=true;sc.cycles.max_bounces=4
 const w=D.worlds.new('Slate');sc.world=w;w.color=[.048,.065,.084]
 light('SUN','Key',[4,2,5],{to:[0,0,0],energy:5.2,size:.15,color:[1,.92,.81]})
 light('SUN','Fill',[-3,4,1],{to:[0,0,0],energy:1.15,size:.6,color:[.6,.8,1]})
 light('SUN','Edge',[-2,-4,3],{to:[0,0,0],energy:3,size:.3,color:[.6,.8,1]})
 const cam=camera({from,to,lens})
 if(ortho){cam.data.type='ORTHO';cam.data.ortho_scale=ortho}
 return cam
}

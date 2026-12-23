import {Geo,V,TAU,fbm,noise3,clamp} from 'core.js'
const {sin,cos,pow,exp}=Math
export function sheet(design,time){
 const phase=time*TAU/40
 // u and v are painted on the mantle. q is latitude in the moving cross section.
 return (u,v)=>{
  let q=v+phase,c=cos(q),s=sin(q),k=(1-c)*.5
  const x=cos(u)*4,y=sin(u)*4,z=sin(v)*2
  let n=fbm(x+cos(v),y,z,4), w=sin(3*u+sin(v)+1.2)+.58*cos(5*u-2*v)+.34*sin(8*u-v)
  if(design===0){
   let p=9*u+.5*sin(v)+.5*w
   let a=1+.21*sin(3*u+2)+.1*cos(5*u-q)+.08*n
   let r=66+29*a*c+8*sin(3*u+1.2)+6*cos(2*u)+k*8*cos(p)
   return [r*cos(u),r*sin(u),19*sin(2*u-.7)+s*a*(25+6*cos(p)+8*k)+2*n]
  }
  if(design===2){
   let l=3*u+1.3*sin(2*u)+.4*sin(4*u+v),a=1+.16*sin(2*u)
   let r=65+7*sin(3*u)+a*(34*c*cos(l)-12*s*sin(l)),h=12*sin(4*u)+34*c*sin(l)+12*s*cos(l)
   let f=3*cos(45*u+4*sin(v+3*u))+1.5*n
   return [(r+f*c)*cos(u),(r+f*c)*sin(u),h+f*s]
  }
  const a=u+.44*sin(v-.8)+.034*w+.035*n
  const p=7*a+1.08*sin(3*u+1.3*sin(v))+.55*sin(5*u-.4)
  const fine=2*p+.8*sin(13*u-2*v)+1.3*sin(v+2*u)+.43*w
  const micro=2*fine+1.6*sin(19*u+v)+.9*sin(6*u-3*v)+.56*w
  const gather=.12+.88*pow(k,.88)
  const lip=t=>1-1.58*pow(.503+.5*cos(t),.43)
  const f=lip(p)*(10-5*k+1.6*w)+lip(fine)*(.8+6*k+1.3*w)
      +lip(micro)*k*(4.6+1.2*w)+1.35*k*sin(2*micro+3*n)+.62*k*sin(3*micro+2*w)
  let out=97+10*cos(2*u-.12)+6*sin(3*u-.6)+6*w+3*n
  let r=out*(1-k)+(46+4*sin(3*u+.7)+1.5*w)*k
  let h=6*sin(2*u+1.6)+3*sin(3*u)+s*(6+21*k+2.6*w+4*sin(2*u+v))+2.5*w+2*n
  const d=f*gather+2.7*n
  r+=c*d;h+=s*d+lip(p)*4*(1-k)
  return [r*cos(u),r*sin(u),h]
 }
}
export function body(at,nu,nv){
 let g=new Geo()
 g.surf(nu,nv,(a,b)=>at(a*TAU,b*TAU),{wrapU:true,wrapV:true})
 return g
}

import {rng,toObject,material} from 'core.js'
export function living(at,t,nu,nv){
 let g=new Geo(),f=new Float32Array(nu*nv*3)
 g.surf(nu,nv,(a,b,i,j)=>{
   let u=a*TAU,v=b*TAU,q=v+t*TAU/40,p=at(u,v)
   let k=.5-.5*cos(q),r=62+24*cos(v),h=24*sin(v)
   let thick=clamp(.05+.82*k+.18*fbm(4*cos(u),4*sin(u),h*.09)+.08*sin(2*v+4*u)+.075*sin(3*u)-.035*cos(17*u+9*sin(v-.8)))
   let wind=v+u+ .15*sin(3*u+2*v)+.07*sin(8*u-v)
   let idx=3*(j*nu+i)
   f[idx]=24*sin(wind);f[idx+1]=24*cos(wind);f[idx+2]=.5+.5*cos(3*u+2*v-t*1.2)
   return [...p,r*cos(u),r*sin(u),h,thick]
 },{wrapU:true,wrapV:true})
 return {g,f}
}
export function surfaceFrame(at,u,v){
 let o=at(u,v),a=V.norm(V.sub(at(u+.0001,v),at(u-.0001,v))),b=V.norm(V.sub(at(u,v+.0001),at(u,v-.0001)))
 let n=V.norm(V.cross(a,b))
 return {o,a,b:V.cross(n,a),n}
}
export async function relics(at,metal,scar){
 const R=rng(121),g=new Geo(),s=new Geo()
 for(let i=0;i<40;i++){
  let u=(i+R())*TAU/40,v=R.range(-.4,3.45)
  const {o,n,a,b}=surfaceFrame(at,u,v)
  let L=i===4?52:10+R()**2*48,w=L*R.range(.028,.067),spin=R.range(-.8,.8)
  let x=V.add(V.mul(a,cos(spin)),V.mul(b,sin(spin))), y=V.cross(n,x)
  let ang=R.range(-1.09,1.09),z=V.add(V.mul(n,cos(ang)),V.mul(y,sin(ang)))
  let yy=V.cross(z,x)
  const m=[x[0],yy[0],z[0],o[0],x[1],yy[1],z[1],o[1],x[2],yy[2],z[2],o[2]]
  g.push(m)
  const c=R.range(-.21,.04)*L
  g.box(0,0,c,w,.025*w,L,{taper:.91})
  for(let j=0;j<6;j++) g.box(w*R.range(-.43,.43),0,c,R.range(.005,.025)*w,w*.034,L*R.range(.5,.98))
  g.pop()
  s.push(m)
  const size=.47+w*.17
  s.surf(80,36,(a,b)=>{
   let phi=TAU*a,co=cos(phi),sn=sin(phi),l=b*1.7
   let nod=fbm(3*co,3*sn,b*4)
   let r=size*(l+.24*nod)*(.75+.25*sin(4*phi+3*nod))
   let dx=co*r+Math.tanh(6*co)*w*.48,dy=sn*r
   let dz=size*(1.65*exp(-3*(l-.44)**2)+.14*sin(25*l+3*nod)+.77*nod-.67*l*l)+Math.tan(ang)*dy
   return [dx,dy,dz,dx,dy,dz,b]
  },{wrapU:true,flip:true});s.pop()
 }
 const blade=await toObject(g,'Foreign bodies',{mats:[metal],smooth:false})
 let mod=blade.modifiers.new('Abraded corners','BEVEL');mod.width=.016;mod.segments=2
 await toObject(s,'Callus tissue',{mats:[scar]})
}

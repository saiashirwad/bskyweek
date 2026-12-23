import {V,Geo,TAU,rng,fbm,toObject} from 'core.js'
import {surfaceFrame} from 'tissue.js'
const {cos,sin,abs,exp,pow}=Math
// The blade runs along a meridian or across it. Drive the centre line from a set
// of material coordinates, so buried portions and healed tissue roll together.
export async function grafts(at,metal,scar){
 const g=new Geo(),s=new Geo(),rng1=rng(898)
 const sites=[
  // start u/v, material tangent (metres in units of 10), width
  [.39,.63,25,10,2.8],[1.47,.43,45,21,3.9],[2.47,.87,19,13,2.25],
  [2.9,1.61,18,8,1.7],[3.36,2.31,-11,15,1.6],[4.42,1.32,32,-20,2.5],
  [4.94,2.51,17,-23,2.9],[5.82,.56,-49,9,4.6]
 ]
 for(let i=0;i<sites.length;i++){
  const [u,v,dx,dy,w]=sites[i],len=Math.hypot(dx,dy)
  const brk=rng1.range(-.85,.85)
  function frame(a){
   const U=u+dx*(a-.48)/75,VV=v+dy*(a-.48)/31
   let o=at(U,VV),du=dx/75*.004,dv=dy/31*.004
   const z=V.norm(V.sub(at(U+du,VV+dv),at(U-du,VV-dv)))
   const {n}=surfaceFrame(at,U,VV)
   const x=V.norm(V.cross(n,z))
   return {o,x,n}
  }
  const point=({o,x,n},l,d)=>V.add(o,V.add(V.mul(x,l),V.mul(n,d)))
  // Thin convex section exposed only at the fractured distal end.
  const phase=TAU*rng1()
  const seam=.655,base=frame(seam),stalk=V.mul(V.sub(frame(seam+.025).o,frame(seam-.025).o),20)
  const exposed=a=>{
   if(a<=seam)return frame(a)
   return {o:V.add(base.o,V.mul(stalk,a-seam)),x:base.x,n:base.n}
  }
  g.surf(32,90,(a,b)=>{
   const phi=a*TAU,ac=cos(phi)
   const flaw=fbm(ac*7.1,phase,1.4,4)
   const j=b+pow(b,18)*w/len*(ac*brk+.55*flaw)
   const frameAt=exposed(j)
   let lateral=w*.5*ac*(1-.21*b+.018*sin(26*b+phase))
   let relief=w*(.53*(j-.57)+.056*sin(phi)*abs(sin(phi))+.13*pow(b,4))
   const pos=point(frameAt,lateral,relief)
   return [...pos,lateral,j*len,phase,Math.max(abs(ac)**10,b**35)]
  },{wrapU:true})
  const tip=g.n-32
  g.face(...Array.from({length:32},(_,j)=>tip+j))
  // Two swollen lips taper into the skin at each end of the wound.
  for(let side of [-1,1]){
   s.surf(24,104,(a,b)=>{
    const j=.08+.73*b,fr=frame(j)
    const width=pow(sin(Math.PI*b),.68),lobe=exp(-((b-.66)**2)/.073)
    const scarNoise=fbm(b*13,a*3,phase+side,4)
    const x=side*w*(.38+(.74+a*.05)*width*(a-.32)+.05*sin(b*9)+.082*scarNoise)
    const d=w*(width*(.089+.19*lobe)*sin(Math.PI*a)+.04*scarNoise-.105*(2*a-1)**2-.12*(1-width))
    return [...point(fr,x,d),b*len,x,d,width*lobe*sin(a*Math.PI)]
   },{flip:side>0})
  }
 }
 await toObject(g,'Entrained lenses',{mats:[metal]})
 await toObject(s,'Fused margins',{mats:[scar]})
}

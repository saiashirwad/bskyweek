import {sheet,surfaceFrame} from 'tissue.js'
import {V} from 'core.js'
const at=sheet(1,5)
let out=[]
for(let j=0;j<13;j++){
 let min=100, result
 for(let i=0;i<160;i++)for(let k=0;k<90;k++){
  let u=j*.478+i*.003,v=1.85+k*.011
  let o=at(u,v),m=Math.hypot(o[0],o[1])
  if(m<min){min=m;result=[u,v]}
 }
 let {o,n,a,b}=surfaceFrame(at,...result)
 out.push([...result,...o,...n].map(x=>Math.round(x*1000)/1000))
}
return out

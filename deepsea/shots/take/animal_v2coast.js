// Sample the sculpted shoulder before adding the skin around the foundations.
// The rim is in Kingdom units, the rest mesh is in the body coordinate system.
import {smooth,lerp,fbm,gauss} from 'core.js';
export function coast(o,S){
 const m=o.data,p=new Float32Array(m.vertices.length*3);m.shape_keys.key_blocks.get('Rest').data.foreach_get('co',p);
 const w=101,unit=10,z=new Float32Array(w*w),n=new Float32Array(w*w);
 for(let i=0;i<p.length;i+=3){
  const x=50-S*p[i+1]/unit,y=50+((17-p[i])*S-640)/unit,h=(p[i+2]-2.4)*S;
  if(x<1||x>=99||y<1||y>=99||h<-410)continue;
  const a=Math.floor(x),b=Math.floor(y);
  for(let j=b-1;j<=b+1;j++)for(let k=a-1;k<=a+1;k++){
   const i=j*w+k,q=1/(.06+(k-x)**2+(j-y)**2);
   z[i]+=q*h;n[i]+=q;
  }
 }
 for(let i=0;i<z.length;i++)z[i]=n[i]?z[i]/n[i]:-320;
 return (x,y,d,a,h)=>{
  const X=50+x/unit,Y=50+(y-640)/unit,i=Math.floor(X)+Math.floor(Y)*w,u=X%1,v=Y%1;
  const skin=lerp(lerp(z[i],z[i+1],u),lerp(z[i+w],z[i+w+1],u),v);
  const distortion=fbm(x*.012,y*.014,73,4);
  const q=d+11*distortion+18*Math.sin(5*a)+5*Math.sin(11*a);
  const t=smooth(226,354,q);
  const strata=x+12*distortion+8*Math.sin(.023*y)+4*Math.sin(.061*y);
  const fold=17*gauss(strata+275,13)+13*gauss(strata+308,11)+12*gauss(strata+336,17);
  const ramp=lerp(h,skin-3,t)+fold*smooth(209,271,d)*(1-smooth(341,399,d));
  return ramp-28*smooth(341,379,d);
 };
}

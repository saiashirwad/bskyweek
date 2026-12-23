import {smooth,TAU} from 'core.js';
import {keys} from 'motion.js';

// The sheet slides along the cornea from the inner edge of the socket.
// It stays attached to the socket when the eye turns underneath it.
export function closeVeil(veil){
 veil.parent=null;veil.location=[0,0,-408];veil.rotation_euler=[0,0,0];
 const m=veil.data,sk=m.shape_keys,n=m.vertices.length;
 const rows=[[1,1],[313,1],[318,.985],[324,.922],[333,.763],[346,.511],[359,.267],[369,.124],[377,.041],[385,0],[408,0]];
 const uv=new Float32Array(4*n),rest=new Float32Array(3*n),open=new Float32Array(3*n),lift=new Float32Array(3*n);
 m.attributes.get('dat').data.foreach_get('color',uv);
 sk.key_blocks.get('Sealed').data.foreach_get('co',rest);
 const {cos,sin,exp}=Math;
 // Blur capillaries in the tissue's own coordinates, where they stay
 // registered as the surface stretches. Keep the narrow tributaries.
 const U=1408,T=262;
 const at=i=>Math.round(T*uv[i*4+1])*U+(Math.round(U*uv[i*4])%U);
 let blood=new Float32Array(n),next=new Float32Array(n);
 for(let i=0;i<n;i++)blood[at(i)]=uv[4*i+3];
 for(let k=0;k<5;k++){
   for(let j=0;j<=T;j++)for(let a=0;a<U;a++){
    const i=j*U+a,hi=j<T?i+U:i,lo=j?i-U:i;
    const l=a?i-1:i+U-1,r=a<U-1?i+1:i-U+1;
    next[i]=.28*blood[i]+.18*(blood[hi]+blood[lo]+blood[l]+blood[r]);
   }
   [next,blood]=[blood,next];
 }
 for(let i=0;i<n;i++){
   const a=TAU*uv[4*i],t=uv[4*i+1],w=uv[4*i+2],j=3*i;
   // Match the eccentric limbus and the deeper overhang at the brow.
   const socket=.43*sin(3*a+.47)+.71*sin(2*a+.2)+.19*sin(6*a-.34)+.09*sin(11*a+.32)-2.52*(.5+.5*cos(a-1.68))**13;
   const r=32.04+7.12*t+socket*(1-t);
   const soft=blood[at(i)]*(.66+.34*smooth(.16,.79,t));
   rest[j+2]+=.013*soft-.073*uv[4*i+3];
   uv[4*i+3]=soft;
   uv[4*i+2]=socket;
   open[j]=cos(a)*r;open[j+1]=sin(a)*r;
   open[j+2]=4.73-.0057*r*r+.19*t*w+.013*soft;
   // Interpolate over the curved globe. Gather the lip into a rounded
   // return with a second, much shallower pleat on the trailing side.
   const flutter=.58*sin(5*a+.8)+.16*sin(11*a+.66*w)+.061*sin(22*a+1.2*w);
   const roll=t/(.019+.005*sin(7*a)+.004*w);
   const curl=.34*exp(-(((roll-.96)/.67)**2))-.098*exp(-(((roll-2.1)/.49)**2))+.053*exp(-(((roll-3.2)/.81)**2));
   const dr=flutter*exp(-3.15*t)+.096*exp(-roll*3.4);
   lift[j]=rest[j]+dr*cos(a);lift[j+1]=rest[j+1]+dr*sin(a);
   lift[j+2]=rest[j+2]+.0057*.25*(r-39*t)**2+curl+.062*sin(12*a+21*t+3*w)*exp(-4*t);
 }
 m.attributes.get('dat').data.foreach_set('color',uv);
 sk.key_blocks.get('Sealed').data.foreach_set('co',rest);
 sk.key_blocks.get('Retract').data.foreach_set('co',open);
 sk.key_blocks.get('Into the fold').data.foreach_set('co',lift);m.update();
 keys(sk,'key_blocks["Retract"].value',rows);
 keys(sk,'key_blocks["Into the fold"].value',rows.map(([f,v])=>[f,4*v*(1-v)]));
}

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
 for(let i=0;i<n;i++){
   const a=TAU*uv[4*i],t=uv[4*i+1],w=uv[4*i+2],j=3*i;
   // Match the eccentric limbus and the deeper overhang at the brow.
   const socket=.43*sin(3*a+.47)+.71*sin(2*a+.2)+.19*sin(6*a-.34)+.09*sin(11*a+.32)-2.52*(.5+.5*cos(a-1.68))**13;
   const r=32.04+7.12*t+socket*(1-t);
   open[j]=cos(a)*r;open[j+1]=sin(a)*r;
   open[j+2]=4.73-.0057*r*r+.19*t*w+.073*uv[4*i+3];
   // Interpolate over the curved globe. Gather the lip into a rounded
   // return with a second, much shallower pleat on the trailing side.
   const flutter=.49*sin(5*a+.8)+.26*sin(11*a+1.4*w)+.13*sin(22*a+3*w)+.06*sin(39*a);
   const roll=t/(.041+.006*sin(7*a)+.008*w);
   const curl=.74*exp(-(((roll-.96)/.67)**2))-.21*exp(-(((roll-2.1)/.49)**2))+.16*exp(-(((roll-3.2)/.81)**2));
   const dr=flutter*exp(-3.15*t)+.35*exp(-roll*4.2);
   lift[j]=rest[j]+dr*cos(a);lift[j+1]=rest[j+1]+dr*sin(a);
   lift[j+2]=rest[j+2]+.0057*.25*(r-39*t)**2+curl+.11*sin(12*a+21*t+3*w)*exp(-4*t);
 }
 sk.key_blocks.get('Retract').data.foreach_set('co',open);
 sk.key_blocks.get('Into the fold').data.foreach_set('co',lift);m.update();
 keys(sk,'key_blocks["Retract"].value',rows);
 keys(sk,'key_blocks["Into the fold"].value',rows.map(([f,v])=>[f,4*v*(1-v)]));
}

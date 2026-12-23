// s goes across the screen. d is positive towards the lens.
import {smooth,gauss,fbm,noise3} from 'core.js';
import {keys} from 'motion.js';
const {sin,cos,exp,pow,abs}=Math;
export const vx=.9633,vy=-.2684,axis=Math.atan2(vx,-vy);
export const xyz=(s,d,z)=>[d*vx-s*vy,260+d*vy+s*vx,z];
export const rise=(s,d)=>gauss(s,4690)*gauss(d+1140,2460)+.31*smooth(1520,4890,abs(s))*gauss(d+1660,990);
export const travel=[[1,0],[159,0],[177,.022],[213,.145],[241,.291],[265,.495],[289,.737],[312,1],[342,1.354]];
export function sand(s,d){
 const broad=fbm(s*.00094,d*.0014,6,4)*91;
 const fine=fbm(s*.002,d*.003,11,3)*17;
 return -2118-1040*smooth(-1640,-2940,d)+broad+fine+17*sin(s*.0013+d*.0024);
}
export function arch(ob,positions,factor=1){
 ob.shape_key_add({name:'Still'});
 const lift=ob.shape_key_add({name:'Turning over',from_mix:false});
 const p=new Float32Array(positions);
 for(let i=0;i<p.length;i+=3){
  const d=p[i]*vx+(p[i+1]-260)*vy,s=-p[i]*vy+(p[i+1]-260)*vx;
  const r=rise(s,d)*factor;
  p[i+2]+=1910*r;p[i]+=205*r;p[i+1]+=87*r;
 }
 lift.data.foreach_set('co',p);lift.slider_max=1.5;
 keys(ob.data.shape_keys,'key_blocks["Turning over"].value',travel);
}

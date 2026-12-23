import {take,project,rotate,add} from './take.js';
const {sin,cos,hypot}=Math;
// Compose once in world space. The tide carries each animal independently thereafter.
function place(t,u,v,d){
 const p=take(t),[a,b,c]=p.rotation,X=(u-.5)*36*d/p.lens,H=(.5-v)*20.25*d/p.lens;
 const x=X*cos(b)+H*sin(b),Z=H*cos(b)-X*sin(b);
 return add(p.eye,rotate([x,d*sin(a)+Z*cos(a),Z*sin(a)-d*cos(a)],c));
}
export const drifters=[
 // time of view, frame x,y, depth, radius, species, tilt, colour, brightness
 [20.4,.179,.287,139,10.1,0,-.39,0,1],
 [24,.835,.178,260,13.5,1,.43,1,.82],
 [28,.164,.304,126,7.3,2,-.44,2,.85],
 [20.4,.743,.368,447,8.3,2,-.28,2,.48],
 [21.4,.361,.174,676,7.8,1,.41,0,.44],
 [22,.835,.307,546,5.7,0,.15,1,.58],
 [23,.065,.482,713,11.4,2,.64,0,.45],
 [24,.24,.215,481,9.9,0,.86,2,.6],
 [26,.918,.368,662,14,1,-.47,0,.53],
 [28,.74,.22,872,14.2,0,.7,1,.64],
 [29,.126,.441,813,8.9,2,-.82,0,.52],
 [31,.235,.267,701,13,1,.32,1,.58],
 [33,.77,.172,720,11.3,2,-.8,0,.47],
 [34.5,.138,.37,858,14,0,.12,2,.47],
 [35,.864,.292,1110,14.7,1,.38,0,.48],
 [37,.19,.529,1273,17.5,2,-.16,1,.39],
 [37,.923,.608,1112,13,0,.68,1,.34]
].map(([t,u,v,d,r,kind,tilt,palette,watt],i)=>{
 const origin=place(t,u,v,d);
 const position=time=>{
  const q=time-t;
  return add(origin,[q*(.85*sin(i)-.52)+.91*(sin(q*.71+i)-sin(i)),q*(-1.7+.61*cos(i)),q*(.84+.23*sin(4*i))+.57*sin(q*1.1)]);
 };
 return {t,r,kind,tilt,palette,watt,position,origin};
});

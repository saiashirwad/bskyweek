// Approximate ray-helix intersections to test shadow timing independently of
// Blender and measure the projected diameter of the deck lens.
import {take,ease,project,rotate,add} from './take.js';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('./eye_night.js',import.meta.url),'utf8');
function sample(k,f){
 const rows=JSON.parse(code.split("sceneKey('"+k+"',")[1].split(');')[0]);
 for(let i=1;i<rows.length;i++){
  const [a,x]=rows[i-1],[b,y]=rows[i];
  if(f<=b)return x+(y-x)*(f-a)/(b-a);
 }
 return rows.at(-1)[1];
}
const {sin,cos,hypot,exp,sqrt}=Math;
const fin=v=>sqrt(1-v**4)*(8.6+4.61*exp(-((v-.34)**2)/.25**2)-3.8*v*v)+7.2*sin(Math.PI*v)-7*v*v+
 (.46+1.19*(.48+.51*sin(64*v+1.6*sin(13*v)+.29*sin(31*v)))**2)*ease(v,.08,.25);
let peak=0,frame;
for(let f=1229;f<=1345;f++){
 const view=take((f-1)/24),h=view.eye[2],s=sample('fin_distance',f);
 let sum=0,n=0;
 for(let i=-40;i<=40;i++)for(let j=-22;j<=22;j++){
  const a=i/50,b=j/50,t=hypot(a,b);
  let z=-408;
  if(t*(h-z)<50)continue;
  for(let k=0;k<5;k++){
   const radius=152-90*Math.min(1,-z/400)**.82;
   z=Math.max(-408,Math.min(h,h-radius/t));
  }
  const x=(h-z)*a,y=(h-z)*b;
  const bow=(fin(.15+.56*Math.max(0,Math.min(1,(y-.22*x+111)/221)))-16)*3.35;
  const front=s-x-.185*y-.084*(z+286)+bow;
  const shade=ease(front,-27,27)*ease(front,326,218)*sample('fin_strength',f);
  sum+=shade;n++;
 }
 const coverage=sum/n;
 if(coverage>peak){peak=coverage;frame=f;}
 if(f%5===0||f===1229)console.log(f,Math.round(100*coverage));
}
console.log('peak',frame,peak);
for(const f of [1345,1356,1401,1460,1510,1560,1570,1575,1580,1592,1604]){
 const view=take((f-1)/24),tilt=view.subRotation[0]+Math.atan(.17);
 const point=add(view.sub,rotate([-.082,-.46*cos(tilt)-1.016*sin(tilt),-.46*sin(tilt)+1.016*cos(tilt)],view.subRotation[2]));
 const [x,y,d]=project(view,point);
 console.log(f,Math.round(x*1280),Math.round(y*720),Math.round(1280*.625*.17/d*10)/10);
}

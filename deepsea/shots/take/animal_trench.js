// Hold back the new district until the avenue has dissolved completely.
import {Geo,rng,TAU,toObject,material,fbm,gauss,lerp,smooth} from 'core.js';
import {bay} from 'ruins.js';
import {channel,sceneKey} from './rig.js';
const {sin,cos,PI,max,min,abs}=Math;
export async function trench(K){
 const R=rng(82146),g=new Geo(),plants=new Geo(),base=new Geo();
 sceneKey('shore_visible',[[391,0],[440,0],[453,.13],[479,1]]);
 const reveal=(N,shader)=>N.out(N.mixs(N.attr('shore_visible','VIEW_LAYER').fac,N.glass0(),shader));
 const stone=material('Brine | vesicular limestone',N=>{
  const xyz=N.coord(),p=N.noise(xyz,.43,4,.52).fac,s=N.noise(xyz,3.1,2,.68).fac;
  const grain=N.plus(p,N.times(s,.37)),tone=N.map(grain,.44,.94);
  const col=N.mixc(tone,[.015,.024,.026],[.102,.129,.142]);
  reveal(N,N.fog(N.adds(N.add('ShaderNodeBsdfDiffuse',{}, {Color:col,Normal:N.bump(grain,.46,.07),Roughness:.86}).outputs[0],N.emit([.008,.019,.024],N.plus(.06,N.times(.22,tone))))));
 });
 const shade=material('Brine | chamber',N=>reveal(N,N.fog(N.emit([.001,.0025,.0033],1))));
 const bone=material('Brine | coral chalk',N=>{
  const n=N.noise(N.coord(),1.65,3).fac;
  reveal(N,N.fog(N.adds(N.add('ShaderNodeBsdfDiffuse',{}, {Color:[.083,.15,.147,1],Normal:N.bump(n,.41,.04)}).outputs[0],N.emit([.034,.096,.106],N.times(.36,n)))));
 });
 const glow=material('Brine | feeding crowns',N=>reveal(N,N.fog(N.emit([.087,.7,.77],N.map(N.facing(.47),0,1,.15,.68)))));
 const bank=(x,y)=>-8+smooth(38,78,abs(x))*(9+26*gauss(y+83,41)+10*gauss(y+132,29)+7*fbm(.052*x,.038*y,7,4)+1.27*fbm(.24*x,.27*y,18,3))-31*smooth(131,170,abs(x))-44*smooth(-123,-165,y);
 base.surf(134,94,(a,b)=>{const x=-179+153*a,y=-173+198*b;return [x,y,bank(x,y),x,y];});
 function garden(x,y,z,h,thick){
  for(let j=0;j<7;j++){
   const a=2.4*j,r=Math.sqrt(j)*.68,t=R.range(.39,1.16)*h;
   const p=v=>[x+r*cos(a)*(1+v*v)+.19*t*sin(v*1.22),y+r*sin(a)*(1+v*v)-.07*t*v*v,z-.9+v*t];
   const pts=Array.from({length:8},(_,k)=>p(k/7));
   plants.mat=2;plants.tube(pts,v=>thick*(.86+.16*sin(v*12)+.26*v*v),6);
   if(j%3===0){
    plants.mat=3;plants.sphere(...p(1),thick*1.26,7,4,{sz:1.4});
   }
  }
 }
 for(let j=0;j<134;j++){
  const x=R.range(-126,-63),y=R.range(-134,-54),z=bank(x,y),q=R.range(.35,2.84);
  g.push(Geo.trs([x,y,z-q*.38],[R.gauss()*.43,R.gauss()*.41,R()*PI]));
  g.box(0,0,0,q*1.89,q*1.35,q*1.84,{taper:.59});g.pop();
  if(j%7===1)garden(x,y,z,6.3*R.range(.62,1.39),R.range(.17,.51));
 }
 // Broken waterfront. Deep recesses remain dark even when the shell flares.
 const runs=[[-105,-102,28,6,7.6,2,.25],[-76,-84,18,4,7,2,-.23],[-72,-52,12,5,6.1,3,-.38],
  [-145,-124,9,5,8.1,3,.48],[88,-75,6,7,8.3,4,-.3],[129,-122,4,7,7,4,.21],[64,-130,1,4,7.6,2,-.19]];
 for(const [x,y,z,n,w,stories,t] of runs){
  g.push(Geo.trs([x,y,z],[.031,.058*R.gauss(),t]));
  for(let j=0;j<n;j++){
   const X=(j-(n-1)/2)*w,h=1.24*w,levels=max(1,stories-(j===1?1:0)-(j===4?2:0));
   g.mat=0;g.box(X,0,-17,w+.3,11,36,{taper:.91});
   for(let k=0;k<levels;k++){
    g.push(Geo.trs([X,-5,k*h],[0,0,PI]));
    g.mat=1;g.box(0,-3.8,h*.5,w,3,h*.98);
    g.mat=0;bay(g,w,h,2.74,{seg:5,fat:.56,top:.72,col:false,back:false});
    g.box(w*.472,0,.45*h,1.55,3.9,h*1.1,{taper:.58});
    g.pop();
   }
   for(let k=0;k<4;k++){
    const v=R.range(.42,3.2);
    g.push(Geo.trs([X+(k-1.5)*w*.25,-4,h*levels+.25*v],[R.gauss()*.16,R.gauss()*.18,0]));
    g.box(0,0,0,w*.25,3.9,v,{taper:R.range(.43,.93)});g.pop();
   }
   if(j%2===0)garden(x+X*cos(t)+4*sin(t),y+X*sin(t)-4*cos(t),z+h*levels,.68*w,.19);
  }
  g.pop();
 }
 let total=0;
 for(const [mesh,n] of [[base,'silt'],[g,'arches'],[plants,'worms']]){
  const o=await toObject(mesh,'Tidal quarter | '+n,{mats:[stone,shade,bone,glow],smooth:mesh!==g});
  o.parent=K;total+=mesh.n;
  channel(o,'hide_render',[[1,1],[439,1],[440,0],[1100,0],[1101,1]]);
 }
 return total;
}

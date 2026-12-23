import bpy from 'bpy';
import {Geo,material,toObject,rng,V,TAU,noise3,fbm,smooth,gauss,clamp,lerp} from 'core.js';
import {keys} from 'motion.js';
const {sin,cos,abs,PI,max,min,pow,sqrt,floor,round,acos,hypot}=Math;
const D=bpy.data,C=bpy.context;
const read=(data,prop='co',width=3)=>{
 const a=new Float32Array(data.length*width);data.foreach_get(prop,a);return a;
};
// Unroll shot three's actual flank. Remove its gross curvature with a
// local average, keeping the branching relief and the raised wound.
function relief(o){
 const m=o.data,P=read(m.shape_keys.key_blocks.get('In the light').data);
 const scar=read(m.attributes.get('cicatrix').data,'value',1);
 const stride=857;
 function index(x){
  let a=0,b=856;
  while(b-a>1){const i=(a+b)>>1;if(P[i*3]<x)a=i;else b=i;}
  return a+clamp((x-P[a*3])/(P[b*3]-P[a*3]));
 }
 function bilinear(id,du,dv,A,w=1,k=0){
  const j=id*w+k,m=j+stride*w;
  return lerp(lerp(A[j],A[j+w],du),lerp(A[m],A[m+w],du),dv);
 }
 const heights=new Float32Array(scar.length);
 for(let j=46;j<290;j++){
  const a=j*PI/(372*.74)-.48;
  for(let i=14;i<843;i++){
   const id=i+stride*j;
   let dy=0,dz=0;
   for(const r of [5,-5,8*stride,-8*stride,11+stride*12,-11-stride*12]){
    dy+=P[id*3+1]-P[(id+r)*3+1];dz+=P[id*3+2]-P[(id+r)*3+2];
   }
   heights[id]=(dy*sin(a)+dz*cos(a))/6;
  }
 }
 function sample(x,a){
  const col=index(x),j=max(46,min(289,(a+.48)*372*.74/PI));
  const k=floor(col)+floor(j)*stride,u=col-floor(col),v=j-floor(j);
  const w=smooth(.12,.56,a)*smooth(2.824,2.591,a);
  return [w*bilinear(k,u,v,heights),bilinear(k,u,v,scar),j];
 }
 function angle(x,z){
  const col=round(index(x));let j=125;
  while(j<239&&P[3*(col+stride*j)+2]>z)j++;
  const hi=P[3*(col+stride*(j-1))+2],lo=P[3*(col+stride*j)+2];
  return (j-1+clamp((z-hi)/(lo-hi)))*PI/(372*.74)-.48;
 }
 return {sample,angle};
}
function hide(p){
 return material('The weathered flank',N=>{
  const d=N.dat(),n=N.geom('Normal'),incoming=N.geom('Incoming');
  const P=N.comb(d.a,d.b,3),[x,y,z]=N.sep(N.coord());
  const warp=N.vmath('ADD',P,N.vmath('SCALE',N.noise(P,.095,4,.68).color,undefined,3.36));
  const ridge=N.noise(N.vmath('MULTIPLY',warp,[.138,.98,1]),.38,4,.63,.3).fac;
  const stria=N.noise(N.vmath('MULTIPLY',warp,[.36,1.6,1]),.91,3,.57,.23).fac;
  const grain=N.noise(P,2.78,4,.64).fac;
  const h=N.plus(N.times(.43,grain),N.plus(N.times(1.73,ridge),stria));
  const normal=N.bump(h,.67,9.8);
  const rake=N.map(N.vmath('DOT_PRODUCT',normal,[.25,-.48,.846]),-.28,.88,.064,1);
  const relief=N.map(N.plus(ridge,N.times(.45,grain)),.51,.96,.148,1);
  const old=N.plus(N.times(rake,relief),N.times(.55,d.c));
  const pleat=N.map(d.d,.04,.93,.43,1.64);
  const pigment=N.vmath('SCALE',[.025,.048,.053],undefined,N.times(old,pleat));
  const seam=N.vmath('SCALE',[.062,.048,.034],undefined,N.times(d.c,rake));
  const warmth=N.times(N.map(z,-388,-3,0,1,'SMOOTHSTEP'),N.map(N.abs(N.minus(y,252)),1040,377));
  const burn=N.vmath('SCALE',[.051,.018,.004],undefined,N.times(warmth,N.plus(.19,N.times(rake,grain))));
  const core=N.vmath('ADD',N.vmath('ADD',pigment,seam),burn);
  const v=N.map(N.abs(N.minus(y,251)),671,1711,0,1,'SMOOTHSTEP');
  const edge=N.map(N.abs(N.vmath('DOT_PRODUCT',n,incoming)),.39,0,0,.383,'SMOOTHSTEP');
  const fade=N.min(.982,N.plus(N.plus(p.haze??.313,N.times(v,.242)),edge));
  const [u,b]=N.sep(N.coord('Window')),centered=N.minus(u,.5);
  const beam=N.noise(N.comb(N.times(N.plus(u,N.times(b,.078)),19),N.times(b,1.9),4),1,4,.55,.56).fac;
  const soft=N.noise(N.comb(N.times(u,5),N.times(b,2),8),.93,5,.61).fac;
  const tint=N.times(N.map(beam,.2,.78,.74,1.05),N.map(soft,.19,.84,.61,1.09));
  const dim=N.times(N.map(N.abs(centered),.49,0,.212,1),N.map(b,.31,.93,.096,1.28));
  const clear=N.mixc(N.times(tint,dim),[.00028,.0016,.0022],[.019,.097,.125]);
  const radius=N.vmath('LENGTH',N.comb(N.times(centered,2.22),N.minus(b,.788),0));
  const scatter=N.times(N.map(radius,.49,.03,0,.087,'SMOOTHSTEP'),N.map(soft,.22,.79,.22,1.39));
  const wake=N.vmath('SCALE',[.25,.116,.042],undefined,scatter);
  N.out(N.emit(N.mixc(fade,core,N.vmath('ADD',clear,wake))));
 });
}
function surface(sample){
 return (a,y)=>{
  const v=(y+1290)/3220,tail=smooth(693,2120,y);
  const w=pow(max(.00003,1-(2*v-1)**4),.43)*(1-.886*tail);
  const sa=sin(a),ca=cos(a),x=468*w*sa+tail*297;
  const xx=(340-y)/20;
  const [detail,scar,j]=sample(xx,a);
  const f=fbm(x*.012,y*.008,ca*8,4);
  const grit=fbm(sa*32,y*.027,ca*35,4);
  const frequency=41*a+.007*y+.8*sin(.0041*y)+.33*sin(y*.009+4*a);
  const throat=smooth(-.041,-.55,ca)*smooth(864,128,y);
  const flute=pow(.5+.5*cos(frequency),1.59);
  const torn=gauss(a-2.91,.43)*(51*gauss(y+961,79)+33*gauss(y+874,24)-22*gauss(y+768,48)+27*gauss(y-317,99)+35*gauss(y-568,54)-31*gauss(y-635,32));
  const damage=(gauss(a-2.93,.43)+gauss(a-1.37,.39))*(18*noise3(y*.037,9,3)+19*fbm(y*.011,sa*26,2,4));
  const broken=11*sin(11*a+.012*y)+16*sin(5*a+.005*y)+49*f+27*grit+damage+torn;
  const r=(detail*30+broken+throat*flute*25)*w*smooth(.89,.36,ca);
  const z=-314+333*w*ca-tail*71+17*f-61*smooth(-639,-1190,y)+89*smooth(1676,2098,y)-43*smooth(25,1720,y);
  return [x+sa*r,y,z+ca*r,xx,j*.215,scar,lerp(.49,flute,throat)];
 };
}
function wing(a,v){
 const w=pow(max(0,1-v),.62)*(1-.34*sin(v*PI));
 const x=252+364*v+146*sin(v*PI),y=-580+943*v+377*w*sin(a);
 const z=-244-v*419-137*sin(v*PI)+58*w*cos(a)+26*fbm(x*.04,y*.03,v*21,4);
 return [x,y,z,x*.051,y*.063,0,.43];
}
// All secondary motion is evaluated at the point where it joins the skin.
// The tail peaks nineteen frames after the chest. The fin keeps its inertia.
function animate(ob,vertices,root,finAt,trail){
 ob.shape_key_add({name:'Rest'});
 function stroke(name,offset,rows){
  const sk=ob.shape_key_add({name,from_mix:false}),co=new Float32Array(vertices);
  for(let i=0;i<co.length;i+=3){
   const [dx,dy,dz]=offset(root[i],root[i+1],root[i+2],finAt(i/3),i/3);
   co[i]+=dx;co[i+1]+=dy;co[i+2]+=dz;
  }
  sk.data.foreach_set('co',co);sk.slider_min=-1;sk.slider_max=1.34;
  keys(ob.data.shape_keys,'key_blocks["'+name+'"].value',rows);
 }
 stroke('A single breath',(x,y,z,fin)=>{
  const k=smooth(-49,-344,z)*gauss(y+367,872);
  return [k*12*x/481,0,k*13];
 },[[1,0],[77,1],[153,0],[187,.31],[213,0]]);
 stroke('Breast',(x,y,z,fin)=>{
  const k=smooth(-47,-335,z)*gauss(y+622,647)*(fin?.55:1);
  return [17*k,-29*k,83*k];
 },[[1,0],[173,0],[188,1],[219,-.26],[247,.49],[280,.21],[312,.01]]);
 stroke('Arch',(x,y,z,fin)=>{
  const k=smooth(-38,-257,z)*gauss(y-454,685)*(fin?.4:1);
  return [0,0,73*k-46*smooth(929,1291,y)];
 },[[1,0],[181,0],[199,1],[235,-.42],[264,.14],[312,.021]]);
 stroke('Turn',(x,y)=>{const k=smooth(994,2150,y);return [-153*k,-104*k,449*k]},
  [[1,.35],[192,.35],[207,.95],[242,-.86],[254,-.95],[285,-.28],[312,.24]]);
 stroke('Fluke',(x,y)=>{const k=smooth(1745,2475,y);return [0,-162*k,235*k]},
  [[1,.13],[194,.13],[215,.93],[251,-.82],[269,-.5],[312,.26]]);
 if(finAt!==neither)stroke('Pectoral',(x,y,z,fin)=>{
  const k=fin?smooth(329,746,x)*smooth(-256,-655,z):0;
  return [24*k,-72*k,-261*k];
 },[[1,0],[185,0],[199,-.148],[226,.686],[244,1],[276,.69],[312,.203]]);
 if(trail)stroke('Current',(x,y,z,fin,i)=>trail(i),[[1,.041],[79,.253],[166,.027],[206,.23],[257,1],[312,.45]]);
}
const neither=()=>false;
async function limpets(o,rig,tex,skin){
 const m=o.data;
 // Shot three's limpet colonies share the scar map. Remap the local
 // tangent, keeping the ridged profile of each tiny shell.
 const out=new Geo(),P=read(m.vertices);
 const n=119;
 if(m.vertices.length%n)throw Error('Unexpected limpet profile');
 for(let k=0;k<m.vertices.length;k+=n){
  const id=3*k,center=[0,0,0];
  for(let j=0;j<n;j++)for(let c=0;c<3;c++)center[c]+=P[id+3*j+c]/n;
  const [x,y,z]=center,a=tex.angle(x,z),q=skin(a,340-x*20);
  for(let j=0;j<n;j++){
   const h=id+3*j;
   out.vert(q[0]+(P[h+1]-y)*28+1.8,q[1]-(P[h]-x)*28,q[2]+(P[h+2]-z)*28,q[3],q[4],.86,.73);
   if(j>=17&&j%17!==16){const u=k+j;out.face(u-17,u-16,u+1,u);}
  }
 }
 const mat=material('Shells lost in the blue',N=>{
  const k=N.map(N.vmath('DOT_PRODUCT',N.geom('Normal'),[.28,-.49,.76]),-.21,1);
  N.out(N.emit(N.mixc(k,[.004,.016,.019],[.084,.074,.055])));
 });
 const colony=await toObject(out,'On the scar',{mats:[mat]});
 colony.parent=rig;colony.visible_shadow=false;animate(colony,out.p,out.p,neither);
 return out.n;
}
async function strands(rig,skin){
 const g=new Geo(),R=rng(6573),roots=[],isFin=[],motion=[];
 // Clumps on the edge of the fin and the irregular line under the throat.
 for(const [id,y] of [-1030,-951,-754,-620,-334,-142,180,410,621,720,.44,.66,.77,.91,.963].entries()){
  const fin=id>=10,drop=R.range(143,314),angle=R.range(2.42,2.981),phase=R()*TAU;
  const count=R.int(7,18);
  for(let j=0;j<count;j++){
   const root=fin?wing(PI+R.range(-.59,.59),min(.995,y+R.gauss()*.019)):skin(angle+R.gauss()*.086,y+R.gauss()*27);
   const length=drop*R.range(.48,1.22),width=R.range(1.2,5.3),curvature=R.range(.13,.63),f=phase+R.gauss()*.25;
   g.surf(1,14,(u,v)=>{
   const drift=curvature*length*v**1.56+v*21*sin(f+7*v);
    const x=root[0]+9*v*sin(f+6*v),Y=root[1]+drift+(u-.5)*width*2.4*(1-v**3),z=root[2]-length*v+12;
    roots.push(...root.slice(0,3));isFin.push(fin);motion.push([13*v*sin(f+3*v),v*v*length*.39,v**2*length*.19]);
    return [x,Y,z,u,v,phase/TAU,.86];
   });
  }
 }
 const mat=material('Suspended weed',N=>{
  const d=N.dat(),alpha=N.times(N.map(d.b,.07,1,.545,.113),N.map(d.c,.01,1,.48,1));
  N.out(N.mixs(alpha,N.glass0(),N.emit([.004,.014,.016])));
 },{blend:true});
 const plant=await toObject(g,'Hanging gardens',{mats:[mat]});plant.parent=rig;plant.visible_shadow=false;
 animate(plant,g.p,roots,i=>isFin[i],i=>motion[i]);
}
async function curtains(rig,skin,p){
 const g=new Geo(),roots=[],lag=[];
 for(const [y,a,span,drop,seed] of [[-968,1.79,148,533,.48],[-683,1.55,204,693,.13],[-375,1.89,91,544,.84],[84,1.714,283,804,.32],[493,1.54,179,611,.92],[790,1.764,133,689,.24]]){
  g.surf(14,27,(u,v)=>{
   const point=skin(a,y+(u-.5)*span*.53);
   roots.push(...point.slice(0,3));
   lag.push([0,v*v*89,-v*47]);
   return [point[0]+22+29*v,point[1]+v*(u-.5)*span+v*v*137+v*19*sin(9*v+seed*27),point[2]-v*drop,u,v,seed*18,seed];
  });
 }
 // The falling curtains use the same two moving scales of noise as shot 2.
 const mat=material('Slow release',N=>{
  const d=N.dat(),t=N.attr('seconds','VIEW_LAYER').fac;
  const y=N.minus(N.times(d.b,3.81),N.times(t,.59));
  const q=N.comb(N.times(d.a,3.2),y,d.c);
  const co=N.vmath('ADD',q,N.vmath('SCALE',N.noise(q,1.14,3,.7).color,undefined,.65));
  const n=N.noise(co,1.16,4,.69,.47).fac,sand=N.noise(co,8.7,3,.57,.4).fac;
  const edge=N.times(N.map(N.abs(N.minus(d.a,.5)),.493,.193,0,1,'SMOOTHSTEP'),N.map(d.b,.012,.23));
  const age=N.minus(N.minus(t,N.times(d.b,3.45)),N.times(d.d,.92));
  const pour=N.map(age,7.18,8.62,.31,.96,'SMOOTHSTEP');
  const w=N.times(pour,N.map(t,10.1,12.8,1,.071,'SMOOTHSTEP'));
  const cloud=N.map(N.plus(n,N.times(.32,sand)),.45,.883,.019,1);
  const alpha=N.times(w,N.times(edge,N.times(cloud,N.map(d.b,.39,1,1,0))));
  N.out(N.mixs(N.times(alpha,p.siltfall??.512),N.glass0(),N.emit([.134,.163,.155])));
 },{blend:true});
 const ob=await toObject(g,'A little of the city falls',{mats:[mat]});ob.parent=rig;ob.visible_shadow=false;
 animate(ob,g.p,roots,neither,i=>lag[i]);
}
export async function animal(p,rig){
 const list=D.libraries.load(p.root+'/third/final/3.blend',{objects:['Ridge','Limpets on the scar']}).objects;
 const tex=relief(list[0]),skin=surface(tex.sample);
 const g=new Geo();
 g.surf(218,454,(u,v)=>skin(u*TAU,-1290+3220*v),{wrapU:true});
 const start=g.n;
 g.surf(32,74,(u,v)=>wing(TAU*u,v),{wrapU:true});
 const end=g.n;
 g.surf(32,106,(u,v)=>{
  const a=u*TAU,t=2*v-1,Q=sqrt(t*t+.008)-.089;
  const w=sqrt(max(.00001,1-t*t))*(1-.4*Q);
  const span=528*t,sweep=1941+441*Q**1.72-103*sin(PI*Q);
  const chord=162*w*(1-.38*gauss(t,.16));
  return [291+span,sweep+chord*cos(a),-350+151*Q+38*Q*Q+61*w*sin(a)+13*fbm(v*43,u*5,3,3),span*.05,a*2.4,0,.47];
 },{wrapU:true});
 const ob=await toObject(g,'The carrier',{mats:[hide(p)]});ob.parent=rig;
 animate(ob,g.p,g.p,i=>i>=start&&i<end);
 const colonies=await limpets(list[1],rig,tex,skin);
 await strands(rig,skin);await curtains(rig,skin,p);
 for(const o of list)D.objects.remove(o,{do_unlink:true});
 return [g.n,colonies];
}

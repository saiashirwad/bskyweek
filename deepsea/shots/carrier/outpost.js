import bpy from 'bpy';
import {TAU,V,rng,smooth,gauss,lerp,clamp,fbm,noise3,Geo,material,toObject,library,scatter,pad} from 'core.js';
import {light,beam} from 'sea.js';
import {bay} from 'ruins.js';
import {roof,edge,point,girth} from './whaleback.js';
import {Vector} from 'mathutils';
const D=bpy.data,C=bpy.context,{PI,cos,sin,abs,max,min,sqrt,pow,exp,hypot}=Math;
const cold=[.42,.8,.95],warm=[1,.86,.66],gold=[1,.62,.26];
const link=(name,me,coll=C.scene.collection)=>{const o=D.objects.new(name,me);coll.objects.link(o);return o;};
const fresh=(me,mat)=>{me.materials.clear();me.materials.append(mat);return me;};
const masonry=(name,a,b)=>material(name,N=>{
 const p=N.coord(),r=N.noise(p,.87,4,.64).fac;
 const flat=N.map(N.sep(N.geom('Normal'))[2],.47,.92);
 const stone=N.mixc(N.map(r,.3,.7),a,b);
 const c=N.mixc(N.times(flat,.49),stone,[.16,.17,.155]);
 N.out(N.fog(N.add('ShaderNodeBsdfDiffuse',{}, {Color:c,Roughness:.82,Normal:N.bump(r,.28,.19)}).outputs[0]));
});
export async function ruins(dir){
 const file=dir+'/scene_v1.blend',names=D.libraries.load(file).meshes.filter(s=>/warden_a|House|Belfry|vessel/.test(s));
 D.libraries.load(file,{meshes:names});
 const R=rng(7982),wall=masonry('Marl',[.036,.041,.045],[.16,.174,.161]),chalk=masonry('Carved salt',[.026,.03,.028],[.068,.074,.072]),sediment=masonry('Deposits',[.037,.052,.051],[.136,.147,.133]);
 const forms=library('Market fragments'),spires=library('Broken spires');
 for(let i=0;i<7;i++){const n='House '+pad(i);link(n,fresh(D.meshes.get(n),wall),forms);}
 for(let i=0;i<8;i++){const n='Belfry '+pad(i);link(n,fresh(D.meshes.get(n),wall),spires);}
 const houses=[],towers=[],g=new Geo(),sand=new Geo(),a=-1.14,s=.255,xw=15.3,yw=7.63,zw=roof(xw,yw)+.47;
 // Broken belfries in unequal groups, with a flooded plaza by the keeper.
 const high=[[-30,1,6,2.7],[-25,-2.2,4,4.4],[-21,2.5,1,5.4],[-17,4,7,2.9],[-11,1,3,5.2],[-7,1.8,1,8],[-4,1.1,0,6.1],[-2,-2.5,5,4.35],[3,2,4,3.9],[5,-3,7,2.8],[19,-2,4,3.48],[21.6,1.1,2,4.55],[23,4,7,3.28],[26,2,4,2.46],[29.5,-1,1,3.3]];
 const heights=[43.64,35.63,33.25,27.03,22.45,19.46,16.84,13.24];
 for(const [x,y,i,h] of high){
   const w=(h+.2)/heights[i],r=w*R.range(1.04,1.32);
   towers.push({p:[x,y,roof(x,y)-.2],r:[.019*R.gauss(),R.gauss()*.065,R()*TAU],s:[r,r,w],i});
 }
 scatter('The high ward',towers,spires);
 // Houses share curved parallel streets; missing blocks and fallen masonry open the silhouette.
 for(let j=-6;j<=7;j++){
  const H=R.range(1,1.39),street=R.range(-.56,.56);
  for(let k=-29;k<=29;k++){
   const x=k*1.21+street+.08*R.gauss(),y=j*1.29+.44*sin(.29*x)+.71*sin(.097*x)+.13*R.gauss();
   if(y>edge(x)-.83||hypot(x/36,y/10)>1||R()<.14||abs(k+3)%13===0||j===-2||j===3)continue;
   if(high.some(([tx,ty,i,h])=>hypot(x-tx,y-ty)<.65+.148*h))continue;
   if(hypot((x-xw)*.72,y-yw)<2.4||abs(x-.426*y-12.1)<1.83)continue;
   const base=roof(x,y),district=.77+.52*fbm(x*.13,y*.22,19,3)+.44*gauss(x+6,7)-.31*gauss(x-11,3);
   const i=R.pick([0,1,1,1,2,2,2,3,4,5,6]),r=R.range(.36,.535),w=R.range(.26,.57)*district;
   const lean=R()<.07?.46:.053;
   houses.push({p:[x,y,base-.113],r:[lean*R.gauss(),lean*R.gauss(),.109*cos(.29*x)+R.gauss()*.084],s:[r,r*H*.86,w],i});
  }
 }
 scatter('Tradesmen',houses,forms);
 // Stone courses sink through the raised, thickened lip of hide at the town boundary.
 for(let k=-31;k<=31;k++){
  const x=k*1.08,y=edge(x)-.48,z=roof(x,y)-.79,dydx=(edge(x+.22)-edge(x-.22))/.44;
  const a=Math.atan(dydx),h=1.24+.48*sin(.5*x)+.15*R.gauss(),w=1.08*hypot(1,dydx);
  g.push(Geo.trs([x,y,z],[0,R.gauss()*.057,a]));
  g.box(0,-.16,-.44,w*1.05,.83,1.15,{taper:.86});
  if(R()>.17){
   bay(g,w,h,.55,{seg:4,col:true,back:false});g.box(0,-.45,.4*h,w,.48,h);
   if(k%4===1||k%4===-2)g.box(.41*w,.132,.22,.34,.65,h*1.66,{taper:.62});
  }
  g.pop();
  for(let j=0;j<13;j++){
   const x1=x+R.gauss()*.81,y1=y+R.gauss()*.85,r=R.range(.044,.27);
   g.push(Geo.trs([x1,y1,roof(x1,y1)+R.range(-.1,.06)],[R(),R(),R()*PI]));
   g.box(0,0,0,r*1.62,r,r*1.1,{taper:.66});g.pop();
  }
 }
 g.push(Geo.trs([xw,yw,zw]));
 g.lathe([[1.34,-2],[1.09,-.43],[1.16,-.29],[1.16,-.22],[.93,-.21],[.95,0],[.01,0]],12);g.pop();
 sand.surf(363,102,(u,v)=>{
   const x=70*u-35,y=(2*v-1)*10,q=fbm(x*.42,y*.58,2.4,4);
   const level=.12+.52*q+.21*gauss(y-6,1.45)-.48*smooth(.78,1,hypot(x/35,y/10));
   return [x,y,roof(x,y)+level];
 });
 await toObject(sand,'Windrows of silt',{mats:[sediment]});
 await toObject(g,'Drowned arcade',{mats:[wall],sharp:38});
 const sentinel=link('Keeper',fresh(D.meshes.get('warden_a'),chalk));
 sentinel.scale=[s,s,s];sentinel.rotation_euler=[0,0,a];sentinel.location=[xw,yw,zw+1.72*s];
 const orb=[xw-1.86*sin(a)*s,yw+1.86*cos(a)*s,zw+7.34*s],b=new Geo();
 b.sphere(0,0,0,.15,24,14);
 const flame=material('Ember',N=>N.out(N.fog(N.emit(gold,46))));
 const fire=await toObject(b,'Last lamp',{mats:[flame]});fire.visible_shadow=false;fire.location=orb;
 light('POINT','Votive',orb,{color:gold,energy:21,size:.24,range:4.6,shadow:false});
 const haze=new Geo();haze.sphere(0,0,0,3.8,48,28);
 const dust=material('Scattering in silt',N=>{
   const q=N.pow(N.minus(1,N.facing(.48)),12);N.out(N.adds(N.glass0(),N.emit(gold,N.times(.038,q))));
 },{blend:true});
 const aureole=await toObject(haze,'Lamp mist',{mats:[dust]});aureole.visible_shadow=false;aureole.location=orb;
 return {houses:houses.length,towers:towers.length,orb};
}
export async function vessel(){
 const sub=link('vessel',D.meshes.get('vessel')),m=sub.data.materials;
 // Keep existing dark paint and lamp values while routing the light into this shot's fog.
 for(let i=0;i<m.length;i++){
  const nt=m[i].node_tree;
  for(const n of Array.from(nt.nodes))if(n.bl_idname==='ShaderNodeGroup'&&n.node_tree.name.startsWith('DeepFog'))n.node_tree=D.node_groups.get('DeepFog');
 }
 const lens=material('Searchlights',N=>N.out(N.fog(N.emit(warm,17)))),g=new Geo();
 for(const side of [-1,1])for(const h of [.486,-.333])g.sphere(side*(h>0?.36:.421),.96,h,.081,14,8);
 const globes=await toObject(g,'Reflectors',{mats:[lens]});globes.parent=sub;globes.visible_shadow=false;
 const pos=[-12,38,-8.85],hit=point(-4,1.21).slice(0,3);
 sub.location=pos;sub.rotation_euler=Vector(V.sub(hit,pos)).to_track_quat('Y','Z').to_euler();
 light('SPOT','Sounding light',[0,1.1,0],{to:[0,2.1,0],energy:29400,angle:25,size:.25,color:warm,range:49,blend:.78,shadow:false}).parent=sub;
 light('POINT','Cabin',[0,1.16,.12],{energy:18,size:.45,color:warm,range:2.5,shadow:false}).parent=sub;
 await beam('Cone',[0,1.1,0],[0,1,0],{len:20,r0:.44,r1:4.4,soft:2.1,fall:1.66,grain:.37,color:warm,strength:.18,parent:sub});
 return {pos,hit};
}

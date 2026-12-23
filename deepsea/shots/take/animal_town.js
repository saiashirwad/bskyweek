// The high water line is cut into a saddle of the whale. The first rings are keyed to match the avenue.
import {Geo,V,fbm,smooth,lerp,gauss,rng,toObject,TAU,clamp,dsl} from './core.js';
import {roof,bend,girth} from './whaleback.js';
import {keys} from './motion.js';
import {bay} from './ruins.js';
import {wide} from './rig.js';
const {dir,root}=params,{sin,cos,abs,max,min,hypot,sqrt,pow,PI}=Math;
await ba.session.open({path:dir+'/animal_well.blend'});
const sc=C.scene,obj=n=>D.objects.get(n),K=obj('Kingdom'),W=obj('Well | common axis'),S=K['units_per_carrier'],R=rng(8703);
const wall=D.materials.get('Drowned ashlar'),stone=D.materials.get('Marl'),inner=D.materials.get('Interior | buried rooms'),silt=D.materials.get('Silt | wet basalt');
const attach=async(g,n,mats=[wall],settings={})=>{const o=await toObject(g,n,{mats,...settings});o.parent=K;return o;};
// The two illuminated sentries already stand in the deep. Leave all the other piers populated too.
const names=Array.from({length:34},(_,i)=>'Warden '+String(i).padStart(3,'0')).filter(n=>!obj('Well | '+n));
const sentries=D.libraries.load(root+'/shots/well/scene.blend',{objects:names}).objects;
for(const o of sentries){
 if(!o)continue;
 sc.collection.objects.link(o);o.parent=W;o.name='Well | '+o.name.split('.')[0];o.data.materials.clear();o.data.materials.append(stone);
}
const lg=obj('Well | Lamp 019').data;lg.energy=21300/S/S;lg.shadow_soft_size=3/S;
const glow=obj('Well | rising gold');glow.location=[0,0,-384];glow.data.energy=1.42e6/S/S;glow.data.shadow_soft_size=16/S;glow.data.cutoff_distance=270/S;
// The well rises above the base of the opening. Set the light at the throat, just inside its carved rim.
const disk=obj('Beyond');disk.animation_data_clear();disk.location=[0,406.8,78];disk.scale=[.76,.76,.76];
const bed=(x,y)=>{
 const a=17-y/S,b=clamp(-x/S,-girth(a)*1.11,girth(a)*1.11);
 return (roof(a,b)-bend(a)-2.4)*S;
};
const radius=(x,y)=>hypot(x/382,(y-300)/979);
const bias=(x,y)=>.038*fbm(x*.019,y*.009,9,4)+.022*sin(.03*x+.017*y);
const level=(x,y)=>{
 const d=hypot(x,y-640),e=radius(x,y)+bias(x,y);
 const inner=8*fbm(x*.019,y*.023,8,4)+3*fbm(x*.091,y*.077,38,3);
 const grade=-7+inner-15*smooth(0,-225,y);
 const delta=min(0,bed(x,y)-11);
 const plane=lerp(grade,delta,smooth(.61,1,e));
 const rim=61+inner*.31-18*smooth(223,251,d)-92*smooth(237,329,d);
 return max(plane,lerp(-200,rim,smooth(184,214,d))-(1-smooth(340,438,y))*62);
};
const skin=new Geo();
skin.surf(258,140,(u,v)=>{
 const t=u*TAU,c=cos(t),s=sin(t),a=(c/382)**2+(s/979)**2,b=340*s/(979*979);
 const r=lerp(174,(-b+sqrt(b*b+(1.17-(340/979)**2)*a))/a,v);
 const x=r*c,y=640+r*s;
 return [x,y,level(x,y)-16*smooth(.95,1.07,radius(x,y)),x,y,0,0];
},{wrapU:true,flip:true});
await attach(skin,'Saddle | mantle',[silt??wall]);
// Preserve the avenue mesh in full at the first join. Only its outermost ground then falls away.
for(const n of ['Seabed','Road | lee bank']){
 const o=obj(n),m=o.data,p=new Float32Array(3*m.vertices.length);m.vertices.foreach_get('co',p);
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1];
  if(abs(x)<172&&y>-155&&y<425)continue;
  const w=max(smooth(172,321,abs(x)),smooth(-155,-543,y),smooth(427,496,y));
  p[i+2]=lerp(p[i+2],level(x,y)-13,w);
 }
 o.shape_key_add({name:'Avenue'});const shape=o.shape_key_add({name:'Shore',from_mix:false});shape.data.foreach_set('co',p);m.update();
 keys(m.shape_keys,'key_blocks["Shore"].value',[[325,0],[389,1]]);
}
// Escarpment follows the real lip, continuing the cliff with bands of masonry and half-buried galleries.
const ring=new Geo(),arches=new Geo(),villa=new Geo(),shards=new Geo();
for(let i=0;i<112;i++){
 const a=TAU*i/112,x=227*cos(a),y=640+227*sin(a);
 if(y<456||R()<.11)continue;
 const z=level(x,y);
 ring.push(Geo.trs([x,y,z],[0,0,a-PI/2]));
 const h=R.range(1,6);
 ring.box(0,0,-6+h*.5,12.6,15,14+h,{taper:.9});
 ring.box(0,0,h+1,12.6,18,2.1);
 if(i%7===2)ring.box(0,0,h+5,6,12,13,{taper:.48});
 ring.pop();
 if(i%14>9||R()<.12)continue;
 arches.push(Geo.trs([x,y,z+1.5],[0,0,a-PI/2]));
 bay(arches,12.75,12.5,3.65,{seg:6,col:false,back:false});arches.pop();
}
await attach(ring,'Great cistern | breastwork',[stone],{sharp:38});
await attach(arches,'Great cistern | ambulatory',[wall],{sharp:40});
// Walkable wards, crossed by service streets. A broken door or lintel in each room.
const terrain=(x,y)=>max(level(x,y),-3+smooth(55,200,abs(x))*19-44*max(smooth(160,295,abs(x)),smooth(415,470,y),smooth(-105,-205,y)));
const ward=[[-160,910,95],[156,890,139],[207,807,69],[242,576,109],[259,490,71],[174,360,168],[214,317,98],[114,-64,82],[165,-72,52],[206,-211,48],[-187,833,72],[-224,784,59],[-229,498,67],[-230,-166,45],[-128,-238,52],[22,1034,77],[78,1000,51],[75,-369,47],[-61,-405,35]];
let count=0;
for(let j=-8;j<=8;j++)for(let i=-16;i<=29;i++){
 const x=35*j+8*sin(i*.27)+5*sin(i*.82)+R.gauss()*2,y=i*36+8*sin(.88*j)+R.gauss()*3,d=hypot(x,y-640);
 if(radius(x,y)>.89+R.range(-.02,.035)||d<254||abs(x)<78&&y>-161&&y<452||abs(x)<155&&y<-55&&y>-263||y< -2&&y>-120&&abs(x)<183||R()<(y<0?.38:.081))continue;
 if(ward.some(([a,b,h])=>hypot(a-x,b-y)<22+h*.11))continue;
 const z=terrain(x,y),w=R.range(24,34),l=R.range(22,34),f=R.range(.43,1.25),a=.11*cos(i*.27)+R.gauss()*.034;
 const h=(x<0&&y<435?R.range(5,21):R.range(12,53))*f;
 villa.push(Geo.trs([x,y,z],[0,0,a]));villa.mat=1;villa.box(0,0,-19,w,l,38);villa.mat=0;
 for(let side=0;side<4;side++){
  villa.push(Geo.trs([0,0,0],[0,0,PI*.5*side]));
  const n=R.int(5,8),width=(side%2?l:w)/n,depth=(side%2?w:l)*.5;
  const door=R.int(0,n),slope=R.range(-.85,.85),r=R.range(.43,1.22);
  for(let k=0;k<n;k++){
   const u=(k+.5)/n-.5,H=max(.4,(k===door?.06:r+slope*u+R.gauss()*.136)*h);
   villa.box(u*n*width,depth,.5*H-8,width+.25,3.1,16+H,{taper:.95});
   if(H>15&&R()<.35)villa.box(u*n*width,depth+1,H*.4,2.9,6,H*1.13,{taper:.48});
  }
  villa.pop();
 }
 villa.pop();count++;
 for(let j=0;j<9;j++){
  const a=x+R.gauss()*19,b=y+R.gauss()*19,k=R.range(.9,4.5);
  shards.push(Geo.trs([a,b,terrain(a,b)+k*.39],[R(),R(),R()*PI]));shards.box(0,0,0,1.72*k,k,k*.9,{taper:.75});shards.pop();
 }
}
await attach(villa,'Outer wards | exposed rooms',[wall,inner],{smooth:false});
await attach(shards,'Outer wards | fallen stone',[stone],{smooth:false});
const towers=new Geo();
for(const [x,y,h] of ward){
 const a=R()*TAU,z=terrain(x,y),r=R.range(9,15)+.067*h,n=R.int(7,11);
 towers.push(Geo.trs([x,y,z],[.037*R.gauss(),.085*R.gauss(),a]));
 for(let i=0;i<n;i++){
  const u=i*TAU/n,w=r*TAU/n,H=h*(.91+.09*R.gauss()-.46*max(0,cos(u-a)));
  towers.push(Geo.trs([r*cos(u),r*sin(u),-31],[.138*r/h,0,u-PI/2]));
  towers.box(0,0,(H+31)*.5,w*1.1,7,H+31,{taper:.91});
  towers.box(-w*.46,2,H*.38+10,w*.36,14,.88*H+32,{taper:.34});
  for(let j=13;j<H-15;j+=18){
   if(R()<.26)continue;
   towers.push(Geo.trs([0,4,31+j]));bay(towers,w*.93,14,5,{seg:5,col:false,back:false});towers.pop();
  }
  towers.pop();
 }
 towers.pop();
}
await attach(towers,'Outer wards | broken keeps',[stone],{sharp:32});
const report=wide();sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_town.blend'});
return {count,report,validation:await ba.scene.validate({})};

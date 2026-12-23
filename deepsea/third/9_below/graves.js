import bpy from 'bpy';
import {Geo,material,toObject,rng,TAU,noise3,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
import {light} from 'sea.js';
import {sand,rise,arch,xyz,axis,travel} from 'floor.js';
const {sin,cos,abs,PI,max,min,pow,sqrt,hypot}=Math;
const C=bpy.context,D=bpy.data;
const field=[
 [-3770,-165,2.31,-.394],
 [3650,-814,1.187,PI+.383],
 [477,-1652,.329,.15]
];
const key=(o,path,index,rows)=>keys(o,path,rows,{index});
function jaw(t,side){
 const flare=1+.179*sin(PI*t)-1.014*t*t;
 return [1084+50*t-35*sin(PI*t)+side*57*flare,side*243*flare+24*sin(PI*t)];
}
// Resting intersections with the sediment, in the same coordinates as
// the plain. The shallow deposits drain away as the jaws topple.
export const feet=field.slice(0,2).flatMap(([s,d,size,a])=>[-1,1].map(side=>{
 const [x,y]=jaw(.134,side);
 return [s+size*(x*cos(a)-y*sin(a)),d+size*(-x*sin(a)-y*cos(a)),size];
}));
function stone(name,tint,depth,p){
 return material(name,N=>{
  const P=N.coord(),n=N.geom('Normal'),z=N.sep(n)[2];
  const chip=N.noise(P,.016,5,.64,.37).fac,salt=N.noise(P,.108,4,.59,.27).fac;
  const grain=N.times(N.map(salt,.21,.74,.57,1.28),N.map(chip,.21,.73,.59,1.36));
  const base=N.vmath('SCALE',tint,undefined,grain);
  const haze=N.vmath('SCALE',[.006,.019,.023],undefined,N.times(depth,N.map(z,-.71,.97,.66,1.17)));
  const lit=N.add('ShaderNodeBsdfDiffuse',{}, {Color:base,Normal:N.bump(N.plus(salt,chip),.51,1.7),Roughness:.97}).outputs[0];
  const edge=N.map(N.abs(N.vmath('DOT_PRODUCT',n,N.geom('Incoming'))),.548,.023,0,1,'SMOOTHSTEP');
  const ray=N.vmath('NORMALIZE',N.vmath('SUBTRACT',[155,193,220],N.geom()));
  const gild=N.map(N.vmath('DOT_PRODUCT',n,ray),.39,.93,0,1,'SMOOTHSTEP');
  const intensity=N.times(edge,N.times(gild,N.times(grain,p.rim??.263)));
  const amber=N.vmath('SCALE',[1,.489,.134],undefined,intensity);
  N.out(N.adds(N.emit(N.vmath('ADD',amber,haze)),lit));
 });
}
// Each pair starts below the sediment. The tangent at the foot points
// 10 degrees outward. At the free tip it has swung 70 degrees inward.
function tusk(x,y,h,side,angle,lean,stop){
 return u=>{
  const t=u*stop;
  const r=h*(.174*t-.518*t**3+.078*t**5);
  const z=h*(t+.017*t*t-.114*t**5);
  return [x+h*lean*t*t+sin(angle)*z,y+side*r,z-25];
 };
}
function bow(g,point,width,stop=1,flatten=1){
 const pts=Array.from({length:39},(_,k)=>point(k/38));
 g.tube(pts,t=>width*(1-.768*pow(t*stop,1.273)+.048*sin(32*t)+.041*sin(9*t)),12,{flat:flatten});
}
function frame(index,main,distant,tip,R){
 let highest=0;
 for(let i=0;i<14;i++){
  const frac=i/13,scale=.233+.767*gauss(frac-.5,.366);
  const h=448*scale*R.range(.88,1.12),x=-1192+frac*2074+R.range(-20,20);
  highest=max(highest,h);
  let angle=0;
  for(const side of [-1,1]){
   const near=index===1?side===1:side===-1;
   const y=side*(h*.277+6)+14*sin(.005*x);
   const bend=R.range(-6,6)*PI/180;
   angle=side===-1?bend:.87*angle+.13*bend;
   const broken=near?[0,3,10,12].includes(i):[1,9,11].includes(i);
   const stop=broken?R.range(.39,.618):1;
   const lean=.046+.312*(frac-.5);
   const point=tusk(x,y,h,side,angle,lean,stop);
   const g=index===0&&near&&i===7?tip:near?main:distant;
   bow(g,point,h/28,stop,.893);
  }
 }
 // The mandibles are the last thing still standing above the plain.
 if(index<2)for(const side of [-1,1]){
  const h=highest*1.6;
  const path=t=>[...jaw(t,side),h*(t-.081*t**5)-72];
  bow(main,path,h*.053,1,.859);
 }
 for(let j=0;j<2;j++){
  const m=index===1?1:-1;
  bow(main,t=>[-689+1238*j+339*t,m*(146+86*sin(t*PI)),11+26*sin(t*PI)-33*t],15,1,.87);
 }
 for(let k=0;k<38;k++){
  const x=-1131+55*k;
  main.push(Geo.trs([x,24*sin(x*.007),-25+18*sin(x*.008)],[0,.14,0],[26,41,24]));
  main.sphere(0,0,0,1,12,6);main.pop();
 }
}
// Keep the root of each arch on the local slope as it rolls onto its side.
// Every pose is absolute, so the last frame is independent of render order.
async function wreck(index,near,far){
 const R=rng(95831+index),[s,d,size,a]=field[index];
 const b=new Geo(),f=new Geo(),tip=new Geo();
 frame(index,b,f,tip,R);
 for(const [mesh,label,mat] of [[b,'Buried leviathan',near],[f,'Far arc',far],[tip,'Falling arch',near]]){
  if(!mesh.n)continue;
  const side=Math.sign(s),roots=[];
  for(let i=0;i<mesh.p.length;i+=3){
   const x=mesh.p[i],y=mesh.p[i+1],z=mesh.p[i+2];
   const v=j=>1.94*noise3(x*.084,y*.083,z*.072+3*j)+3.2*noise3(x*.029,y*.022,z*.031+j*7);
   const S=s+size*(x*cos(a)-y*sin(a)+v(0)),T=d+size*(-x*sin(a)-y*cos(a)+v(1));
   const h=(z+v(2))*size,base=sand(S,T);
   roots.push([S,T,h]);
   const p=xyz(S,T,base+h);
   for(let j=0;j<3;j++)mesh.p[i+j]=p[j];
  }
  const ob=await toObject(mesh,label+' '+index,{mats:[mat],sharp:49});
  ob.shape_key_add({name:'Buried'});
  for(let j=2;j<travel.length;j++){
   const [f,k]=travel[j],slide=smooth(163,338,f)**1.41;
   const pitch=mesh===tip?1.64*smooth(183,270,f):[1.362,1.18,1.23][index]*slide;
   const ds=side*slide*[618,535,378][index],dd=slide*(index===0?498:307);
   const sink=smooth(177,278,f)*269+slide*[329,196,233][index];
   const co=new Float32Array(mesh.p.length);
   for(let i=0;i<roots.length;i++){
    const [S,T,h]=roots[i];
    const X=S+ds+sin(pitch)*h*(mesh===tip?.91:side*.63),Y=T+dd+sin(pitch)*h*.74;
    const v=rise(X,Y)*k;
    const z=sand(X,Y)+cos(pitch)*h+1910*v-sink;
    const P=xyz(X,Y,z);P[0]+=205*v;P[1]+=87*v;
    co.set(P,i*3);
   }
   const name='Heel '+f,pose=ob.shape_key_add({name,from_mix:false});
   pose.data.foreach_set('co',co);
   const rows=[[travel[j-1][0],0],[f,1]];
   if(j<travel.length-1)rows.push([travel[j+1][0],0]);
   keys(ob.data.shape_keys,'key_blocks["'+name+'"].value',rows,{ease:'LINEAR'});
  }
 }
}
async function city(ruin){
 const g=new Geo(),R=rng(126391),slide=[];
 for(const [index,[s,d,scale,a]] of field.entries()){
  const side=index===1?1:-1;
  for(let j=0;j<33;j++){
   const root=R.range(-1130,1231),bank=side*R.range(126,1001),tower=R.range(.37,.988);
   for(let k=0;k<10;k++){
    const x=root+R.gauss()*99,y=bank+R.gauss()*101;
    const S=s+(x*cos(a)-y*sin(a))*scale,D=d-(x*sin(a)+y*cos(a))*scale;
    const H=tower*R.range(12,61)*scale*(k===1?1.47:1),r=R.range(3.6,8)*scale;
    const z=sand(S,D)-R.range(0,.27)*H;
    const p=xyz(S,D,z),spin=R.range(-.43,.43)+(R()<.38?R.pick([1.32,-1.31]):0);
    const start=g.n;
    g.push(Geo.trs(p,[R.range(-.23,.23),spin,R()*PI],[1,1,1]));
    if(k%3)g.box(0,0,H*.37,r*1.73,r*1.62,H*1.16,{taper:.77});
    else g.lathe([[r,-r],[r,H*.39],[r*.74,H*.49],[r*.74,H*.78],[r,H*.86],[r*.89,H]],7);
    if(k%3===0)for(let m=0;m<3;m++)g.box(.67*r*cos(m*2),.67*r*sin(m*2),H,r*.51,r*.51,H*R.range(.07,.42));
    g.pop();
    const drift=R.range(79,579),fall=R.range(201,501),rotation=R.range(-1.82,1.75);
    for(let i=start*3;i<g.p.length;i+=3){
     const Y=g.p[i+1]-p[1],Z=g.p[i+2]-p[2];
     slide.push(g.p[i]+drift*.54,p[1]+cos(rotation)*Y-sin(rotation)*Z+side*drift,p[2]+sin(rotation)*Y+cos(rotation)*Z-fall);
    }
   }
  }
 }
 const o=await toObject(g,'The fallen districts',{mats:[ruin],sharp:36});
 arch(o,g.p);
 const slip=o.shape_key_add({name:'Sliding away',from_mix:false});
 slip.data.foreach_set('co',new Float32Array(slide));
 keys(o.data.shape_keys,'key_blocks["Sliding away"].value',[[1,0],[173,0],[215,.114],[261,.388],[312,1]]);
}
export async function graves(p){
 const hue=[.062,.069,.059],near=stone('Old stone',hue,.207,p),far=stone('Old stone in water',hue,.382,p);
 const ruin=stone('A thousand doorways',[.086,.091,.078],.434,{rim:.037});
 for(let i=0;i<field.length;i++)await wreck(i,near,far);
 await city(ruin);
 await landslide(ruin);
 D.objects.get('Black current').visible_shadow=false;
 const sky=light('SUN','Silt skylight',[-1800,850,971],{to:[0,0,0],energy:1.87,color:[.54,.713,.811],size:.052,shadow:true});
 keys(sky.data,'energy',[[1,1.87],[165,1.87],[222,1.41],[257,.56],[312,.24]]);
 const l=light('POINT','The reflected city',[19,221,-498],{color:[1,.574,.243],energy:p.flux??3.1e7,shadow:true,size:210,range:8300});
 keys(l.data,'energy',[[1,l.data.energy],[158,l.data.energy],[212,l.data.energy*.62],[257,l.data.energy*.12],[312,l.data.energy*.024]]);
}
// Debris rolls independently of the wrecks. All trajectories are absolute
// and each tumble is tied to the local steepness of the same rising shelf.
async function landslide(ruin){
 const R=rng(4325),parts=[];
 for(let j=0;j<5;j++){
  const h=new Geo();
  const H=R.range(28,72),r=R.range(8,16);
  h.lathe([[r,-H*.48],[r,-H*.28],[r*.83,-H*.25],[r*.77,H*.23],[r*.91,H*.29],[r*.91,H*.32],[r*.75,H*.33],[r*.74,H*.42]],9);
  for(let k=0;k<6;k++){
   const a=TAU*k/6;
   h.box(.59*r*cos(a),.59*r*sin(a),H*.39,.53*r,.49*r,H*R.range(.21,.51));
  }
  const o=await toObject(h,'Fallen house '+j,{mats:[ruin],sharp:35});
  parts.push([o,H,r]);
 }
 for(let j=0;j<72;j++){
  const [o,H,r]=parts[j<5?j:R.int(0,4)],body=j<5?o:o.copy();
  if(j>=5){C.scene.collection.objects.link(body);body.animation_data_clear();}
  const side=j<51?-1:1;
  const sc=side<0?R.range(.89,1.63):R.range(.57,1.05);
  const start=R.int(177,239),phase=R.range(.1,.41);
  const duration=R.int(96,155);
  const S=side<0?R.range(-4050,-1760):R.range(2030,3490);
  const T=side<0?R.range(249,1448):R.range(-860,-116);
  const az=R.range(.68,1.37),length=R.range(305,1250);
  const ori=R.range(-.39,.39),spin=R.range(.78,1.41),dive=R.range(0,1);
  body.scale=[sc,sc,sc];body.rotation_euler=[ori,phase,axis+az*.33];
  const rows=[];
  for(let f=1;f<=327;f+=6){
   let m=1;
   while(m<travel.length-1&&travel[m][0]<f)m++;
   const [f0,k0]=travel[m-1],[f1,k1]=travel[m];
   const k=k0+(k1-k0)*(f-f0)/(f1-f0);
   const fall=smooth(start,start+duration,f);
   const s=S+side*length*fall,d=T+sin(az)*length*fall*.57;
   const a=phase+spin*fall*7.2*side;
   const lift=rise(s,d)*k;
   const skid=H*.38*sc*abs(cos(a))+r*sc*abs(sin(a));
   const sink=smooth(193,254,f)*(104+44*dive);
   const z=sand(s,d)+1910*lift+skid-8*sc+51*sin(fall*9)**2-sink;
   const p=xyz(s,d,z);p[0]+=205*lift;p[1]+=87*lift;
   rows.push([f,p,a]);
  }
  for(let i=0;i<3;i++)key(body,'location',i,rows.map(([f,p])=>[f,p[i]]));
  key(body,'rotation_euler',1,rows.map(([f,p,a])=>[f,a]));
 }
}

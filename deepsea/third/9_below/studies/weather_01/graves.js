import bpy from 'bpy';
import {Geo,material,toObject,rng,V,TAU,noise3,fbm,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
import {light} from 'sea.js';
import {sand,rise,arch,xyz,axis,travel} from 'floor.js';
const {sin,cos,abs,PI,max,min,pow,sqrt,hypot}=Math;
const C=bpy.context,D=bpy.data;
const field=[
 [-3520,357,2.07,.279],
 [2830,-729,1.023,PI-.09],
 [395,-1521,.339,-.091]
];
const key=(o,path,index,rows)=>keys(o,path,rows,{index});
function patina(name,tint,value,fog=0){
 return material(name,N=>{
  const P=N.coord(),n=N.geom('Normal'),z=N.sep(n)[2];
  const chip=N.noise(P,.014,5,.69,.37).fac,salt=N.noise(P,.088,4,.63,.27).fac;
  const streak=N.noise(N.vmath('MULTIPLY',P,[.071,.056,.009]),1,4,.61,.5).fac;
  const up=N.map(N.plus(z,N.times(.5,chip)),.49,1.07,.07,.86,'SMOOTHSTEP');
  const grain=N.times(N.map(salt,.2,.77,.56,1.19),N.map(chip,.21,.73,.46,1.23));
  const hue=N.mixc(N.map(streak,.23,.75),[.159,.108,.072],tint);
  const base=N.vmath('SCALE',N.mixc(up,hue,[.299,.323,.267]),undefined,N.times(value,grain));
  const amb=N.vmath('SCALE',[.035,.064,.078],undefined,N.times(value,N.times(grain,N.map(z,-.67,.97,.084,.842))));
  const distance=N.add('ShaderNodeCameraData').outputs.get('View Distance');
  const haze=N.vmath('SCALE',[.014,.034,.044],undefined,N.plus(fog,N.map(distance,9880,13530,.035,.67)));
  const lit=N.add('ShaderNodeBsdfDiffuse',{}, {Color:base,Normal:N.bump(N.plus(salt,streak),.71,3.3),Roughness:.97}).outputs[0];
  const edge=N.map(N.abs(N.vmath('DOT_PRODUCT',n,N.geom('Incoming'))),.71,.017,0,1,'SMOOTHSTEP');
  const exposure=N.times(N.map(z,-.3,.63,.29,.95),N.map(streak,.23,.72,.04,1.08));
  const wet=N.vmath('SCALE',[.21,.207,.15],undefined,N.times(edge,N.times(exposure,value)));
  N.out(N.adds(N.emit(N.vmath('ADD',wet,N.vmath('ADD',amb,haze))),lit));
 });
}
function ball(g,p,s,rot=[0,0,0]){
 g.push(Geo.trs(p,rot,s));g.sphere(0,0,0,1,12,8);g.pop();
}
function beam(g,n,fn,r,w=1){
 const pts=Array.from({length:n+1},(_,k)=>fn(k/n));
 g.tube(pts,r,10,{flat:w});
}
function frame(x){
 return [x,46*sin(.0043*x)+79*sin(.007*x)*smooth(455,1543,x),253+33*sin(.007*x)+9*cos(.011*x)-215*smooth(264,791,x)-285*smooth(-530,-1034,x)+76*gauss(x-1103,273)-122*smooth(1190,1477,x)];
}
function bones(index,b,far,falling,weed,R){
 // The calvarium alone protrudes through the sediment.
 for(let side of [-1,1]){
  beam(b,22,t=>[-716-475*t,side*(142+67*sin(PI*t)-135*t),-63-146*t+36*sin(PI*t)],u=>54-18*u,1.18);
  beam(b,17,t=>[-639-188*t,side*(74-73*t),58+81*sin(t*PI)-91*t],t=>34-13*t);
 }
 const broken=new Set(index===0?[1,4,8,13,15,17]:[0,3,6,9,14,18]);
 for(let i=0;i<19;i++){
  const a=i/18,x=-631+76*i+R.range(-21,21),[,y,z]=frame(x);
  for(const side of [-1,1]){
   const wide=329*(.91+.15*sin(a*PI)-.38*a*a)+R.gauss()*19;
   const lean=5+139*a+R.gauss()*39;
   const front=index===1?side>0:side<0;
   const cut=front?broken.has(i):R()<.35;
   const lie=front&&(i===4||i===13);
   const tip=cut&&!lie?R.range(.125,.56):1;
   const crown=R.range(29,96)+(front?0:27),skew=R.range(-41,14);
   const point=u=>{
    const e=u*tip;
    if(lie)return [x+e*368-195,y+side*wide*(.83+.54*sin(e*PI)),81+74*sin(PI*e)-43*e];
    const arc=front?2.68:2.137+.28*sin(x*.072);
    return [x+lean*e**2.38+skew*sin(e*PI),y+side*wide*(.053+1.051*sin(arc*e)),z+crown*sin(e*PI*1.33)-497*(1-cos(e*1.54))];
   };
   const o=index===0&&side<0&&i===10?falling:front?b:far;
   const width=R.range(8.7,13.4)*(front?1:.834);
   beam(o,26,point,u=>width*(1.21-.76*u*tip+.14*cos(PI*u*2)+.056*sin(u*18)),.907);
   if(!lie)ball(o,point(.02),[17,14,17]);
   if(o!==b||cut)continue;
   for(let j=0;j<6;j++){
    const [A,B,H]=point(R.range(.22,.54)),l=R.range(24,192);
    if(H<68)continue;
    const q=R();
    beam(weed,8,t=>[A+14*sin(q*18+t*3)*t,B+12*t,H-t*l],t=>R.range(.8,3.8)*(1-t*.84),.55);
   }
  }
 }
 // Interlocking plates run under the sand and rise again farther down the spine.
 beam(b,72,u=>frame(-661+2260*u),u=>21-13*u);
 for(let k=0;k<48;k++){
  const x=-647+k*46,t=smooth(261,1560,x),s=1-.54*t,[,y,z]=frame(x);
  ball(b,[x,y,z],[24*s,42*s,28*s]);
  if(R()>.22)beam(b,5,u=>[x+31*u,y,z+u*R.range(33,57)*s],u=>(17-9*u)*s);
 }
}
function deadCity(g,R,index){
 // Groups of dwellings weigh down the spine. The rest have spilled off it.
 for(let j=0;j<26;j++){
  const top=j<12;
  const x0=top?-565+88*j:R.range(-998,1010);
  const y0=top?frame(x0)[1]+R.range(-48,38):R.pick([-1,1])*R.range(236,419);
  const q=R.range(.41,1.03);
  for(let i=0;i<10;i++){
   const x=x0+R.gauss()*(top?48:107),y=y0+R.gauss()*(top?37:72);
   const z=top?frame(x)[2]+17-min(92,.0019*y*y):R.range(39,78);
   const r=R.range(5,12.4),H=q*R.range(18,90)*(i===1?1.78:1);
   const a=R.range(-.32,.31)+(top?0:R.pick([1.16,-1.02,.16,.24]));
   g.push(Geo.trs([x,y,z],[R.range(-.26,.28),a,R()*PI]));
   if(R()<.62){
    const sides=R.int(5,8);
    g.lathe([[r,-19],[r,H*.31],[r*.88,H*.62],[r,H*.66],[r,H*.76],[r*.78,H*.82],[r*.78,H]],sides,{mod:(a,v)=>v<.75?1:1+.184*sin(a*2.2)});
    for(let side=0;side<3;side++)g.box(r*cos(side*2)*.57,r*sin(side*2)*.57,H,r*.57,r*.58,R.range(.1,.49)*H);
   }else g.box(0,0,H*.41,r*1.7,r*1.61,H*1.09,{taper:.74});
   g.pop();
  }
 }
}
async function wreck(index,ivory,ruin,weed,lee){
 const R=rng(35678+index*29),[s,d,scale,a]=field[index],b=new Geo(),broken=new Geo(),towers=new Geo(),plants=new Geo();
 const far=new Geo();
 bones(index,b,far,broken,plants,R);deadCity(towers,R,index);
 const anchor=D.objects.new('Resting place '+index,null);C.scene.collection.objects.link(anchor);
 anchor.scale=[scale,scale,scale];anchor.rotation_euler=[0,0,axis+a];
 for(const [mesh,n,mat] of [[b,'Skeleton',ivory],[far,'Far side',lee],[broken,'Loose rib',ivory],[towers,'Vanished district',ruin],[plants,'Sway',weed]]){
  if(mesh.n===0)continue;
  for(let i=0;i<mesh.p.length;i+=3){
   const x=mesh.p[i],y=mesh.p[i+1],z=mesh.p[i+2];
   const amount=mesh===towers?2.1:3.4;
   for(let j=0;j<3;j++)mesh.p[i+j]+=noise3(x*.043,y*.043,z*.043+3*j)*amount;
  }
  const o=await toObject(mesh,n+' '+index,{mats:[mat],sharp:41});
  o.parent=anchor;
  if(mesh===broken){
   const pivot=[180,-279,0],co=new Float32Array(mesh.p);
   for(let i=0;i<co.length;i++)co[i]-=pivot[i%3];
   o.data.vertices.foreach_set('co',co);o.data.update();o.location=pivot;
   key(o,'rotation_euler',1,[[1,0],[196,0],[218,.28],[245,1.11],[274,1.67],[312,1.85]]);
   key(o,'location',2,[[1,0],[205,0],[245,-19],[275,-122],[312,-338]]);
   key(o,'location',1,[[1,-279],[204,-279],[246,-394],[312,-608]]);
  }
 }
 const side=Math.sign(s),z=sand(s,d)-[182,67,36][index];
 const pos=travel.map(([f,k])=>{
  const slide=smooth(164,337,f)**1.56;
  const X=s+side*slide*[658,760,428][index],Y=d+slide*(index===0?459:-382);
  const v=rise(X,Y),h=z+1910*v*k-[199,291,297][index]*slide;
  const p=xyz(X,Y,h);p[0]+=205*v*k;p[1]+=87*v*k;
  return [f,p];
 });
 for(let i=0;i<3;i++)key(anchor,'location',i,pos.map(([f,p])=>[f,p[i]]));
 key(anchor,'rotation_euler',0,travel.map(([f,k])=>[f,[.22,.04,-.162][index]*k]));
 key(anchor,'rotation_euler',1,travel.map(([f,k])=>[f,.018-k*[.355,.19,.04][index]]));
 key(anchor,'rotation_euler',2,travel.map(([f,k])=>[f,axis+a+side*.063*k]));
 return anchor;
}
export async function graves(p){
 const ivory=patina('Salt in the bone',[.231,.255,.186],p.stone??.415,.057),ruin=patina('Cast stone',[.232,.24,.192],.33);
 const lee=patina('Beyond the nave',[.231,.255,.186],.414,p.lee??.462);
 const weed=patina('Hanging moss',[.053,.08,.068],.12);
 for(let i=0;i<field.length;i++)await wreck(i,ivory,ruin,weed,lee);
 await landslide(ruin);
 D.objects.get('Black current').visible_shadow=false;
 const sky=light('SUN','Silt skylight',[-1800,850,971],{to:[0,0,0],energy:1.87,color:[.54,.713,.811],size:.052,shadow:true});
 keys(sky.data,'energy',[[1,1.87],[165,1.87],[222,1.41],[257,.56],[312,.24]]);
 const l=light('POINT','The reflected city',[19,221,-1175],{color:[1,.574,.243],energy:p.flux??6.5e7,shadow:true,size:55,range:8300});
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

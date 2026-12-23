import bpy from 'bpy';
import {Geo,material,toObject,rng,V,TAU,noise3,fbm,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
import {light} from 'sea.js';
import {sand,rise,arch,xyz,axis,travel} from 'floor.js';
const {sin,cos,abs,PI,max,min,pow,sqrt,hypot}=Math;
const C=bpy.context,D=bpy.data;
const field=[
 [-2210,623,.99,.24],
 [2730,-649,.59,PI+.061],
 [512,-1510,.259,-.14]
];
const key=(o,path,index,rows)=>keys(o,path,rows,{index});
function chalk(name,tint,energy){
 return material(name,N=>{
  const P=N.coord(),n=N.geom('Normal');
  const salt=N.noise(P,.036,4,.66,.27).fac;
  const chip=N.noise(P,.0054,3,.64,.33).fac;
  const sun=N.map(N.vmath('DOT_PRODUCT',n,[-.67,.37,.61]),-.48,.92,.07,1.42);
  const grain=N.times(N.map(salt,.2,.77,.48,1.29),N.map(chip,.21,.73,.48,1.23));
  const base=N.vmath('SCALE',tint,undefined,N.times(grain,N.map(N.sep(P)[2],0,300,.83,1.27)));
  const upper=N.map(N.sep(n)[2],-.39,1,.17,1);
  const occl=N.map(N.sep(P)[2],-12,192,.35,1);
  const ambient=N.times(N.plus(sun,N.times(.67,upper)),occl);
  const amb=N.vmath('SCALE',[.058,.093,.096],undefined,N.times(energy,N.times(grain,ambient)));
  const lit=N.add('ShaderNodeBsdfDiffuse',{}, {Color:base,Normal:N.bump(salt,.6,3.7),Roughness:.8}).outputs[0];
  N.out(N.adds(N.emit(amb),lit));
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
 const q=(x+435)/1260;
 return [x,29*sin(.003*x),336-218*q*q+23*sin(.006*x+.2)];
}
function skull(b,R){
 // Broad occiput, orbital buttresses and the two long, bowed mandibles.
 for(const j of [-1,1]){
  ball(b,[-595,75*j,167],[115,84,109],[0,-.14,.14*j]);
  // The broken orbit sits between the high rostrum and the low mandible.
  beam(b,23,t=>[-596+92*cos(TAU*t),j*(226+33*sin(TAU*t)),178+91*sin(TAU*t)],t=>24+10*sin(TAU*t),.81);
  beam(b,13,t=>[-511-122*t,j*(84+132*t),259+26*sin(PI*t)],u=>39-19*u);
  beam(b,19,u=>[-567-846*u,j*(102+141*sin(PI*(.84*u+.11))-132*u),241-164*u+26*sin(u*PI)],u=>47-32*u,.95);
  beam(b,23,u=>[-528-918*u,j*(84+194*sin(PI*(.74*u+.14))-146*u),96-52*u-45*sin(PI*u)],u=>42-21*u+13*cos(u*8),1.4);
  beam(b,13,u=>[-490-240*u,j*(169+65*sin(PI*u)),129-45*u-44*sin(PI*u)],u=>21+14*u);
  for(let k=0;k<12;k++){
   const u=k/14+.091;
   const x=-560-850*u;
   const y=j*(102+141*sin(PI*(.84*u+.11))-132*u);
   if(R()<.36)continue;
   beam(b,5,t=>[x+23*t,y+8*j*t,246-154*u+47*sin(PI*u)-103*t],t=>11-9*t);
  }
 }
 ball(b,[-746,0,202],[203,84,82],[0,-.18,0]);
 beam(b,18,u=>[-619-792*u,0,252-157*u+44*sin(u*PI)],u=>64-51*u);
}
function bones(index,b,falling,R){
 skull(b,R);
 // The rib heads lock into the dorsal spine. Not all the shafts survive.
 for(let i=0;i<16;i++){
  const a=i/15,x=-461+79*i+R.gauss()*5,[,y,z]=frame(x);
  for(const side of [-1,1]){
   const wide=335*(.91+.15*sin(a*PI)-.44*a*a)+R.gauss()*12;
   const lean=39+128*a+R.gauss()*16;
   const broken=R()<.17,tip=broken?R.range(.37,.74):1;
   const point=u=>{
    const e=u*tip;
    return [x+lean*e**1.78-13*sin(e*PI),y+side*wide*(.092+.923*sin(1.94*e)),z+19*sin(e*PI)-437*(1-cos(e*1.58))];
   };
   const o=index===0&&side<0&&i===9?falling:b;
   const width=R.range(20,27);
   beam(o,22,point,u=>width*(1.11-.46*u+.27*cos(PI*u*2)),.84);
   ball(o,point(.02),[35,33,31]);
   if(!broken&&R()<.34)beam(b,7,u=>[x+lean+74*u,side*wide*(.86-.29*u),12+45*sin(u*PI)],13);
  }
 }
 // Large, separately readable vertebrae dissolve into a half-buried tail.
 for(let k=0;k<37;k++){
  const x=-516+k*70,t=smooth(408,1960,x),a=frame(x),s=1-.66*t;
  const z=x<687?a[2]:151-153*smooth(698,1230,x)+49*sin(x*.0063);
  const y=a[1]+t*268;
  ball(b,[x,y,z],[37*s,61*s,56*s]);
  for(const side of [-1,1]){
   const h=R.range(49,88)*s;
   beam(b,3,u=>[x+18*u,y+u*side*h,z+22*s*sin(u*PI)],u=>(21-11*u)*s);
  }
  beam(b,4,u=>[x+26*u,y,z+u*78*s],u=>(23-10*u)*s);
 }
 // Bones of the flipper, splayed in the sand.
 for(let side of [-1,1]){
  const pts=[[-277,side*157,125],[-161,side*361,62],[11,side*505,22]];
  b.tube(pts,38,9);
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
   const t=i/5;
   const p=u=>[14+385*u-31*j*u,side*(488+u*(86+36*j)),13+18*sin(u*PI)];
   b.tube([p(t),p(t+.167)],(14-5*t),7);
  }
 }
}
function deadCity(g,R,index){
 // Tiered stone drums from the city, cracked above the arcade.
 for(let i=0;i<11;i++){
  const x=-395+85*i,y=frame(x)[1]+R.range(-33,39),z=frame(x)[2]+14;
  const w=R.range(29,59),H=R.range(73,159)+(i===3?158:0)+(i===8?96:0);
  if(i===6||i===9)continue;
  if(i===3||i===5)g.box(x+9,y+14,z+24,w*2.54,w*1.58,109);
  g.push(Geo.trs([x,y,z],[R.range(-.19,.29),R.range(-.28,.29)+(i===7?.72:0),.15]));
  g.lathe([[w,-34],[w,18],[.87*w,H*.63],[w,H*.64],[w,H*.72],[w*.77,H*.73],[w*.77,H*.91]],13);
  for(let j=0;j<13;j++){
   const a=TAU*j/13;
   g.push(Geo.trs([w*.68*cos(a),w*.68*sin(a),H*.831],[0,0,a]));
   g.box(0,0,0,w*.24,w*.3,H*R.range(.17,.59));
   g.pop();
  }
  g.pop();
 }
 for(let j=0;j<9;j++){
  const x=R.range(-775,906),y=R.pick([-1,1])*R.range(346,533),H=R.range(69,215),w=R.range(19,49);
  g.push(Geo.trs([x,y,17],[.15,R.range(1.23,1.72),R.range(-.4,.4)]));
  g.lathe([[w,0],[w,H*.1],[w*.86,H*.11],[w*.8,H*.84],[w,H*.86],[w,H]],11);
  g.pop();
 }
}
async function wreck(index,ivory,ruin){
 const R=rng(35678+index*29),[s,d,scale,a]=field[index],b=new Geo(),broken=new Geo(),towers=new Geo();
 bones(index,b,broken,R);deadCity(towers,R,index);
 const anchor=D.objects.new('Resting place '+index,null);C.scene.collection.objects.link(anchor);
 anchor.scale=[scale,scale,scale];anchor.rotation_euler=[0,0,axis+a];
 for(const [mesh,n,mat] of [[b,'Skeleton',ivory],[broken,'Loose rib',ivory],[towers,'Vanished district',ruin]]){
  if(mesh.n===0)continue;
  // Weather each bone in three dimensions, including the broken ends.
  for(let i=0;i<mesh.p.length;i+=3){
   const x=mesh.p[i],y=mesh.p[i+1],z=mesh.p[i+2];
   for(let j=0;j<3;j++)mesh.p[i+j]+=noise3(x*.036,y*.036,z*.036+3*j)*5;
  }
  const o=await toObject(mesh,n+' '+index,{mats:[mat],sharp:42});
  o.parent=anchor;
  if(mesh===broken){
   const pivot=[281,-282,0];
   const co=new Float32Array(mesh.p);
   for(let i=0;i<co.length;i++)co[i]-=pivot[i%3];
   o.data.vertices.foreach_set('co',co);o.data.update();o.location=pivot;
   key(o,'rotation_euler',1,[[1,0],[199,0],[218,.2],[245,.87],[274,1.56],[312,1.85]]);
   key(o,'location',2,[[1,0],[205,0],[245,-15],[275,-99],[312,-283]]);
   key(o,'location',1,[[1,-282],[204,-282],[246,-382],[312,-585]]);
  }
 }
 const side=Math.sign(s),z=sand(s,d)-[16,21,49][index];
 const pos=travel.map(([f,k])=>{
  const slide=smooth(164,337,f)**1.56;
  const X=s+side*slide*[625,780,428][index],Y=d+slide*(index===0?459:-382);
  const v=rise(X,Y),h=z+1910*v*k-[61,205,289][index]*slide;
  const p=xyz(X,Y,h);p[0]+=205*v*k;p[1]+=87*v*k;
  return [f,p];
 });
 for(let i=0;i<3;i++)key(anchor,'location',i,pos.map(([f,p])=>[f,p[i]]));
 key(anchor,'rotation_euler',0,travel.map(([f,k])=>[f,[.235,.153,-.162][index]*k]));
 key(anchor,'rotation_euler',1,travel.map(([f,k])=>[f,.018-k*[.441,.25,.04][index]]));
 key(anchor,'rotation_euler',2,travel.map(([f,k])=>[f,axis+a+side*.091*k]));
}
async function stones(rock){
 const g=new Geo(),R=rng(25117),drops=[];
 for(let j=0;j<314;j++){
  const s=R.range(-6480,6450),d=R.range(-2090,1810),size=R.range(9,73);
  for(let i=0;i<8;i++){
   const x=s+R.gauss()*size*2.8,y=d+R.gauss()*size*1.42;
   const w=Math.max(3,size*R()**3),z=sand(x,y)-w*.17;
   g.push(Geo.trs(xyz(x,y,z),[R()*.35,R()*.21,R()*PI],[w,w*R.range(.6,1.8),w*R.range(.4,.82)]));
   const k=g.n;g.sphere(0,0,0,1,6,4);g.pop();
   const drop=R.range(195,388);
   for(let j=k;j<g.n;j++)drops.push(g.p[j*3]+18,g.p[j*3+1]+76*Math.sign(x),g.p[j*3+2]-drop);
  }
 }
 const ob=await toObject(g,'Stones in the silt',{mats:[rock],smooth:false});
 arch(ob,g.p);
 const down=ob.shape_key_add({name:'Carried off',from_mix:false});
 down.data.foreach_set('co',new Float32Array(drops));
 keys(ob.data.shape_keys,'key_blocks["Carried off"].value',[[1,0],[161,0],[193,.04],[215,.38],[242,.83],[281,1],[312,1]]);
}
export async function graves(p){
 const ivory=chalk('Salt in the bone',[.938,.777,.52],1.17),ruin=chalk('Cast stone',[.41,.32,.182],.535);
 const rock=chalk('Basalt',[.11,.13,.14],.21);
 for(let i=0;i<field.length;i++)await wreck(i,ivory,ruin);
 await stones(rock);
 D.objects.get('Black current').visible_shadow=false;
 const sky=light('SUN','Silt skylight',[-1800,850,971],{to:[0,0,0],energy:1.87,color:[.54,.713,.811],size:.052,shadow:true});
 keys(sky.data,'energy',[[1,1.87],[165,1.87],[222,1.41],[257,.56],[312,.24]]);
 const l=light('POINT','The reflected city',[19,221,-1175],{color:[1,.574,.243],energy:p.flux??6.5e7,shadow:true,size:55,range:8300});
 keys(l.data,'energy',[[1,l.data.energy],[158,l.data.energy],[212,l.data.energy*.62],[257,l.data.energy*.12],[312,l.data.energy*.024]]);
}

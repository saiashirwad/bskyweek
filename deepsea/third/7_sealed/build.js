// Each apartment has a deep arch cut through the wall. The plug belongs
// to the room behind it. Its split exposes three stone beams set well inside the jamb.
import {Geo,TAU,V,noise3,rng,material,toObject,smooth,lerp} from 'core.js';
import {start,craft,deliver,silt,gold} from 'dark.js';
import {light} from 'sea.js';
import {seal} from './apartments.js';
await ba.session.open({path:params.dir+'/source.blend'});
const {cos,sin,PI,sqrt,abs,max,min}=Math,R=rng(3605);
let H=6.3;const Y=81,Z=-221,world=(x,y,z)=>[x,y+Y,z+Z];
const descent=t=>1-smooth(2.15,10.27,t);
function eye(t){
 const u=descent(t),v=smooth(0,14,t);
 const h=21.6*u+.32;
 return [world(-34+21*v,-40+20*v,h+1.05),world(3.25-1.45*v,0,h-.41)];
}
function aim(t){
 const u=1-smooth(2.72,9.62,t),v=smooth(0,12.8,t);
 return [world(10.5-7.95*v,-12+4.8*v,21.6*u+.72+.23*sin(t*.53)),
  world(-1.7*u-2.9*sin(.72*t+.14)*u,.15,21.6*u+.02)];
}
const sc=start({last:312,lens:32,eye,water:[.0038,.021,.028],density:.021,bloom:.89,exposure:-.08});
function rock(name,low,hi,brass=false){
 return material(name,N=>{
  const p=N.geom('Position'),crust=N.noise(p,.66,6,.65).fac,veins=N.noise(N.vmath('MULTIPLY',p,[1.8,1.8,5.4]),1.37,5,.67).fac;
  const n=N.noise(p,10,5,.65).fac;
  const q=N.map(N.plus(N.times(.55,crust),N.times(.45,veins)),.34,.68,.04,1);
  const up=N.map(N.sep(N.geom('Normal'))[2],.39,.91);
  const salt=N.times(up,N.map(crust,.24,.76,.33,.92));
  const tint=N.mixc(salt,N.mixc(q,low,hi),[.22,.21,.162]);
  const shell=N.bsdf({'Base Color':tint,Metallic:brass?.45:.04,Roughness:brass?.51:.84,'Specular IOR Level':.2,Normal:N.bump(N.plus(N.times(.6,n),N.times(.4,veins)),.39,.115)});
  N.out(N.fog(shell));
 });
}
const mats=[
 rock('Ledges | ancient shell',[.014,.023,.026],[.22,.26,.24]),
 rock('Seals | banded green slate',[.04,.054,.06],[.31,.29,.21]),
 rock('Ashlar | mortises',[.004,.007,.008],[.036,.06,.068]),
 rock('Household | bronze',[.03,.035,.031],[.39,.26,.11],true),
 material('Household | slit',N=>{
  const p=N.geom('Position'),q=N.noise(p,.48,4,.5).fac,sh=N.map(q,.25,.75,.45,1.2);
  const fade=N.map(N.noise(p,.092,3,.46).fac,.26,.74,.39,1.25);
  N.out(N.fog(N.emit([1,.445,.099],N.times(N.times(N.times(sh,fade),N.dat().a),params.fire??3.15))));
 }),
 rock('Colonies | red clay',[.018,.008,.004],[.34,.102,.047]),
 rock('Colonies | black fan',[.004,.011,.013],[.055,.094,.081]),
 rock('Lintel | old grooves',[.017,.012,.009],[.138,.071,.024]),
 material('Open fracture',N=>N.out(N.fog(N.bsdf({'Base Color':[.003,.0025,.0018],Roughness:.98,'Specular IOR Level':.03})))),
 rock('The drift',[.069,.076,.072],[.39,.38,.34]),
 rock('Seals | cleaved stone',[.012,.008,.006],[.152,.128,.086]),
 material('Seals | basalt beams',N=>{
  const grain=N.noise(N.geom('Position'),8,4,.57).fac;
  const shell=N.bsdf({'Base Color':N.mixc(grain,[.001,.0009,.0007],[.009,.006,.004]),Roughness:.94,'Specular IOR Level':.05,Normal:N.bump(grain,.33,.051)});
  N.out(N.fog(shell));
 }),
 material('The break | reflected light',N=>{
  const p=N.geom('Position'),grain=N.noise(p,4.6,4,.64).fac;
  const glow=N.times(N.dat().a,N.map(grain,.32,.74,.038,.73));
  const shell=N.bsdf({'Base Color':N.mixc(grain,[.006,.005,.004],[.077,.069,.051]),Roughness:.99,'Specular IOR Level':.077,Normal:N.bump(grain,.41,.072),
   'Emission Color':[1,.324,.056],'Emission Strength':glow});
  N.out(N.fog(shell));
 })
];
const g=new Geo(),j=new Geo();
function profile(g,x,z,prof,mat=0,flutes=0){
 g.mat=mat;g.push(Geo.trs([x,-.19,z]));
 g.lathe(prof,flutes?32:16,{mod:(a,t)=>flutes?1+.067*sin(a*flutes):1});g.pop();
}
function ledge(x,z,w){
 g.mat=2;g.box(x,.41,z-.16,w,1.62,.47);
 g.mat=0;g.box(x,-.42,z+.022,w-.035,1.24,.275,{taper:.98});g.box(x,-.39,z-.277,w-.028,.86,.157);
 g.mat=3;g.box(x,-.78,z-.18,w-.044,.14,.041);
}
function hook(x,z){
 j.mat=3;j.tube([[x,-.15,z],[x,-.46,z-.1],[x,-.55,z-.27],[x,-.65,z-.38],[x,-.75,z-.335],[x,-.76,z-.24]],.034,7);
 j.sphere(x,-.28,z,.085,8,5);
}
function bowl(x,z,s){
 j.mat=R.pick([5,3,2]);j.push(Geo.trs([x,-.68,z],[0,.07*R.gauss(),0],s));
 j.lathe([[0,0],[.17,0],[.17,.045],[.135,.062],[.275,.135],[.35,.265],[.36,.31],[.325,.315],[.29,.225],[.17,.12],[.001,.112]],18);j.pop();
}
function arch(g,r,h,depth,y,lo=0,hi=PI,mat=0){
 g.mat=mat;
 const arc=(rr,v,Y)=>[rr*cos(v),Y,h+rr*sin(v)];
 const steps=max(3,Math.ceil((hi-lo)*10));
 for(let i=0;i<depth.length-1;i++){
  const [a,b]=depth[i],[c,d]=depth[i+1];
  g.surf(steps,1,(u,v)=>arc(r+lerp(a,c,v),lerp(lo,hi,u),y+lerp(b,d,v)),{flip:true});
 }
}
function cell(width,r,h,sill,split,trim,active,room){
 g.push(Geo.trs([0,0,sill]));j.push(Geo.trs([0,0,sill]));
 // Wall at the sides of the opening and a barrel vault behind each arch.
 const side=width/2-r;
 for(const s of [-1,1]){
  g.mat=0;g.box(s*(r+side*.5),.54,h*.5,side,1.08,h+.01);
  g.mat=7;g.box(s*(r+.002),.33,h*.5,.012,.148,h);
  for(let k=0;k<3;k++){
   g.mat=k===1?2:0;g.box(s*(r+.152+k*.165),.005-k*.045,h*.5,.153,.255,h);
  }
  profile(g,s*(r+.49),0,[[.22,0],[.228,.18],[.176,.29],[.14,.35],[.124,h-.33],[.19,h-.19],[.247,h-.081],[.26,h+.015]],0,8);
 }
 g.mat=0;
 g.surf(24,1,(u,v)=>[r*cos(u*PI),0,lerp(h+r*sin(u*PI),H-sill,v)],{flip:true});
 for(const s of [-1,1])g.box(s*(r+side*.5),.55,(H-sill+h)*.5,side,1.1,H-sill-h);
 arch(g,r,h,[[0,.45],[0,-.035],[.063,-.078],[.122,-.062],[.15,0]],0);
 arch(g,r,h,[[.143,-.07],[.19,-.146],[.24,-.146],[.29,.01]],0,0,PI,3);
 const n=r>1.4?17:11;
 for(let i=0;i<n;i++){
  const a=-.17-R()*.045;
  arch(g,r,h,[[.263,.01],[.278,a],[.32,a-.04],[.52,a-.09],[.55,a],[.58,.02]],0,(i+.022)*PI/n,(i+.978)*PI/n,i%4===3?2:0);
 }
 arch(g,r,h,[[.56,0],[.61,-.167],[.66,-.18],[.71,.013]],0);
 // Moulded bosses vary according to the household.
 if(trim)for(let k=1;k<=7;k++){
   const a=PI*k/8;j.mat=3;j.sphere((r+.418)*cos(a),-.279,h+(r+.418)*sin(a),.082,7,5);
 }
 g.push(Geo.trs([0,-.426,0]));j.push(Geo.trs([0,-.426,0]));const m=g.xf;
 const at=(x,y,z)=>{const [u,v,t]=[0,4,8].map(i=>m[i]*x+m[i+1]*y+m[i+2]*z+m[i+3]);return world(u,v-.00278*u*u,t)};
 seal({g,j,w:r,h,broken:split,at,seed:R.int(10,90262),active,room});j.pop();g.pop();
 g.mat=0;g.box(0,.44,-.5*sill,width,1.17,sill);
 g.box(0,-.155,-.095,2*r+1.15,1.12,.18);
 if(sill>.8)for(const s of [-1,1]){g.mat=2;g.box(s*r,-.08,-sill*.47,.34,.36,sill*.82,{taper:1.55})}
 if(R()<.69)bowl(R.pick([-1,1])*r*.7,0,R.range(.52,1.25));
 if(trim){hook(r+.68,h-.05);hook(r+.823,h+.02)}
 if(R()<.59)hook(-r-.78,h-.265);
 g.pop();j.pop();
}
function grow(x,z){
 const y=R.range(-1.48,-1.03);j.mat=R.pick([0,2,5,6]);
 for(let k=0;k<9;k++){const r=R.range(.038,.152);j.sphere(x+R.gauss()*.23,y+.079*R.gauss(),z,r,6,4,{sz:R.range(.6,1.55)})}
 j.mat=6;
 for(let i=0;i<4;i++){
  const a=R.gauss()*.32,length=R.range(.81,3.61),phase=TAU*R();
  const pts=Array.from({length:8},(_,k)=>[x+k*.098*a+.147*sin(k*.8+phase),y-.1-.067*k,z-k*length/7]);
  j.tube(pts,t=>.059*(1-.85*t),5);
  for(let k=1;k<6;k++)if(R()<.52){
   const [x,y,z]=pts[k];j.tube([[x,y,z],[x+.098*(k%2?1:-1),y-.014,z-.097],[x+.13*(k%2?1:-1),y-.058,z-.25]],t=>.084*(1-.78*t),5,{flat:.29});
  }
 }
}
// A worn votive figure sits inside an open conch, above a shallow
// household basin. It is only a handspan high beside these doors.
const icon=D.libraries.load(params.dir+'/avenue_source.blend',{objects:['Warden 004']}).objects[0];
sc.collection.objects.link(icon);C.view_layer.update();
const bounds=Array.from(icon.bound_box,v=>v[2]),base=min(...bounds),height=max(...bounds)-base;
if(!(height>0))throw new Error('Missing Warden bounds');
icon.data.materials.clear();icon.data.materials.append(mats[0]);
sc.collection.objects.unlink(icon);
function shrine(x,z,r){
 j.push(Geo.trs([x,-.03,z],[0,0,0],r));j.mat=8;
 j.box(0,-.085,.49,1.01,.24,1.08);
 j.surf(24,1,(u,v)=>[.51*cos(PI*u),-.216,1.02+v*.51*sin(PI*u)],{flip:true});
 arch(j,.53,1.02,[[0,0],[.01,-.183],[.083,-.226],[.16,-.042]],-.135,0,PI,3);
 for(const s of [-1,1]){j.mat=0;j.box(.58*s,-.218,.49,.162,.33,1.08);}
 j.mat=0;j.box(0,-.32,-.058,1.54,.85,.19);
 j.push(Geo.trs([0,-.452,.012]));
 const m=j.xf,s=1.35*r/height;
 const miniature=D.objects.new('Sealed | Household Warden',icon.data);
 sc.collection.objects.link(miniature);
 miniature.scale=[s,s,s];miniature.rotation_euler=[0,0,PI-.24];
 miniature.location=world(m[3],m[7]-.00278*m[3]**2,m[11]-base*s);
 j.pop();j.pop();
}
function sweep(x,z,w){
 const k=R.range(-.33,.33),size=R.range(.142,.294);
 j.mat=9;
 j.surf(27,6,(u,v)=>{
   const d=R.range(-.017,.017),t=2*u-1;
   const h=(1-t*t)*(.064+size*Math.exp(-5*(t-k)**2))+.037*noise3(t*6,v,x);
   return [x+w*(u-.5),-.196-v*.81,z-.019+h*(1-v**3)+d];
 },{flip:true});
}
function fixture(x,z){
 const s=R.range(.56,1.12);
 j.push(Geo.trs([x,-.25,z],[0,0,R.range(-.12,.12)],s));
 j.mat=R.pick([5,3,2]);j.lathe([[.11,0],[.18,.03],[.239,.18],[.24,.345],[.13,.467],[.121,.585],[.146,.61],[.102,.645],[.081,.515]],18);
 j.tube([[.079,0,.452],[.232,.02,.527],[.308,.023,.411],[.213,0,.28]],.032,7);j.pop();
}
function fallen(w){
 for(const [a,b,sag,tilt] of [[-.5,-.29,-.018,.042],[-.293,-.05,-.503,.48],[.34,.5,-.071,-.15]]){
  g.push(Geo.trs([.5*w*(a+b),-.15,sag],[.068,tilt,0]));
  ledge(0,0,w*(b-a));g.pop();
 }
 g.mat=2;g.box(0,.635,-.132,w,1.12,.387);
 for(let k=0;k<4;k++){j.mat=6;j.sphere(w*(R()-.5),-.14,-.26,R.range(.09,.31),9,5,{sz:.89});}
}
const levels=[-21,-15.2,-8.7,-2.71,3.63,9.2,16.44,22.35,28.91,35.24,42.1];
const shifts=[-2.4,.7,2.7,0,-1.9,1.34,-2.91,2.4,-1.1,.97];
for(let floor=-2;floor<=5;floor++){
 const z=levels[floor+3];H=levels[floor+4]-z;
 const widths=new Map(),centres=new Map(),offset=shifts[floor+3];
 for(let i=-7;i<=11;i++)widths.set(i,R.range(4.84,8.56));
 if(floor===0)widths.set(0,7.61);
 if(floor===2)widths.set(0,8.84);
 centres.set(0,offset);
 for(const sign of [-1,1])for(let b=sign;widths.has(b);b+=sign)centres.set(b,centres.get(b-sign)+sign*(widths.get(b-sign)+widths.get(b))*.5);
 for(let bay=-6;bay<=10;bay++){
  const x=centres.get(bay),w=widths.get(bay),hero=bay===0&&floor===0;
  const balcony=(bay===-1&&floor===2)||(bay===2&&floor===1)||(bay===-2&&floor===3)||(bay===1&&floor===3);
  const brokenLedge=(bay===-1&&floor===1)||(bay===2&&floor===3)||(bay===-2&&floor===2);
  const inset=hero?0:balcony?-1.46:R.range(-.312,.32);
  const lift=hero?0:R.range(-.21,.16);
  const pitch=hero?0:R.range(-.016,.016);
  g.push(Geo.trs([x,inset,z+lift],[0,pitch,0]));j.push(Geo.trs([x,inset,z+lift],[0,pitch,0]));
  // Deep transverse walls behind the projecting homes.
  if(balcony){
   g.mat=2;for(const s of [-1,1])g.box(s*(w/2-.174),1.33,H*.48,.36,2.76,H);
   g.box(0,1.33,-.23,w,3.33,.53);
   for(const s of [-1,1]){g.push(Geo.trs([w*.35*s,1,-.7],[-.7,0,0]));g.box(0,0,0,.43,2.38,.49);g.pop()}
  }
  const lit=hero?.56:(floor===2&&bay===0?1.9:undefined);
  const twins=!hero&&w>6.52&&!(floor===2&&bay===0)&&(balcony||R()<.415);
  const rich=abs(bay)<=3&&floor>=-1&&floor<=4;
  if(twins){
   for(const s of [-1,1]){
    g.push(Geo.trs([s*w*.25,0,0]));j.push(Geo.trs([s*w*.25,0,0]));
    cell(w*.5,min(1.23,w*.125),R.range(1.52,2.13),R.range(1.39,2.04),false,true,lit,rich);
    g.pop();j.pop();
   }
  }else{
   const sill=hero?.38:R.pick([.37,.42,.68,1.28]);
   const r=hero?2.18:min(w*.5-1.036,R.range(1.1,2.23));
   const head=hero?2.72:min(H-r-sill-1,R.range(2.32,3.32));
   cell(w,r,head,sill,hero,R()<.58,lit,rich);
   if(floor===2&&bay===0)shrine(-3.01,1.02,1.16);
   if(floor===0&&bay===0)shrine(3.02,1.4,.837);
   if(bay===-2&&floor===3)shrine(r+.91,1.43,.812);
  }
  if(brokenLedge)fallen(w);
  else{
   ledge(0,0,w);sweep(0,.164,w);
   if(R()<.49)fixture(w*.33,.17);
   if(R()<.52)fixture(-w*.29,.17);
  }
  profile(g,-w*.5,0,[[.47,0],[.46,.32],[.37,.52],[.3,1.1],[.237,H-1.55],[.32,H-.95],[.56,H-.46],[.483,H-.13]],2,10);
  if(R()<.9)grow(R.pick([-1,1])*R.range(.26,.43)*w,.182);
  if(R()<.54)grow(R.range(-.43,.43)*w,.18);
  if(balcony||brokenLedge)for(let i=0;i<5;i++)grow(R.range(-.492,.492)*w,.16);
  g.mat=2;g.box(0,1.5,-.148,w,1.61,1.07);
  g.pop();j.pop();
 }
}
for(const [geo,name] of [[g,'Sealed | arcades'],[j,'Sealed | offerings']]){
 for(let i=0;i<geo.p.length;i+=3){
  const x=geo.p[i],y=geo.p[i+1],z=geo.p[i+2];
  const n=noise3(x*1.55,z*1.54,y*1.12);
  geo.p[i]=x+.023*n;geo.p[i+1]=y-.00278*x*x+.026*noise3(z*1.5,x*1.44,y);geo.p[i+2]=z+.025*noise3(y,x,z*2.38);
 }
 const o=await toObject(geo,name,{mats,sharp:38});o.location=world(0,0,0);
}
light('AREA','Shaft | upper edge',world(-15,-13,38),{to:world(3,0,0),energy:20750,color:[.23,.62,.81],size:22});
light('SUN','Shaft | filtered daylight',world(27,-12,36),{to:world(0,0,0),energy:1.59,color:[.25,.61,.79],size:.18});
await craft(312,aim,{power:2590,angle:42,len:20,strength:.13,scale:.69});
await silt(world(-3,-16,6),[66,30,39],3600);
return await deliver(ba,params);

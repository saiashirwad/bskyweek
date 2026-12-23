// Each apartment has a deep arch cut through the wall. The plug belongs
// to the room behind it. Its split exposes three locking bars inside the jamb.
import {Geo,TAU,V,noise3,rng,material,toObject,smooth,lerp} from 'core.js';
import {start,craft,deliver,silt,gold} from 'dark.js';
import {light} from 'sea.js';
await ba.session.open({path:params.dir+'/source.blend'});
const {cos,sin,PI,sqrt,abs,max,min}=Math,R=rng(3605);
const H=6.3,W=6.62,Y=81,Z=-221,world=(x,y,z)=>[x,y+Y,z+Z];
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
const sc=start({last:312,lens:32,eye,water:[.0038,.021,.028],density:.021,bloom:.61,exposure:-.08});
function rock(name,low,hi,brass=false){
 return material(name,N=>{
  const p=N.geom('Position'),crust=N.noise(p,.66,6,.65).fac,veins=N.noise(N.vmath('MULTIPLY',p,[1.8,1.8,5.4]),1.37,5,.67).fac;
  const n=N.noise(p,10,5,.65).fac;
  const q=N.map(N.plus(N.times(.55,crust),N.times(.45,veins)),.34,.68,.04,1);
  const up=N.map(N.sep(N.geom('Normal'))[2],.39,.91);
  const salt=N.times(up,N.map(crust,.24,.76,.12,.72));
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
  N.out(N.fog(N.emit([1,.445,.099],N.times(N.times(sh,fade),params.fire??4.1))));
 }),
 rock('Colonies | red clay',[.018,.008,.004],[.34,.102,.047]),
 rock('Colonies | black fan',[.004,.011,.013],[.055,.094,.081]),
 material('Lintel | amber bounce',N=>N.out(N.fog(N.emit([1,.27,.044],.22))))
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
function tablet(w,h,broken){
 const r=w-.081,b=.087;
 // Backlight behind the blocking stone and the two interior crossbars.
 g.mat=4;
 g.surf(26,1,(u,v)=>[w*cos(u*PI),broken?1.05:.555,(h+w*sin(u*PI))*v],{flip:true});
 const segments=broken?54:48;
 const rows=Array.from({length:segments+1},(_,i)=>{
   const t=i/segments,z=lerp(b,h+r,t),edge=sqrt(max(.0001,r*r-max(0,z-h)**2));
   const c=.16*cos(t*12)+.032*R.gauss()+.77*(t-.44)+.29*noise3(z*1.8,12.3,5.6);
   const width=(.14+.37*sin(t*PI)+.051*R.gauss())*smooth(.01,.22,t)*smooth(.99,.64,t);
   return [z,edge,max(-edge,min(edge,c-width)),max(-edge,min(edge,c+width))];
 });
 for(const side of broken?[-1,1]:[1]){
  function ends(i){
   const [z,e,L,R]=rows[i];return broken?(side>0?[R,e]:[-e,L]):[-e,e];
  }
  // True thickness on the ragged edge, with a broken bevel catching the lamp.
  g.mat=1;
  g.surf(1,segments,(u,v,k,i)=>[ends(i)[k],.405,rows[i][0]]);
  if(broken){
   g.mat=2;g.surf(2,segments,(u,v,k,i)=>[ends(i)[side>0?0:1]+side*(k===0?0:.043+.025*R.gauss()),.405+u*.355,rows[i][0]],{flip:side<0});
  }
 }
 // A hairline on the face-side keeps the visible rim continuous at oblique angles.
 const ring=[[0,0],[.073,.002]];arch(g,r,h,ring,.394,0,PI,4);
 for(const s of [-1,1]){g.mat=4;g.box(s*(r+.036),.398,h/2,.072,.023,h)}
 g.box(0,.392,.042,w*2,.03,.084);
 if(broken){
  for(const [z,tilt] of [[1.24,-.37],[2.45,.34],[3.58,-.26]]){
   g.mat=2;g.push(Geo.trs([0,.876,z],[0,tilt,0]));g.box(0,0,0,r*2.12,.175,.265);g.pop();
  }
 }else{
  // A communal mark, low and worn. No painted symbols.
  const rr=min(.41,w*.19);
  j.mat=3;j.push(Geo.trs([0,.395,h*.66],[PI/2,0,0]));
  j.lathe([[0,0],[rr,0],[rr,.028],[rr*.82,.066],[rr*.76,.066],[rr*.71,.022],[rr*.52,.025],[rr*.47,.054],[0,.057]],21);j.pop();
 }
}
function cell(width,r,h,sill,split,trim){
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
 g.push(Geo.trs([0,-.426,0]));j.push(Geo.trs([0,-.426,0]));tablet(r,h,split);j.pop();g.pop();
 g.mat=0;g.box(0,.44,-.5*sill,width,1.17,sill);
 g.box(0,-.155,-.095,2*r+1.15,1.12,.18);
 if(sill>.8)for(const s of [-1,1]){g.mat=2;g.box(s*r,-.08,-sill*.47,.34,.36,sill*.82,{taper:1.55})}
 if(R()<.69)bowl(R.pick([-1,1])*r*.7,0,R.range(.52,1.25));
 if(trim)hook(r+.88,h-.05);
 g.pop();j.pop();
}
function grow(x,z){
 const y=R.range(-1.01,-.59);j.mat=R.pick([0,2,5,6]);
 for(let k=0;k<9;k++){const r=R.range(.038,.152);j.sphere(x+R.gauss()*.23,y+.079*R.gauss(),z,r,6,4,{sz:R.range(.6,1.55)})}
 j.mat=6;
 for(let i=0;i<4;i++){
  const a=R.gauss()*.32,length=R.range(.53,2.62),phase=TAU*R();
  const pts=Array.from({length:8},(_,k)=>[x+k*.07*a+.072*sin(k*.8+phase),y-.1-.067*k,z-k*length/7]);
  j.tube(pts,t=>.036*(1-.85*t),5);
  for(let k=1;k<6;k++)if(R()<.52){
   const [x,y,z]=pts[k];j.tube([[x,y,z],[x+.098*(k%2?1:-1),y-.014,z-.097],[x+.13*(k%2?1:-1),y-.058,z-.25]],t=>.049*(1-.78*t),5,{flat:.29});
  }
 }
}
for(let floor=-3;floor<=5;floor++)for(let bay=-8;bay<=11;bay++){
 const x=bay*W,z=floor*H-H*.43;
 const hero=bay===0&&floor===0;
 if(floor>5||floor<-2||bay<-5||bay>11){
  // The flanking stacks are silhouettes in the shaft.
  g.mat=2;g.box(x,1.33,z+.5*H,W,1.36,H);g.mat=0;g.box(x,-.16,z-.06,W,.9,.32);
  g.push(Geo.trs([x,0,z+.57]));j.push(Geo.trs([x,0,z+.57]));
  tablet(1.63,2.48,false);g.pop();j.pop();
  continue;
 }
 const inset=hero?0:(R()<.36?.31:.04);
 g.push(Geo.trs([x,inset,z]));j.push(Geo.trs([x,inset,z]));
 const twins=!hero&&((bay+3*floor+24)%5===1||R()<.25);
 if(twins){
  for(const s of [-1,1]){
   g.push(Geo.trs([s*W*.25,0,0]));j.push(Geo.trs([s*W*.25,0,0]));cell(W*.5,.876,1.91,1.52,false,true);g.pop();j.pop();
  }
 }else cell(W,hero?2.18:R.range(1.56,1.97),hero?2.72:2.48,hero?.38:R.pick([.34,.37,.98]),hero,R()<.78);
 ledge(0,0,W);
 profile(g,-W*.5,0,[[.47,0],[.46,.32],[.37,.52],[.3,1.1],[.237,4.8],[.32,5.48],[.56,5.76],[.483,6.16]],2,10);
 if(R()<.86)grow(R.pick([-1,1])*R.range(1.55,3.06),.11);
 if(R()<.54)grow(R.range(-2.97,2.92),.11);
 g.pop();j.pop();
}
for(const [geo,name] of [[g,'Sealed | arcades'],[j,'Sealed | offerings']]){
 for(let i=0;i<geo.p.length;i+=3){
  const x=geo.p[i],y=geo.p[i+1],z=geo.p[i+2];
  const n=noise3(x*1.55,z*1.54,y*1.12);
  geo.p[i]=x+.023*n;geo.p[i+1]=y-.00278*x*x+.026*noise3(z*1.5,x*1.44,y);geo.p[i+2]=z+.025*noise3(y,x,z*2.38);
 }
 const o=await toObject(geo,name,{mats,sharp:38});o.location=world(0,0,0);
}
light('AREA','Shaft | upper edge',world(-15,-13,38),{to:world(3,0,0),energy:19000,color:[.23,.62,.81],size:22});
light('SUN','Shaft | filtered daylight',world(27,-12,36),{to:world(0,0,0),energy:1.74,color:[.25,.61,.79],size:.18});
await craft(312,aim,{power:3200,angle:42,len:20,strength:.21,scale:.69});
await silt(world(-3,-16,6),[66,30,39],3600);
return await deliver(ba,params);

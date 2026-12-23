// The city is built on contour streets. All stone and attachments are in animal space.
import bpy from 'bpy';
import {TAU,V,rng,clamp,lerp,smooth,gauss,noise3,fbm,Geo,toObject,library,scatter,pad} from 'core.js';
import {bay,tower,stair} from 'ruins.js';
import {line,links,back} from './anatomy.js';
const D=bpy.data,C=bpy.context,{PI,sin,cos,min,max,abs,pow,sqrt,hypot,atan2}=Math;
const R=rng(70);
const place=(a,r)=>{
 const k=1+.068*cos(a*5)+.038*sin(a*7)+.12*fbm(3*cos(a),3*sin(a),4,3);
 return [38*r*k*cos(a),-9+47*r*k*sin(a)];
};
const H=[3.76,4.33,3.6,4.11],rad=[1,.797,.575,.374];
const elev=(x,y,j)=>back(x,y)+H.slice(0,j+1).reduce((p,v)=>p+v,0);
function fan(g){
 const profile=a=>{
   const w=.89+.077*(abs(cos(a*11))**.58)+.035*noise3(a*4,1,2);
   const cut=smooth(.13,.77,a)*(1-smooth(1.11,1.69,a));
   return 28*(w-.54*cut-.2*smooth(-1.06,-1.67,a)-.11*gauss(a+.7,.13))+.65*noise3(a*30,0,3);
 };
 const point=(a,r,d=0)=>{
  const flute=abs(cos(a*11))**.6;
  return [r*sin(a),2.7*(r/27)**2+flute*1.45+d,r*cos(a)];
 };
 // Bruised cut ends, strips of missing fan, one open round portal at the base.
 for(let k=-6;k<=6;k++){
  if(k===3)continue;
  const a0=(k-.5)*PI/11,ang=u=>a0+u*PI/11;
  g.surf(32,65,(u,v)=>{
   const a=ang(u),r=lerp(5.8,profile(a),v),s=point(a,r);
   s[1]+=.19*fbm(s[0],s[2],1,3);
   return [...s,a*r,r,.19,0];
  },{flip:true});
  for(const j of [.08,.5,.92]){
   const a=ang(j);
   g.tube(line(39,t=>point(a,lerp(6,profile(a),t),.16)), t=>j===.5?.38+.19*t:.17,7);
  }
  const a=ang(.5),e=profile(a);
  g.tube(line(26,t=>point(ang(t),profile(ang(t)),0)),.39,8);
  for(let h=9;h<e-1;h+=3){
   const n=Math.ceil(h*PI/15);
   for(let i=0;i<n;i++){
    const t=ang((i+.5)/n);
    if(h+.4>profile(t)||R()<.17)continue;
    g.warp=(x,y,z)=>point(t+x/h,h-1.74+z,y+.42);
    bay(g,h*PI/(11*n),1.79,.57,{seg:4,col:false});g.warp=null;
   }
   g.tube(line(27,t=>point(ang(t),min(h,profile(ang(t))),.32)),.18,6);
  }
 }
 for(const [r,d,w] of [[5.66,.71,.65],[6.76,1,.24],[7.46,1,.34],[8.31,.5,.46]]){
   g.tube(line(124,t=>[r*sin(t*TAU),d+1,r*cos(t*TAU)]),w,10);
 }
 g.surf(120,4,(u,v)=>[5.66*sin(u*TAU),-3+4.84*v,5.66*cos(u*TAU)],{wrapU:true});
 for(const s of [-1,1]){
  g.push(Geo.trs([s*9,0,-12],[0,-.07*s,0]));
  g.lathe([[5.1,0],[3.6,5],[3.3,11],[4.8,13],[4.4,14],[.01,16]],28);
  g.pop();
 }
}
export async function city(root,beast,mats){
 const {wall,carved,lamp,patina,leaf}=mats,parts=[],lamps=[],tangle=[],wards=[];
 const add=o=>{o.parent=beast;parts.push(o);return o;};
 const rubble=(g,x,y,z,r)=>{for(let i=0;i<6;i++){
   g.push(Geo.trs([x+R.gauss()*r,y+R.gauss()*r,z+R.range(-1,.32)],[R.gauss(),R.gauss(),R.gauss()]));
   g.box(0,0,0,R.range(.5,1.66),R.range(.48,1.65),R.range(.41,1.34),{taper:R.range(.41,1)});g.pop();
 }};
 const g=new Geo();
 for(let j=0;j<4;j++){
   const r=rad[j],h=H[j],n=Math.round(112*r);
   const strip=[r+.027,r+.015,r+.005,r+.003,r,r-.035,r-.09,r-.14,rad[j+1]??.18];
   const rel=[-h-5,-h-1,-.48,-.14,0,0,0,0,0];
   g.surf(352,8,(u,v,i,l)=>{
    const [x,y]=place(TAU*u,strip[l]),z=elev(x,y,j)+rel[l]+.19*fbm(x*.6,y*.55,2,3);
    return [x,y,z,u*256,z,.22,0];
   },{wrapU:true});
   for(let i=0;i<n;i++){
    const a=i/n*TAU,[x,y]=place(a,r+.014),p=place(a-.51/n*TAU,r),q=place(a+.51/n*TAU,r),w=hypot(q[0]-p[0],q[1]-p[1]),rot=atan2(p[1]-q[1],p[0]-q[0]);
    const z=elev(x,y,j)-h,miss=fbm(x*.1,y*.1,j*9,3);
    if(miss>.21){rubble(g,x,y,z+h,.76);continue;}
    g.push(Geo.trs([x,y,z-.5],[0,0,rot]));
    bay(g,w,h+.5,1.7,{seg:5,id:i+j*200,fat:.74});
    g.box(0,0,h+.48,w*1.03,1.8,.34);
    g.box(0,0,-1.6,w,2.4,3.43,{taper:.84});
    if(i%3===1)g.box(0,.5,h+.91,.51,.71,.82);
    if(miss<-.11)g.box(0,.11,h+1.27,w,.42,.18);
    g.pop();
    if(i%3===2)tangle.push([x,y,z+h+.13]);
   }
   if(j>0)for(let k=0;k<7;k++){
    const a=TAU*(k+.285)/7,[x,y]=place(a,r+.09),rot=a-PI/2;
    g.push(Geo.trs([x,y,elev(x,y,j)-h],[0,0,rot]));
    stair(g,3.7,h+.5,6.34,14);g.pop();
   }
 }
 g.lathe([[15,14],[12,32],[.01,32]],40);
 for(const [a,r,s,k,extra] of [[.9,1.04,1.24,'a',2.1],[1.45,1.04,.81,'b',.2],[1.96,.88,1.48,'a',4.9],[2.43,1.04,.83,'d',1],[2.93,1.06,1.31,'a',3.93],[3.41,.98,.74,'b',1.2],[4,.99,1,'d',1],[5.8,1.04,.76,'b',.9]]){
  const [x,y]=place(a,r),z=elev(x,y,0)+extra,rot=a-PI/2;
  wards.push({x,y,z,s,rot,k});
  g.push(Geo.trs([x,y,z],[0,0,rot]));
  g.lathe([[4.5*s,-14],[3.3*s,-5],[3.24*s,-2.52],[3.69*s,-2.24],[3.31*s,-2],[3.53*s,-.7],[3.7*s,-.44],[3.53*s,0],[.01,0]],28);
  for(let l=-3;l<=3;l++){
   const t=l*.48;g.push(Geo.trs([sin(t)*s*3.35,cos(t)*s*3.35,-10.5],[.2,0,-t]));
   g.box(0,0,4.4,.83*s,2*s,8.81,{taper:.49});g.pop();
  }
  g.pop();
  for(let k=0;k<5;k++)tangle.push([x+3.05*s*cos(a+k*.43),y+3.05*s*sin(a+k*.43),z-.39]);
 }
 const base=add(await toObject(g,'Processional streets',{mats:[wall],sharp:38}));
 const crown=new Geo();fan(crown);
 const gate=add(await toObject(crown,'Fracture | the Shell Gate',{mats:[wall],sharp:37}));
 gate.location=[2,-16,39];gate.rotation_euler=[-.064,.06,.51];
 const cable=new Geo();
 for(const s of [-1,1])for(const y of [-17,5,23]){
   const p=[s*(y===23?21:26),y+1,30-(y===23?2:0)],q=[s*41,y+5,back(41,y+5)];
   links(cable,t=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t),lerp(p[2],q[2],t)-5.33*sin(PI*t)],17,.31);
 }
 add(await toObject(cable,'Anchor chains',{mats:[patina]}));
 // Towers are placed by their silhouette. Leave a clear processional aisle to the portal.
 const lib=library('Bell towers'),items=[],tops=[];
 const heights=[45,37,32,26,22,17,15,11];
 for(let i=0;i<8;i++){
   const t=new Geo(),r=[4.1,4.8,3.9,3.2,2.93,2.48,1.96,2.4][i],h=heights[i],n=max(3,Math.floor(h/3.2)),w=TAU*r/14;
   const z=tower(t,R,{r,tiers:n,tierH:h/n*1.12,taper:.964,bays:14,ruin:i%3===1?.26:.11,crown:i%3===1?'none':'dome'});
   for(let b=0;b<8;b++){
    const a=b*PI/4;
    t.push(Geo.trs([cos(a)*r,sin(a)*r,-1],[0,-.13,a]));
    t.box(0,0,h*.24,.92,.71,h*.48,{taper:.35});
    t.pop();
   }
   for(let j=0;j<=2;j++){
    const f=.24*j,rr=r*(1-f*.43);
    t.lathe([[rr*.82,z*f-.51],[rr*1.13,z*f],[rr*1.13,z*f+.27],[rr*.85,z*f+.41]],24);
   }
   if(i%3===1)for(let k=0;k<9;k++){
    const a=TAU*k/9;
    t.push(Geo.trs([.43*r*cos(a),.43*r*sin(a),z],[.13,0,a]));t.box(0,0,0,.74,.54,R.range(.32,4.4),{taper:.47});t.pop();
   }
   await toObject(t,'Belfry '+pad(i),{mats:[wall],coll:lib,sharp:41});
 }
 const put=(x,y,z,i,sc)=>{
   const lean=R()<.12?.1:.027;
   items.push({p:[x,y,z-2],r:[R.gauss()*lean,R.gauss()*lean,R()*TAU],s:sc,i,t:R()});
   tops.push([x,y,z+heights[i]*sc-2]);
   for(let q=0;q<3;q++){const a=R()*TAU; tangle.push([x+cos(a)*sc*2,y+sin(a)*sc*2,z+heights[i]*sc*R.range(.28,.72)]);}
 };
 for(const [x,y,i,s,j] of [[-23,-23,1,1,1],[-31,-29,3,.96,0],[-26,-10,4,.91,1],[-12,-38,2,.81,1],[25,2,0,.96,1],[32,11,2,1,0],[26,19,3,.89,0],[19,11,5,.86,1],[32,-13,4,.91,0],[-35,0,5,.84,0],[-13,2,5,.82,2],[12,-35,1,.73,1]]){
   put(x,y,elev(x,y,j),i,s);
 }
 for(let i=0;i<212;i++){
   const a=R()*TAU,j=R.int(0,2),[x,y]=place(a,rad[j]-.117),s=R.range(.39,.78);
   if(items.some(o=>hypot(o.p[0]-x,o.p[1]-y)<(o.i<5?5.87:3.98))||abs(x+sin(.51)*(y+16))<5.3||wards.some(o=>hypot(x-o.x,y-o.y)<5.71))continue;
   put(x,y,elev(x,y,j),R.pick([5,6,6,7,7]),s);
 }
 const towers=add(scatter('The Salt Quarter',items,lib));
 const statues={};
 for(const kind of ['a','b','d']){
  const ob=D.libraries.load(root+'/assets/warden2_'+kind+'.blend',{objects:['warden_'+kind]}).objects[0];
  C.scene.collection.objects.link(ob);ob.data.materials.clear();ob.data.materials.append(carved);
  const dec=ob.modifiers.new('Weathered stone','DECIMATE');dec.ratio=kind==='a'?.074:.032;
  C.view_layer.objects.active=ob;bpy.ops.object.modifier_apply({modifier:dec.name});
  statues[kind]=ob.data;D.objects.remove(ob,{do_unlink:true});
 }
 for(const [i,{x,y,z,s,rot,k}] of wards.entries()){
  const o=D.objects.new('Guardian '+i,statues[k]);C.scene.collection.objects.link(o);add(o);
  o.location=[x,y,z+1.72*s];o.scale=[s,s,s];o.rotation_euler=[0,k==='a'?0:R.range(-.2,.2),rot];
  if(k==='a'){
   const p=[x-1.86*s*sin(rot),y+1.86*s*cos(rot),z+7.34*s],b=new Geo();lamps.push(p);
   b.sphere(0,0,0,.55*s,32,20);
   const orb=add(await toObject(b,'Ember '+i,{mats:[lamp]}));orb.location=p;orb.visible_shadow=false;
  }
  for(let l=0;l<4;l++)tangle.push([x+R.gauss()*.56*s,y+R.gauss()*.47*s,z+R.range(6,10)*s]);
 }
 // Roots along the ledges taper into thousands of folded streamers.
 const stream=new Geo();
 for(let j=0;j<52;j++){
   const a=R.range(-1.44,.4),d=R.range(9,21),p=[2+sin(a)*d*.86,-15+sin(a)*d*.49,39+cos(a)*d];tangle.push(p);
 }
 for(const p of tangle){
   const main=R.range(2,16),drop=R.range(.07,.53),yaw=R.range(-.47,.18),phi=R()*TAU;
   for(let j=0;j<8;j++){
    const w=R.range(.026,.19),L=main*R.range(.44,1.34),dx=R.gauss()*.54,dy=R.gauss()*.46,b=R.range(-.19,.19);
    stream.surf(2,17,(u,v)=>{
      const t=phi+11*v+j*.66,w1=(u-.5)*w*2*sin(PI*v)**.57;
      return [p[0]+dx+(yaw+b)*v*L+w1*cos(t)+.51*v*sin(t),p[1]+dy-L*v,p[2]-L*drop*v-.92*sin(PI*v)+w1*sin(t)+.47*v*cos(t*.65),u,v,R(),0];
    });
   }
 }
 const strands=add(await toObject(stream,'Sargassum',{mats:[leaf]}));
 return {base,gate,towers,lamps,strands,tops};
}

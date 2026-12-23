import bpy from 'bpy';
import {Geo,rng,TAU,toObject,material,fbm,smooth,lerp,gauss,clamp,V} from 'core.js';
import {bay} from 'ruins.js';
import {take} from './take.js';
import {channel,sceneKey} from './rig.js';
const D=bpy.data,{sin,cos,PI,max,min,abs,pow,hypot}=Math;
export async function garden(K){
 const R=rng(22539),g=new Geo(),stone=new Geo(),garden=new Geo();
 const path=Array.from({length:66},(_,i)=>take(16+i*.25).eye);
 const safe=(x,y,z)=>path.every(([a,b,c])=>hypot(a-x,b-y,max(0,c-z))>29);
 const carbonate=D.materials.get('Brine | vesicular limestone'),cavern=D.materials.get('Brine | chamber');
 const calcite=material('Orchard | coiled serpulids',N=>{
  const d=N.dat(),s=N.noise(N.coord(),1.23,4,.56).fac;
  const coil=N.plus(N.times(N.sin(N.times(112,d.b)),.09),s);
  const tint=N.mixc(N.map(coil,.33,.76),[.014,.039,.042],[.135,.204,.17]);
  const edge=N.times(N.pow(N.facing(.43),2),N.plus(.16,N.times(.84,d.b)));
  const col=N.adds(N.add('ShaderNodeBsdfDiffuse',{}, {Color:tint,Roughness:.78,Normal:N.bump(coil,.38,.07)}).outputs[0],N.emit([.027,.11,.129],N.plus(.12,N.times(edge,.39))));
  N.out(N.fog(col));
 });
 const translucent=material('Orchard | silica lace',N=>{
  const d=N.dat(),f=N.pow(N.facing(.48),2),cross=N.times(TAU*7,d.a),bar=N.times(48,d.b);
  const net=N.max(N.pow(N.abs(N.sin(N.plus(cross,bar))),17),N.pow(N.abs(N.sin(N.minus(cross,bar))),23));
  const power=N.times(N.attr('garden_light','VIEW_LAYER').fac,N.times(N.clear(),N.plus(.017,N.plus(N.times(net,.07),N.times(f,.136)))));
  N.out(N.adds(N.glass0([.86,.94,.97]),N.emit([.16,.62,.79],power)));
 },{blend:true});
 const light=material('Orchard | light mould',N=>{
  const d=N.dat(),p=N.map(d.c,0,1),col=N.mixc(p,[.1,.77,.68],[.27,.294,.89]);
  const strength=N.times(N.times(d.d,N.attr('garden_light','VIEW_LAYER').fac),N.map(N.facing(.41),0,1,.97,.53));
  N.out(N.fog(N.emit(col,strength)));
 });
 const glow=(p,r,h,c,w,seg=7,steps=5)=>{
  const n=g.n;g.mat=2;g.sphere(...p,r,seg,steps,{sz:h});g.mat=0;
  for(let j=n;j<g.n;j++){g.dat[j*4+2]=c;g.dat[j*4+3]=w;}
 };
 const frond=rng(3692);
 function overhang(x,y,z,w){
  for(let i=0;i<18;i++){
   const a=x+frond.gauss()*w*.24,b=y+frond.gauss()*.46,l=frond.range(2.1,10.2),d=frond()*TAU;
   const q=t=>[a+.68*sin(d+4*t)*t,b-2.5*sin(t*1.6),z+.61*sin(t*4.3)-l*t*t];
   g.mat=0;g.tube(Array.from({length:10},(_,j)=>q(j/9)),t=>.24*(1-.81*t),5);
   if(i%5===1)glow(q(.91),.18,1.8,.31,.27,6,3);
  }
 }
 const wobble=[];
 function stem(x,y,z,h,r,q){
  const start=g.n,phase=R()*TAU,lean=R.range(.08,.34),w=R.range(-.1,.12);
  const p=t=>[x+h*(lean*t*t+.04*sin(phase+t*3)*t),y+h*(w*t-.095*t*t),z-1.4+h*t];
  const pts=Array.from({length:13},(_,k)=>p(k/12));
  g.mat=0;g.tube(pts,t=>r*(.82+.21*cos(t*9)-t*.37),6);
  if(q===0){
   const at=p(1);
   g.mat=1;g.surf(12,9,(a,b)=>{
    const angle=a*TAU,s=r*(.33+1.27*sin(PI*b)**.68);
    return [at[0]+s*cos(angle),at[1]+s*sin(angle),at[2]+r*(b-.44)*8,a,b];
   },{wrapU:true});g.mat=0;
   glow(at,r*R.range(.44,.87),R.range(1.3,3.5),R()<.12?.92:.09,R.range(.26,.79));
   for(let j=0;j<4;j++){
    const a=j*PI/2;
    g.tube([p(.93),[at[0]+3*r*cos(a),at[1]+3*r*sin(a),at[2]],[at[0]+1.5*r*cos(a),at[1]+1.5*r*sin(a),at[2]+r*4]],.138*r,4);
   }
  }else{
   for(let j=2;j<18;j++){
    const t=j/19,a=p(t),s=(j%2?1:-1)*(q===2?1.96:1),len=h*.114*sin(t*PI)**.66;
    const b=[a[0]+s*len*.61,a[1]+.32*len*cos(phase),a[2]+len*.86];
    g.tube([a,[a[0]+s*len*.43,a[1],a[2]+len*.36],b],t=>r*.47*(1-.6*t),4);
    if(R()<.52)glow(b,r*.78,1.48,.26,.22,5,3);
   }
  }
  wobble.push([start,g.n,z,h,phase]);
 }
 function vase(x,y,z,h,r,mode){
  const lean=R.range(-.31,.41),tilt=R.range(-.15,.12);
  g.mat=mode?1:0;
  const profile=(a,b)=>{
   const t=b<.83?b/.83:1-(b-.83)*1.27,A=a*TAU;
   const w=r*(.59+.34*t+.11*sin(12*t)+.041*cos(6*A+t))*(b<.83?1:.68);
   return [x+h*lean*t*t+cos(A)*w,y+h*tilt*t+sin(A)*w,z-2+h*t+w*.13*cos(A*4),a,t];
  };
  g.surf(12,12,profile,{wrapU:true});g.mat=0;
  if(mode){
   g.tube(Array.from({length:14},(_,k)=>profile(k/13,.83).slice(0,3)),.075*r,4);
  }else{
   for(let j=0;j<9;j++){
    const a=TAU*j/9,p=profile(j/9,.83).slice(0,3),q=[p[0]+r*.61*cos(a),p[1]+r*.61*sin(a),p[2]+r*1.46];
    g.tube([p,q],t=>r*(.121-.067*t),4);
    if(j%2===0)glow(q,r*.112,1.36,.09,.25,5,3);
   }
  }
 }
 function mat(x,y,z,r){
  for(let j=0;j<19;j++){
   const a=j*2.4,s=r*Math.sqrt(j/19),rad=R.range(.17,.48);
   const p=[x+s*cos(a),y+s*sin(a),z+R.gauss()*.24];
   g.mat=0;g.sphere(...p,rad,5,3,{sz:1.65});
   if(R()<.4)glow([p[0],p[1],p[2]+rad*1.18],rad*.67,.83,.18,.31,5,3);
  }
 }
 function cluster(x,y,z,h){
  if(!safe(x,y,z+h+4))return;
  for(let i=0;i<6;i++){
   const a=R()*TAU,s=i*1.41;
   const X=x+s*cos(a),Y=y+s*sin(a),H=h*R.range(.41,1.06);
   if(i<3)stem(X,Y,z,H,R.range(.21,.47),i===0?0:i===2?1:R.int(0,2));
   else vase(X,Y,z,H*R.range(.21,.57),R.range(.64,2.17),i===4);
  }
  mat(x,y,z+.5,4);
 }
 // The crumbling ring galleries wrap the exposed sides of the two nearest keep walls.
 for(const [cx,cy,z,r] of [[-124,-132,7,21],[-200,-226,1,22],[22,-190,13,23],[58,-248,4,19]]){
  for(let j=0;j<13;j++){
   const a=TAU*j/13,X=cx+r*cos(a),Y=cy+r*sin(a),levels=3+(j%3===1?0:1);
   if(!safe(X,Y,z+levels*10))continue;
   stone.push(Geo.trs([X,Y,z],[.062,R.gauss()*.04,a-PI/2]));
   const w=TAU*r/13;
   stone.mat=0;stone.box(0,-3,-15,w+.41,12,35);
   for(let k=0;k<levels;k++){
    stone.push(Geo.trs([0,0,10*k]));
    stone.mat=1;stone.box(0,-4,5,w+.26,2.31,10.1);
    stone.mat=0;
    if(k<levels-1||j%3!==1)bay(stone,w*1.04,10,3.2,{seg:6,fat:.54,col:false,back:false});
    stone.box(.45*w,.31,3.87,2.3,4.6,10.53,{taper:.66});stone.pop();
   }
   stone.pop();mat(X,Y,z+levels*10,2.3);
   if(j%2===0)stem(X,Y,z+levels*10-2,R.range(9,22),.25,j%3);
  }
 }
 for(let j=0;j<13;j++){
  const x=-262+R.gauss()*18,y=-320+R.gauss()*20;
  cluster(x,y,-33+R.gauss()*6,R.range(38,72));
 }
 // Streets are fitted to the unbroken landward bank and weathered tower footings.
 const locations=[[-123,-127,31,38],[-147,-198,16,31],[-164,-171,10,57],[-190,-205,13,51],[-87,-153,4,24],[-57,-183,1,26],
  [-126,-234,0,32],[-12,-154,-4,40],[34,-192,16,62],[65,-237,19,56],[13,-227,1,39],[73,-171,3,32],
  [-231,-164,12,68],[-227,-241,0,39],[-254,-248,-5,47],[-197,-297,-6,33],[-88,-319,-11,47],[-157,-359,-20,48],
  [-206,-383,-38,59],[-23,-394,-12,62],[39,-372,-7,57],[153,-175,11,65],[-109,-460,-30,66],
  [-239,-498,-43,62],[-231,-397,-37,71],[-324,-383,-62,75],[-198,-544,-44,58]];
 for(const [x,y,z,h] of locations)cluster(x,y,z,h);
 // Arcades and alleys along the side streets and the ledges in front of the lower city.
 for(const [x,y,z,count,h,t] of [[-152,-158,11,8,4,-.39],[-212,-225,8,6,4,-.41],[-70,-210,0,5,2,.17],[23,-221,3,7,4,-.21],
  [-145,-341,-11,9,3,.15],[-224,-324,-7,8,2,.27],[-197,-388,-18,7,3,-.46],[-110,-394,-15,7,3,.11],
  [-247,-142,1,7,3,.87],[-213,-17,2,9,4,1.3],[87,-293,-4,5,5,-.41]]){
  const w=8.76,H=11.5;
  stone.push(Geo.trs([x,y,z],[.05,R.gauss()*.053,t]));
  for(let i=0;i<count;i++){
   const a=w*(i-count*.5),height=max(1,h-(R()<.5?R.int(0,2):0));
   const levels=x===-145&&[1,4,6].includes(i)?1:height;
   const X=x+a*cos(t),Y=y+a*sin(t);
   if(!safe(X,Y,z+H*levels+6))continue;
   stone.mat=0;stone.box(a,0,-29,w+.25,12,61,{taper:.98});
   for(let j=0;j<levels;j++){
    stone.push(Geo.trs([a,-4,j*H],[0,0,PI]));
    if(j<levels-1){stone.mat=1;stone.box(0,-6,H*.41,w,4,H*.96);}
    stone.mat=0;
    if(i%5===2&&j===levels-1)stone.box(-w*.37,0,.39*H,w*.3,4,H*.86,{taper:.71});
    else bay(stone,w,H,4,{seg:4,fat:j?.54:.72,top:.77,col:false,back:false});
    stone.box(-w*.48,2,H*.42,2.35,3,H*.92,{taper:.76});
    stone.pop();
   }
   if(x===-145||x===-224||x===-197)overhang(X,Y-5,z+H*levels-.7,w);
   if(R()<.56)mat(X,Y-5,z+H*levels+R.gauss(),2.9);
   for(let j=0;j<7;j++){
    const q=R.range(.5,2.84);
    stone.push(Geo.trs([a+R.gauss()*3,-8-R()*6,q*.43],[R()*.62,R()*.71,R()*PI]));
    stone.box(0,0,0,q*1.61,q*.84,q*.63,{taper:.45});stone.pop();
   }
  }
  stone.pop();
 }
 // Details on the actual tops of the chipped blocks facing the camera.
 const rooms=D.objects.get('Outer wards | exposed rooms').data,raw=new Float32Array(3*rooms.vertices.length);
 rooms.vertices.foreach_get('co',raw);
 for(let i=0;i+71<raw.length;i+=72){
  const x=.5*(raw[i+48]+raw[i+54]),y=.5*(raw[i+49]+raw[i+55]),z=.5*(raw[i+50]+raw[i+56]);
  if(y>70||x>165||z<-19||!safe(x,y,z+13)||R()>.24)continue;
  if(R()<.46)mat(x,y,z+.41,1.72);
  else stem(x,y,z,R.range(6,18),R.range(.12,.3),R.int(0,2));
 }
 const district=await toObject(stone,'Tidal quarter | outer cloisters',{mats:[carbonate,cavern],smooth:false});district.parent=K;
 const coral=await toObject(g,'Tidal quarter | feeding gardens',{mats:[calcite,translucent,light]});coral.parent=K;
 sceneKey('garden_light',[[391,0],[440,0],[465,.31],[492,.91],[581,1.47],[684,2.3],[767,2.9],[841,1.66],[960,.43],[1040,0]]);
 for(const o of [district,coral]){
  channel(o,'hide_render',[[391,1],[440,1],[441,0],[1076,0],[1077,1]]);
  channel(o,'location',[[391,-155],[440,-155],[454,-64],[473,-8],[482,0]],2);
 }
 coral.visible_shadow=false;
 coral.shape_key_add({name:'Rooted'});
 for(let k=0;k<2;k++){
  const key=coral.shape_key_add({name:k?'Undertow':'Surge',from_mix:false}),p=new Float32Array(g.p);
  for(const [a,b,z,h,phase] of wobble)for(let j=a;j<b;j++){
   const v=clamp((p[3*j+2]-z)/h),f=h*v*v*.073,t=phase*.41+v*1.9+k*PI*.5;
   p[3*j]+=f*cos(t);p[3*j+1]+=f*sin(t)*.61;
  }
  key.data.foreach_set('co',p);key.slider_min=-1;
  channel(coral.data.shape_keys,'key_blocks["'+key.name+'"].value',Array.from({length:59},(_,j)=>[439+j*12,sin(j*.35+k*PI*.5)]));
 }
 return [g.n,stone.n,wobble.length];
}

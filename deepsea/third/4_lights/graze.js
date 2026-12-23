import {V,Geo,rng,TAU,lerp,smooth,clamp,noise3,gauss,dsl,material,toObject} from 'core.js';
import {ob,row,cue} from 'world.js';
import {breathe} from 'breath.js';
import {light} from 'sea.js';
const {sin,cos,PI,abs,floor,round,min,max,hypot,exp}=Math;
const {dir,energy=13200,beam=2.57,tilt=-.106,blue=.023,depth=1.18}=params;
await ba.session.open({path:dir+'/../3_city/before_graze.blend'});
const sc=C.scene,sub=ob('vessel'),me=ob('Ridge').data;
const strength=f=>1-smooth(81,121,f),rows=fn=>Array.from({length:121},(_,i)=>[i+1,fn(i+1,strength(i+1))]);
cue('near_wall',rows((f,k)=>k));
const shape=(o,p)=>{
 const q=o.shape_key_add({name:'In the light',from_mix:false});
 q.data.foreach_set('co',p);o.data.update();
 row(o.data.shape_keys,'key_blocks["In the light"].value',rows((f,k)=>k));
};
const read=(arr,field='co',w=3)=>{const p=new Float32Array(arr.length*w);arr.foreach_get(field,p);return p};
const fade=N=>N.attr('near_wall','VIEW_LAYER').fac;
const edge=N=>{
 const [,y]=N.sep(N.coord('Window'));
 return N.map(N.abs(N.minus(y,.52)),.13,.53,1,.18,'SMOOTHSTEP');
};
function replace(mat,fn){
 const nt=mat.node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL');
 const old=out.inputs[0].links[0].from_socket;
 N.put(out,0,N.mixs(fade(N),old,fn(N,old)));
}
// Roll the bow down and sweep a shallow arc over the old wound.
// The last angle and all following keys retain the approved track.
for(const axis of [0,2]){
 const fc=sub.animation_data.action.fcurve_ensure_for_datablock(sub,'rotation_euler',{index:axis});
 for(const key of Array.from(fc.keyframe_points)){
  const f=key.co[0];if(f>=121)continue;
  const a=axis===2?beam-.082*cos(.041*f):tilt-.103*cos(.039*f);
  key.co[1]=lerp(key.co[1],a,strength(f)*(.89+.11*smooth(1,13,f)));
 }
 fc.update();
}
const fan=ob('Pilgrim | torch');
for(const [i,m] of [[0,2.28],[1,1.94],[2,1.19]])row(fan,'scale',rows((f,k)=>lerp(1,m,k)),i);
const key=light('SPOT','Sounding the flank',[0,1.53,.09],{to:[0,10,.09],size:.091,energy,color:[1,.705,.443],angle:31,blend:.987,shadow:true,range:25});
key.parent=sub;key.scale=[1.65,.79,1];
replace(fan.data.materials[0],(N,orig)=>N.mixs(.48,orig,N.glass0()));
row(key.data,'energy',rows((f,k)=>k*(.038+.962*smooth(1,17,f))*energy));
row(key,'hide_render',[[1,0],[120,0],[121,1]]);
const P=read(me.shape_keys.key_blocks.get('Rest').data),Q=P.slice(),lum=new Float32Array(P.length/3),dust=lum.slice();
const width=857;
const W=(x,z)=>smooth(29,16,abs(x))*smooth(-35,-28,z)*smooth(-6,-11,z);
const scar=(x,z)=>z+19.36-.53*(x-6.3)-.21*sin(1.3*x)-.046*sin(x*6.5);
for(let j=113;j<240;j++)for(let i=280;i<642;i++){
 const id=i+j*width,k=id*3,x=P[k],y=P[k+1],z=P[k+2],w=W(x,z);if(!w)continue;
 const d=scar(x,z),groove=gauss(x-6.3,3.3),raised=gauss(d,.36)*.31-gauss(d,.13)*.51;
 const a=j*3.14/(372*.74)-.48;
 const crease=.206*sin(.91*j+.81*sin(.55*x)+1.48*cos(.15*j-.51*x))+.14*noise3(.71*x,.64*j,17)+sin(.536*j+.5*sin(.72*x)+.32*sin(.19*j-.41*x))*.12;
 const extra=depth*w*(.79*(y-25.35)+.17*noise3(.46*x,.26*j,6)+crease+raised*groove);
 Q[k+1]+=extra*sin(a);Q[k+2]+=extra*cos(a);
 dust[id]=groove*gauss(d,.33);
}
shape(ob('Ridge'),Q);
function index(x){
 let a=0,b=856;
 while(b-a>1){const i=(a+b)>>1;if(P[i*3]<x)a=i;else b=i}
 return a+clamp((x-P[3*a])/(P[3*b]-P[3*a]));
}
function xyz(A,u,j){
 const a=floor(u),b=floor(j),k=3*(a+width*b),m=k+3*width;
 return [0,1,2].map(n=>lerp(lerp(A[k+n],A[k+n+3],u-a),lerp(A[m+n],A[m+n+3],u-a),j-b));
}
// A small area of irradiance, in the actual material coordinates of each
// living organ. Real intervening ridges occlude both the gland and its pool.
let points=0;
for(const [name,n,halo] of [['Constellations | light organs',30,false],['Constellations | halo',35,true]]){
 const o=ob(name),p=read(o.data.shape_keys.key_blocks[0].data),dat=read(o.data.attributes.get('dat').data,'color',4);
 for(let i=0;i<p.length;i+=3*n){
  const x=p[i],y=p[i+1],z=(p[i+2]+p[i+3*(n-1)+2])*.5,r=z-p[i+2];
  const w=W(x,z);if(!w)continue;
  const u=index(x),a=round(u);
  let best=1e6,b=0;
  for(let j=120;j<239;j++){
   const k=3*(a+j*width),d=(P[k+1]-y)**2+(P[k+2]-z)**2;
   if(d<best){b=j;best=d;}
  }
  const base=xyz(P,u,b),actual=xyz(Q,u,b),delta=V.sub(actual,base);
  const rad=halo?r/5.6:r;
  const s=lerp(1,halo?.81:.87,w);
  for(let k=i;k<i+3*n;k+=3){
   p[k]=x+(p[k]-x)*s;
   p[k+1]=y+(p[k+1]-y)*s+delta[1]-(.028+rad*.32)*w;
   p[k+2]=z+(p[k+2]-z)*s+delta[2];
  }
  if(halo)continue;
  const power=dat[4*(i/3)+1]*w*(r/.1)**1.24;
  const radius=.145+2.7*r;
  for(let j=b-6;j<=b+6;j++)for(let l=a-6;l<=a+6;l++){
   const id=l+j*width,k=id*3;
   const d=((Q[k]-x)**2+(Q[k+1]-y-delta[1])**2+(Q[k+2]-z-delta[2])**2)/radius**2;
   lum[id]+=power*(exp(-1.45*d)+.134*exp(-.272*d));
  }
  points++;
 }
 shape(o,p);
 replace(o.data.materials[0],(N,orig)=>{
  const d=N.dat(),axis=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')));
  const color=N.mixc(d.c,[.009,.22,.89],[.019,.86,.97]);
  const value=halo?N.times(.032,N.pow(axis,5)):N.plus(.028,N.plus(N.times(.28,N.pow(axis,2.55)),N.times(2.34,N.pow(axis,16))));
  const em=N.emit(color,N.times(edge(N),N.times(d.b,value)));
  return halo?N.adds(N.glass0(),em):N.adds(em,N.add('ShaderNodeBsdfDiffuse',{}, {Color:[.016,.064,.082,1]}).outputs[0]);
 });
}
for(const [name,arr] of [['living',lum],['cicatrix',dust]])me.attributes.new({name,type:'FLOAT',domain:'POINT'}).data.foreach_set('value',arr);
replace(me.materials[0],(N,orig)=>{
 const d=N.dat(),p=N.comb(d.a,d.b,8);
 const tissue=N.noise(p,1.36,4,.61,.36).fac;
 const warp=N.vmath('ADD',p,N.vmath('SCALE',N.noise(p,.34,3,.67).color,undefined,.68));
 const striae=N.noise(N.vmath('MULTIPLY',warp,[.31,2.8,1]),2.24,3,.61,.24).fac;
 const pore=N.voronoi(warp,4.64).dist,open=N.map(pore,.035,.24,1,0,'SMOOTHSTEP');
 const scar=N.attr('cicatrix').fac;
 const ridge=N.plus(N.times(.42,tissue),N.times(.39,striae));
 const h=N.minus(N.plus(ridge,N.times(.24,scar)),N.times(.42,open));
 const normal=N.bump(h,.78,.26);
 const albedo=N.mixc(N.map(ridge,.24,.58),[.013,.017,.019],[.115,.107,.094]);
 const palette=N.mixc(scar,albedo,[.21,.177,.122]);
 const body=N.add('ShaderNodeBsdfDiffuse',{}, {Color:palette,Roughness:.72,Normal:normal}).outputs[0];
 const scattering=N.times(N.map(tissue,.24,.71,.41,1.32),N.times(blue,N.min(5,N.attr('living').fac)));
 const luminous=N.emit([.006,.56,1],scattering);
 const liquid=N.emit([.002,.019,.032],.23);
 const unlit=N.mixs(.28,body,orig);
 return N.mixs(edge(N),liquid,N.adds(unlit,luminous));
});
// Barnacle plates gather on the raised seam, with older chambers in the lee.
const growth=new Geo(),R=rng(7861);
let shells=0;
for(const [x0,z0,n,r0] of [[6.6,-19.5,34,.18],[8.5,-18.1,17,.113],[5.48,-19.97,22,.076],[7.6,-20.96,15,.137],[1.2,-21.4,29,.138],[3,-22,19,.09],[10.16,-14.1,55,.213],[8.6,-15,22,.088],[-2.6,-16.48,64,.124],[-6.8,-23.18,47,.132]]){
 for(let h=0;h<n;h++){
  const dx=R.gauss()*.68,x=x0+dx,z=z0+dx*.36+R.gauss()*.29,u=index(x),r=R.range(.34,1.12)*r0;
  let j=126;
  while(j<226&&xyz(Q,u,j)[2]>z)j++;
  const a=xyz(Q,u,j-1),b=xyz(Q,u,j),v=j-1+clamp((z-a[2])/(b[2]-a[2]));
  const anchor=xyz(Q,u,v);
  const norm=V.norm(V.cross(V.sub(xyz(Q,u+1,v),xyz(Q,u-1,v)),V.sub(xyz(Q,u,v+1),xyz(Q,u,v-1))));
  if(norm[1]<.2)continue;
  const e=V.norm(V.add(norm,[R.gauss()*.21,.01,R.gauss()*.21]));
  growth.push(Geo.along(V.add(anchor,V.mul(norm,-r*.36)),e,r));
  const high=R.range(1.02,1.81);
  growth.lathe([[1.27,-.91],[1.19,.24],[.78,high-.21],[.76,high],[.49,high+.038],[.35,.34],[.005,.33]],16,{mod:(a,i)=>1+sin(a*8+.7)*.07+cos(a*5)*.09+.06*sin(i)});
  growth.pop();shells++;
 }
}
const plates=material('Limpets | calcified ridges',N=>{
 const p=N.coord(),life=N.noise(p,19,3,.64).fac;
 const bare=N.mixc(N.map(life,.17,.74),[.055,.044,.031],[.18,.152,.115]);
 N.out(N.add('ShaderNodeBsdfDiffuse',{}, {Color:bare,Normal:N.bump(life,.42,.041)}).outputs[0]);
});
const colony=await toObject(growth,'Limpets on the scar',{mats:[plates],sharp:32});
colony.parent=ob('Ridge').parent;
breathe(colony,growth.p);
const vanish=colony.shape_key_add({name:'Submerge',from_mix:false});
const q=new Float32Array(growth.p);for(let i=1;i<q.length;i+=3)q[i]-=2.66;
vanish.data.foreach_set('co',q);
row(colony.data.shape_keys,'key_blocks["Submerge"].value',rows((f,k)=>1-k));
row(colony,'hide_render',[[1,0],[119,0],[120,1]]);
sc.frame_set(37);C.view_layer.update();
return {points,shells,sub:sub.location.toArray(),angle:sub.rotation_euler.toArray()};

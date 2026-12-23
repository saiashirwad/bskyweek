import {Geo,TAU,rng,lerp,clamp,toObject,noise3} from 'core.js';
const {sin,cos,abs,max,min,hypot,floor}=Math;
const {dir,shot=3}=params;
await ba.session.open({path:dir+(shot===3?'/../3_city':'')+'/stage.blend'});
const obj=n=>D.objects.get(n),K=obj('Kingdom'),o=obj('Homes | private courtyards'),me=o.data;
// Apply once to the reference stage saved immediately after four.js or climb.js.
if(obj("Buried plinths"))throw Error("Already embedded. Rebuild a clean stage before using footings.js again.");
const skin=obj('Ridge').data,rest=new Float32Array(3*skin.vertices.length);
skin.shape_keys.key_blocks.get('Rest').data.foreach_get('co',rest);
const mat=o.matrix_world.toArray(),S=1/mat[2][2],x0=mat[0][3],h0=mat[2][3];
if(abs(mat[0][1]*S-1)>.001||abs(mat[1][0]*S+1)>.001)throw Error(JSON.stringify(mat));
// Intersect the upper surface at each point around a footing. The negative
// meridian wraps from the start of the array to the last row on the far side.
function height(x,y){
 const a=-x0-y/S,b=-x/S;
 let lo=0,hi=856;
 while(hi-lo>1){const i=(lo+hi)>>1;if(rest[i*3]<a)lo=i;else hi=i;}
 const u=clamp((a-rest[lo*3])/(rest[hi*3]-rest[lo*3]));
 function sample(j,k){
  const i=(lo+857*((j+372)%372))*3+k;
  return lerp(rest[i],rest[i+3],u);
 }
 let j=42;const sign=b<0?-1:1;
 while(j>-24&&j<174&&sign*(sample(j,1)-b)<0)j+=sign;
 const t=clamp((b-sample(j-sign,1))/(sample(j,1)-sample(j-sign,1)));
 return (lerp(sample(j-sign,2),sample(j,2),t)-h0)*S;
}
const v=new Float32Array(3*me.vertices.length);me.vertices.foreach_get('co',v);
const R=rng(917),marl=new Geo(),ruin=new Geo();
let towers=0,buried=0,exposed=0,piers=0,stumps=0,heaps=0,lowest=0;
function deposit(x,y,r){
 const phase=TAU*R(),lobe=R.range(2.31,3.77);
 marl.surf(21,6,(u,t)=>{
  const a=u*TAU,d=r*(.62+(lobe-.62)*t)*(1+.16*sin(a*3+phase)+.09*sin(7*a-phase));
  const X=x+d*cos(a),Y=y+d*sin(a),Z=height(X,Y);
  return [X,Y,Z+(1-t)**2*(22+.44*r)+2.3*noise3(X*.19,Y*.19,6)-3-16*t**5];
 },{wrapU:true,flip:true});heaps++;
 if(R()<.21&&x<-168){
  const X=x-r*1.81,Y=y+r*.57,Z=height(X,Y),w=r*R.range(.38,.74),h=R.range(6,14);
  ruin.push(Geo.trs([X,Y,Z],[R.range(-.24,.24),.09,R()*TAU]));
  ruin.lathe([[w*1.12,-46],[w,h-3],[w*1.13,h-2],[w*1.1,h],[w*.72,h],[w*.64,h-7],[.01,h-7]],11);
  ruin.pop();stumps++;
 }
}
// Each drum has fourteen rings, rising 75 units from the foot to the first
// cornice. Match the repeated apex as well so the shaft itself stays untouched.
for(let k=0;k+420<=v.length;){
 const z=v[k+2];let n=1;
 while(n<=30&&v[k+3*n+2]===z)n++;
 if(n<10||n>30||k+42*n>v.length||abs(v[k+3*n+2]-z-75)>.005||v[k+39*n]!==v[k+39*n+3]){k+=3;continue;}
 const x=v[k+39*n],y=v[k+39*n+1],r=hypot(v[k]-x,v[k+1]-y);towers++;
 // Upper lanterns are already embedded in their parent drums.
 if(z+75<19){
  const ground=height(x,y);let bottom=ground;
  for(let j=0;j<n;j++)bottom=min(bottom,height(v[k+3*j],v[k+3*j+1]));
  if(z>bottom-30){
   const base=bottom-39;
   lowest=min(base,lowest);buried++;if(z>bottom)exposed++;
   for(let j=0;j<n;j++){
    const i=k+3*j;
    v[i]=x+(v[i]-x)*1.38;v[i+1]=y+(v[i+1]-y)*1.38;v[i+2]=base;
   }
   if(x<0&&ground<v[k+39*n+2]-2)deposit(x,y,r);
  }
 }
 k+=42*n;
}
// The lower ends of the 92-unit viaduct piers are distinct from the rings.
for(let i=0;i+72<=v.length;i+=3){
 if(abs(v[i+3]-v[i]-6)>.001||abs(v[i+8]-v[i+2]-92)>.001||abs(v[i+16]-v[i+1]-5)>.001)continue;
 const z=v[i+2],base=height(v[i]+3,v[i+1]+2.5)-31;
 if(base<z){
  for(let j=0;j<24;j++)if(abs(v[i+j*3+2]-z)<.001)v[i+j*3+2]=base;
  piers++;
 }
 i+=69;
}
if(towers<300||!buried)throw Error(JSON.stringify({towers,buried,mat}));
me.vertices.foreach_set('co',v);me.update();
for(const [g,name,m] of [[marl,'Windblown silt',skin.materials[0]],[ruin,'Buried plinths',me.materials[0]]]){
 if(!g.n)continue;
 if(g===marl)for(let j=0;j<g.n;j++){g.dat[4*j]=-x0-g.p[3*j+1]/S;g.dat[4*j+1]=-g.p[3*j]/S;}
 const q=await toObject(g,name,{mats:[m],smooth:g===marl});q.parent=K;
}
obj("Near | columns").hide_render=true;
C.view_layer.update();return {mat,towers,exposed,buried,piers,heaps,stumps,lowest};

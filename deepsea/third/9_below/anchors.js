import {V,clamp} from 'core.js';
await ba.session.open({path:params.dir+'/'+params.open+'.blend'});
const sc=C.scene,rig=D.objects.get('Sounding');
const {floor,min,max,abs,hypot}=Math;
const read=arr=>{const v=new Float32Array(arr.length*3);arr.foreach_get('co',v);return v;};
const vector=(a,i)=>[a[3*i],a[3*i+1],a[3*i+2]];
function geometry(name){
 const o=D.objects.get(name),keys=o.data.shape_keys.key_blocks;
 const a=read(keys[0].data);
 const d=['Gliding fluke','Tension in the back','Weight at the breast','Fin sweep','Fin foreshortening'].map(s=>{
  const k=keys.get(s);
  if(!k)return new Float32Array(a.length);
  const p=read(k.data);
  for(let i=0;i<p.length;i++)p[i]-=a[i];
  return p;
 });
 return {o,a,d,keys};
}
const body=geometry('The carrier');
const weed=geometry('Hanging gardens');
const silt=geometry('A little of the city falls');
const blade=read(weed.keys.get('Pectoral').data);
const fin0=218*455,fin1=fin0+32*75;
// For each root, find the closest point in the two triangles of the
// surrounding grid cells. Track those same barycentric coordinates.
function bind(p,fin){
 const a=fin?fin0:0,end=fin?fin1:fin0,step=fin?32:218;
 const v=body.a;let best=Infinity,id=0;
 for(let i=a;i<end;i++){
  const d=(v[3*i]-p[0])**2+(v[3*i+1]-p[1])**2+(v[3*i+2]-p[2])**2;
  if(d<best){best=d;id=i;}
 }
 let joint={vs:[id,id,id],weights:[1,0,0]};
 for(const top of [id,id-step])for(const i of [top,top-1]){
  if(i<a||i+step+1>=end)continue;
  for(const vs of [[i,i+1,i+step+1],[i,i+step,i+step+1]]){
   const [q,r,s]=vs.map(j=>vector(v,j)),u=V.sub(r,q),w=V.sub(s,q),t=V.sub(p,q);
   const b=V.dot(u,w),a0=V.dot(u,u),c=V.dot(w,w),e=V.dot(t,u),f=V.dot(t,w);
   const den=a0*c-b*b;if(abs(den)<.0001)continue;
   const l=clamp((c*e-b*f)/den),m=clamp((a0*f-b*e)/den,0,1-l);
   const rem=V.sub(t,V.add(V.mul(u,l),V.mul(w,m)));
   const d=V.dot(rem,rem);
   if(d<best){best=d;joint={vs,weights:[1-l-m,l,m]};}
  }
 }
 return joint;
}
const links=[];
for(let i=0;i<weed.a.length/3;i+=30){
 const p=vector(weed.a,i);p[1]=(p[1]+weed.a[3*i+4])*.5;p[2]-=12;
 const fin=abs(blade[3*i+2]-weed.a[3*i+2])>.001;
 links.push({joint:bind(p,fin),obj:weed,i,kind:fin?'wing':'belly'});
}
for(let j=0;j<6;j++)for(let k=0;k<15;k++){
 const i=420*j+k,p=vector(silt.a,i);p[0]-=22;
 links.push({joint:bind(p,false),obj:silt,i,kind:'silt'});
}
const slip={silt:0,wing:0,belly:0};
for(const l of links){
 const {vs,weights}=l.joint;
 let bound=0;
 for(let k=0;k<5;k++){
  const p=l.obj.d[k],v=body.d[k];
  const dp=vector(p,l.i);
  for(let j=0;j<3;j++)for(let c=0;c<3;c++)dp[c]-=weights[j]*v[vs[j]*3+c];
  bound+=V.len(dp)*[1,1,1,.16,.014][k];
 }
 slip[l.kind]=max(slip[l.kind],bound*.216);
}
let pinned=0,drift=0;
for(let i=0;i<fin0;i++){
 const [x,y,z]=vector(body.a,i);
 if(z< -125||y< -685||y>1320||Math.abs(x)>381)continue;
 pinned++;drift=max(drift,body.d.reduce((a,v)=>a+V.len(vector(v,i)),0)*.216);
}
const children=['Homes | a light in every hand','Homes | a light in every hand.001','Homes | a light in every hand.002','Homes | private courtyards','Homes | light held in the water','Aureole','Survey vessel','The carrier','On the scar','Hanging gardens','A little of the city falls'];
const loose=children.filter(s=>D.objects.get(s).parent?.name!==rig.name);
return {count:links.length,slip,pinned,drift,loose};

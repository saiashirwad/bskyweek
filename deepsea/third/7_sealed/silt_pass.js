// Keep each flake's scale fixed for the entire take. Reserve clear water
// around the full camera path, including possible drift and wraparound.
import {V,smooth} from 'core.js';
const {min,max,hypot,sqrt}=Math;
const reports=[];
for(const shot of [7,8]){
 const dir=params.root+'/third/'+(shot===7?'7_sealed':'8_statues');
 await ba.session.open({path:dir+'/before_silt.blend'});
 const sc=C.scene,cam=sc.camera,silt=D.objects.get('Silt for the well'),src=silt.data;
 const n=src.vertices.length,positions=new Float32Array(n*3);
 src.vertices.foreach_get('co',positions);
 const path=[];
 for(let f=1;f<=sc.frame_end;f++){
  const t=(f-1)/24;
  let eye,target;
  if(shot===7){
   const u=1-smooth(2.15,10.27,t),v=smooth(0,14,t),h=21.6*u+.32;
   eye=[-34+21*v,41+20*v,-221+h+1.05];target=[3.25-1.45*v,81,-221+h-.41];
  }else{
   const u=.24*t/14+.76*smooth(-.6,14.9,t);
   eye=[-30+22*u,-17+35*u,-404+17.5-4.92*u];target=[0,38.7,-404+13.23];
  }
  if(f===1||f%24===0||f===sc.frame_end){
   sc.frame_set(f);if(V.len(V.sub(cam.location.toArray(),eye))>.003)throw Error('Unexpected camera path '+f);
  }
  path.push([...eye,.25*V.len(V.sub(eye,target))]);
 }
 sc.frame_set(1);
 const props=[['rot','FLOAT_VECTOR',3,'vector'],['scl','FLOAT_VECTOR',3,'vector'],['idx','INT',1,'value'],['tint','FLOAT',1,'value']];
 const data=props.map(([name,type,len,key])=>{
  const a=type==='INT'?new Int32Array(n):new Float32Array(n*len);
  src.attributes.get(name).data.foreach_get(key,a);return a;
 });
 const scale=data[1],indices=data[2];
 const forms=Array.from(D.collections.get('Silt for the well lib').objects);
 const radii=forms.map(o=>{
  const a=new Float32Array(o.data.vertices.length*3);o.data.vertices.foreach_get('co',a);let r=0;
  for(let j=0;j<a.length;j+=3)r=max(r,hypot(a[j],a[j+1],a[j+2]));
  return r;
 });
 const size=shot===7?[66,30,39]:[82,50,35],center=shot===7?[-3,65,-215]:[0,23,-392];
 const duration=sc.frame_end/24,span=[.085*duration,.014*duration,-.177*duration];
 // A sphere's maximum projected diameter increases at the frame corners.
 const lens=1920*cam.data.lens/cam.data.sensor_width;
 const projection=2*lens*(1+1.09*(960**2+402**2)/(lens*lens));
 const keep=[];let resized=0,maxPx=0,least=1e6;
 for(let i=0;i<n;i++){
  const p=positions.subarray(3*i,3*i+3);
  let boxes=[[]];
  for(let k=0;k<3;k++){
   const lo=center[k]-.5*size[k],hi=lo+size[k],a=p[k]+min(0,span[k]),b=p[k]+max(0,span[k]);
   const ranges=[[max(a,lo),min(b,hi)]];
   if(a<lo)ranges.push([a+size[k],hi]);
   if(b>hi)ranges.push([lo,b-size[k]]);
   boxes=boxes.flatMap(row=>ranges.map(([l,h])=>[...row,l-.18,h+.18]));
  }
  let d2=1e9,discard=false;
  for(const [xl,xh,yl,yh,zl,zh] of boxes){
   for(const [x,y,z,cut] of path){
    const dx=max(0,xl-x,x-xh),dy=max(0,yl-y,y-yh),dz=max(0,zl-z,z-zh);
    const dd=dx*dx+dy*dy+dz*dz;
    if(dd<(cut+.12)**2){discard=true;break}
    d2=min(d2,dd);
   }
   if(discard)break;
  }
  if(discard)continue;
  keep.push(i);
  const r=radii[indices[i]],distance=sqrt(d2)-.08;
  const cap=2.86*distance/(projection*r);
  if(scale[i*3]>cap){resized++;scale.fill(cap,i*3,i*3+3)}
  maxPx=max(maxPx,scale[i*3]*r*projection/distance);least=min(least,distance);
 }
 const mesh=D.meshes.new('Silt | distant suspended particles');
 mesh.vertices.add(keep.length);
 const subset=(array,len)=>{
  const out=new array.constructor(keep.length*len);
  for(let k=0;k<keep.length;k++)for(let j=0;j<len;j++)out[k*len+j]=array[keep[k]*len+j];
  return out;
 };
 mesh.vertices.foreach_set('co',subset(positions,3));
 props.forEach(([name,type,len,key],j)=>mesh.attributes.new({name,type,domain:'POINT'}).data.foreach_set(key,subset(data[j],len)));
 mesh.update();silt.data=mesh;
 const material=forms[0].data.materials[0],nt=material.node_tree;
 const emission=Array.from(nt.nodes).find(o=>o.bl_idname==='ShaderNodeEmission');
 const strength=emission.inputs.get('Strength'),old=strength.links[0].from_socket;
 const half=nt.nodes.new('ShaderNodeMath');half.operation='MULTIPLY';half.inputs[1].default_value=.5;
 nt.links.new(old,half.inputs[0]);nt.links.new(half.outputs[0],strength);
 C.view_layer.update();await ba.session.save({path:dir+'/silt.blend'});
 reports.push({shot,n,removed:n-keep.length,resized,maxPx,least,radii,material:material.name});
}
return reports;

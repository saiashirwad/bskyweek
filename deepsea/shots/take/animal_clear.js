// Conservative point-to-face-box bound. Each segment of the pullback has its own enclosing box.
// A positive gap from these boxes rules out intersections between exact frames too.
import {take} from './take.js';
const {max,min,hypot,sqrt}=Math;
const pts=Array.from({length:385},(_,i)=>take(12.5+i/96).eye);
const path=pts.slice(1).map(([x,y,z],i)=>{
 const [a,b,c]=pts[i];return [min(a,x),max(a,x),min(b,y),max(b,y),min(c,z),max(c,z)];
});
const results=[];
for(const n of ['Broken towers','Drowned arcade','Rooms without roofs','Rubble in the lanes','Windrows of silt','Outer wards | exposed rooms','Outer wards | fallen stone','Outer wards | broken keeps']){
 const o=D.objects.get(n),m=o.data,p=new Float32Array(m.vertices.length*3),v=new Int32Array(m.loops.length),start=new Int32Array(m.polygons.length);
 m.vertices.foreach_get('co',p);m.loops.foreach_get('vertex_index',v);m.polygons.foreach_get('loop_start',start);
 if(o.parent.name==='Carrier')for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1];p[i]=-20*y;p[i+1]=340-20*x;p[i+2]=20*p[i+2]-48;
 }
 let best=100*100;
 for(let j=0;j<start.length;j++){
  let lx=1e4,rx=-1e4,ly=1e4,ry=-1e4,lz=1e4,rz=-1e4;
  for(let k=start[j];k<(start[j+1]??v.length);k++){
   const b=v[k]*3,x=p[b],y=p[b+1],z=p[b+2];lx=min(lx,x);rx=max(rx,x);ly=min(ly,y);ry=max(ry,y);lz=min(lz,z);rz=max(rz,z);
  }
  if(ly>-39||lx>63||rz< -57)continue;
  for(let i=0;i<path.length;i++){
   const a=path[i];if(a[1]<lx-100||a[3]<ly-100)break;
   const dx=max(lx-a[1],a[0]-rx,0),dy=max(ly-a[3],a[2]-ry,0),dz=max(lz-a[5],a[4]-rz,0);
   best=min(best,dx*dx+dy*dy+dz*dz);
  }
 }
 results.push([n,sqrt(best)]);
}
return results;

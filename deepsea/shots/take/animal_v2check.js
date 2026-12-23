// A conservative clearance bound, per polygon, across every visible linear camera segment.
import {take} from './take.js';
const sc=C.scene,pose=[],obj=n=>D.objects.get(n);
const {min,max,hypot}=Math;
const loc=sc.camera.animation_data.action,curves=[0,1,2].map(index=>loc.fcurve_ensure_for_datablock(sc.camera,'location',{index}));
let dev=0;
for(let f=301;f<=817;f++){
 const p=curves.map(c=>c.evaluate(f)),ref=take((f-1)/24).eye;
 dev=max(dev,hypot(...p.map((v,i)=>v-ref[i])));pose[f]=p;
}
const camera=[];
for(let f=470;f<793;f++){
 const [x,y,z]=pose[f],[a,b,c]=pose[f+1];
 camera.push([min(x,a),min(y,b),min(z,c),max(x,a),max(y,b),max(z,c),f]);
}
const reports=[];
for(const o of Array.from(sc.objects)){
 if(!/^(Burial |Basilica |Wards )/.test(o.name))continue;
 const m=o.data,P=new Float32Array(3*m.vertices.length),fv=new Int32Array(m.loops.length),starts=new Int32Array(m.polygons.length);
 m.vertices.foreach_get('co',P);m.loops.foreach_get('vertex_index',fv);m.polygons.foreach_get('loop_start',starts);
 let d2=1e10,fmin,rad=1e8,inter=1e9;
 for(let i=0;i<starts.length;i++){
  const k=starts[i],end=starts[i+1]??fv.length;
  let x0=1e5,y0=1e5,z0=1e5,x1=-1e5,y1=-1e5,z1=-1e5;
  let ax=0,ay=0;
  for(let j=k;j<end;j++){
   const l=fv[j]*3,x=P[l],y=P[l+1],z=P[l+2];
   ax+=x;ay+=y-640;x0=min(x0,x);y0=min(y0,y);z0=min(z0,z);x1=max(x1,x);y1=max(y1,y);z1=max(z1,z);
  }
  const r=hypot(ax,ay);ax/=r;ay/=r;
  for(let j=k;j<end;j++){
   const l=fv[j]*3;rad=min(rad,P[l]*ax+(P[l+1]-640)*ay);
  }
  // The reveal only changes y and z and remains within the kingdom’s rectangular envelope.
  for(let q=0;q<67;q++)inter=min(inter,x0-camera[q][3]);
  for(let q=67;q<camera.length;q++){
   const a=camera[q];
   const dx=max(x0-a[3],a[0]-x1,0),dy=max(y0-a[4],a[1]-y1,0),dz=max(z0-a[5],a[2]-z1,0),d=dx*dx+dy*dy+dz*dz;
   if(d<d2){d2=d;fmin=a[6];}
  }
 }
 reports.push([o.name,inter,Math.sqrt(d2),fmin,rad]);
}
return {dev,reports};

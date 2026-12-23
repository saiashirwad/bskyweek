const counts=[];
for(const name of ['Broken towers','Drowned arcade','Rooms without roofs','Rubble in the lanes','Windrows of silt','Outer wards | exposed rooms','Outer wards | fallen stone','Outer wards | broken keeps','Seabed','Road | lee bank','Saddle | mantle','Ridge | last ramparts']){
 const o=D.objects.get(name),m=o.data,p=new Float32Array(m.vertices.length*3),old=o.parent?.name==='Carrier';
 m.vertices.foreach_get('co',p);
 let n=0,high=0,i0=1e6,lo=999;
 for(let i=0;i<p.length;i+=3){
  const x=old?-20*p[i+1]:p[i],y=old?-300-20*p[i]:p[i+1]-640,d=Math.hypot(x,y);
  if(d<149){lo=Math.min(lo,d);n++;i0=Math.min(i0,i/3);if((old?p[i+2]-2.4:p[i+2])>=0)high++;}
 }
 counts.push([name,n,high,i0,lo]);
}
return counts;

const sc=C.scene;sc.frame_set(757);C.view_layer.update();let out=[];
const k=D.objects.get('Kingdom').matrix_world.inverted();
for(const o of Array.from(sc.objects)){
 if(o.type!=='MESH'||o.hide_render||o.data.vertices.length<180)continue;
 const m=o.data,p=new Float32Array(m.vertices.length*3);m.vertices.foreach_get('co',p);
 const a=k.matmul(o.matrix_world).toArray();
 let near=0,top=-999,low=999,high=-1;
 for(let i=0;i<p.length;i+=3){
  const f=j=>p[i]*a[j][0]+p[i+1]*a[j][1]+p[i+2]*a[j][2]+a[j][3],x=f(0),y=f(1)-640,z=f(2);
  const d=Math.hypot(x,y),u=Math.atan2(y,x)+Math.PI*2;
  if(d<155||d>271||z<-15||u>3.75||u<3.32)continue;
  near++;top=Math.max(z,top);low=Math.min(low,d);high=Math.max(high,d);
 }
 if(near)out.push([o.name,near,...[top,low,high].map(Math.round)]);
}
return out;

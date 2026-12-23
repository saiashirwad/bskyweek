const s=C.scene,r=D.objects.get('Ridge'),m=r.data;
s.frame_set(1033);C.view_layer.update();
const w=r.matrix_world.toArray(),a=s.camera.matrix_world.inverted().matmul(r.matrix_world).toArray(),lens=s.camera.data.lens/s.camera.data.sensor_width;
const p=new Float32Array(m.vertices.length*3),k=m.shape_keys.key_blocks;
k.get('Rest').data.foreach_get('co',p);
for(const t of Array.from(k).slice(1)){
 const q=new Float32Array(p.length),b=new Float32Array(p.length);
 k.get('Rest').data.foreach_get('co',b);t.data.foreach_get('co',q);
 for(let i=0;i<p.length;i++)p[i]+=(q[i]-b[i])*t.value;
}
const edge=[];
for(let i=0;i<p.length;i+=3){
 const x=p[i],y=p[i+1],z=p[i+2],T=([X,Y,Z,l])=>X*x+Y*y+Z*z+l;
 const [u,v,d]=a.map(T),px=.5-lens*u/d,py=.5+16/9*lens*v/d,j=Math.floor(px*32);
 if(d>0||j<0||j>12)continue;
 if(!edge[j]||edge[j][0]>py)edge[j]=[py,...w.slice(0,3).map(T)];
}
const props=['sun_disc','throat','pale_water','sea_life','burial','eddies','plankton','haze_density','depth_lighting'];
const data=[817,925,973,1005,1033,1103,1145,1157,1191,1213].map(f=>{s.frame_set(f);return [f,...props.map(k=>s[k])]});
return {edge,props,data,world:w,fov:lens,lights:Array.from(s.objects).filter(o=>o.type==='LIGHT'&&!o.hide_render&&o.data.energy>0).map(o=>[o.name,o.data.energy]).slice(0,30)};

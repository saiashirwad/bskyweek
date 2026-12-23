// Sample the actual pullback geometry without requesting another rendered image.
const grids=[];
for(const [name,nx,sx,sy] of [['Ridge',857,3,2],['Seabed',461,4,5],['Road | lee bank',461,4,2],['Saddle | mantle',258,2,2]]){
 const o=D.objects.get(name),m=o.data,p=new Float32Array(m.vertices.length*3),q=new Float32Array(p.length);
 (m.shape_keys?.key_blocks[0].data??m.vertices).foreach_get('co',p);
 const key=m.shape_keys?.key_blocks.get('Shore');if(key)key.data.foreach_get('co',q);
 const data=[],ny=m.vertices.length/nx;
 for(let j=0;j<ny+sy-1;j+=sy){
  const row=[];for(let i=0;i<nx+sx-1;i+=sx){
   const k=3*(Math.min(i,nx-1)+nx*Math.min(j,ny-1));
   const x=p[k],y=p[k+1],z=p[k+2];
   const v=name==='Ridge'?[-20*y,340-20*x,(z-2.4)*20]:[x,y,z,key?q[k+2]-z:0];
   row.push(v.map(a=>Math.round(a*100)/100));
  }data.push(row);
 }
 grids.push({name,data});
}
fs.write('animal_topology.json',JSON.stringify(grids));
return grids.map(g=>[g.name,g.data.length,g.data[0].length]);

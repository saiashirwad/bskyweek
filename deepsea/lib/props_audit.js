// Audit saved library objects without changing any saved files.
await ba.session.reset({width:1600,height:900,fps:30})
const rows=[]
for(const key of params.files){
 const path=params.root+'/assets/'+key+'.blend'
 const list=D.libraries.load(path).objects
 const obs=D.libraries.load(path,{objects:list}).objects
 for(const ob of obs){
   const m=ob.data,n=m.vertices.length,dat=m.attributes.get('dat'),values=new Float32Array(4*n)
   dat.data.foreach_get('color',values)
   const lo=[2,2,2,2],hi=[-1,-1,-1,-1]
   for(let i=0;i<values.length;i++){
     lo[i%4]=Math.min(lo[i%4],values[i]);hi[i%4]=Math.max(hi[i%4],values[i])
   }
   const edge=new Int32Array(m.loops.length),count=new Int32Array(m.edges.length),pos=new Float32Array(n*3),vertex=new Int32Array(edge.length),lengths=new Int32Array(m.polygons.length)
   m.vertices.foreach_get('co',pos);m.loops.foreach_get('edge_index',edge);m.loops.foreach_get('vertex_index',vertex);m.polygons.foreach_get('loop_total',lengths)
   const signs=new Int32Array(count.length)
   let q=0,outside=0,misoriented=0,overlap=0,unused=0
   const p=new Int32Array(n).fill(-1)
   function root(i){if(p[i]<0)p[i]=i;while(p[i]!==i){p[i]=p[p[i]];i=p[i]}return i}
   for(let j=0;j<lengths.length;j++){
     const k=lengths[j]
     for(let i=0;i<k;i++){
       const e=edge[q+i],a=vertex[q+i],b=vertex[q+(i+1)%k]
       count[e]++; signs[e]+=a<b?1:-1
       const u=root(a),v=root(b);p[v]=u
     }
     q+=k
   }
   const vol=new Float64Array(n)
   q=0
   for(let j=0;j<lengths.length;j++){
     const k=lengths[j],a=3*vertex[q],u=root(vertex[q])
     for(let i=1;i<k-1;i++){
       const b=3*vertex[q+i],c=3*vertex[q+i+1]
       vol[u]+=pos[a]*(pos[b+1]*pos[c+2]-pos[b+2]*pos[c+1])+pos[a+1]*(pos[b+2]*pos[c]-pos[b]*pos[c+2])+pos[a+2]*(pos[b]*pos[c+1]-pos[b+1]*pos[c])
     }
     q+=k
   }
   let neg=0,parts=0,minZ=Infinity,maxZ=-Infinity
   for(let i=0;i<n;i++){
     if(p[i]===-1)unused++
     if(p[i]===i){parts++;if(vol[i]<=0)neg++}
     minZ=Math.min(minZ,pos[3*i+2]);maxZ=Math.max(maxZ,pos[3*i+2])
   }
   for(let i=0;i<count.length;i++){
     if(count[i]<2)outside++;if(count[i]>2)overlap++;if(signs[i]!==0)misoriented++
   }
   rows.push({name:ob.name,n,parts,neg,outside,overlap,misoriented,unused,lo,hi,minZ,maxZ,type:dat.data_type,domain:dat.domain,mats:Array.from(m.materials).map(x=>x.name)})
 }
}
return rows

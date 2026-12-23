// Split ambiguous surface-net saddles into disjoint edge fans. For each pair
// of opposing half edges, offset the common midpoint toward that face pair.
export function splitSaddles(g,first,base){
 const n=g.n,offset=g.fs.slice(0,first).reduce((s,v)=>s+v,0)
 const end=g.fv.length, half=new Map(), f=g.fv
 const next=i=>offset+((i-offset)&~3)+((i-offset+1)&3)
 for(let i=offset;i<end;i++){
   const a=f[i],b=f[next(i)],k=a*n+b
   if(!half.has(k))half.set(k,i)
   else{
     const h=half.get(k)
     if(typeof h==='number')half.set(k,[h,i]);else h.push(i)
   }
 }
 const pair=new Map(),par=new Int32Array(end-offset)
 for(let i=0;i<par.length;i++)par[i]=i
 function root(i){while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i}
 function join(i,j){par[root(i-offset)]=root(j-offset)}
 function match(i,j){
   join(i,next(j));join(j,next(i))
 }
 for(const [key,h] of half){
   const a=Math.floor(key/n),b=key%n
   if(a>b)continue
   const back=half.get(b*n+a)
   if(typeof h==='number'){match(h,back);continue}
   for(let k=0;k<h.length;k++){
     const i=h[k],j=back[k]
     match(i,j)
     const pos=[0,1,2].map(t=>.435*(g.p[3*a+t]+g.p[3*b+t])+.065*(g.p[3*f[next(next(i))]+t]+g.p[3*f[next(next(j))]+t]))
     const tag=g.dat[a*4+3],m=g.vert(...pos);g.dat[m*4+3]=tag
     pair.set(i,m);pair.set(j,m)
   }
 }
 const old=new Int32Array(n).fill(-1),id=new Map(),v=[]
 for(let i=offset;i<end;i++){
   const a=f[i],r=root(i-offset)
   if(old[a]<0)old[a]=r
   if(r!==old[a]&&!id.has(r)){
     const m=g.vert(g.p[3*a],g.p[3*a+1],g.p[3*a+2])
     g.dat[m*4+3]=g.dat[a*4+3]
     id.set(r,m)
   }
   v.push(id.get(r)??a)
   if(pair.has(i)){
     v.push(pair.get(i))
     g.fs[first+Math.floor((i-offset)/4)]++
   }
 }
 f.length=offset
 // Splitting a pinched neck can release a closed chip. Keep the main carved solid.
 const P=new Int32Array(g.n-base),counts=new Int32Array(P.length)
 for(let i=0;i<P.length;i++)P[i]=i
 function island(i){while(P[i]!==i){P[i]=P[P[i]];i=P[i]}return i}
 let cursor=0
 for(let k=first;k<g.fs.length;k++){
   const s=g.fs[k],a=island(v[cursor]-base)
   for(let j=1;j<s;j++)P[island(v[cursor+j]-base)]=a
   cursor+=s
 }
 let best=0
 for(let i=0;i<P.length;i++){const h=island(i);if(++counts[h]>counts[best])best=h}
 const map=new Int32Array(P.length)
 let dst=base
 for(let i=0;i<P.length;i++)if(island(i)===best){
   for(let j=0;j<3;j++)g.p[3*dst+j]=g.p[3*(base+i)+j]
   for(let j=0;j<4;j++)g.dat[4*dst+j]=g.dat[4*(base+i)+j]
   map[i]=dst++
 }
 g.p.length=3*dst;g.dat.length=4*dst
 cursor=0;dst=first
 for(let k=first;k<g.fs.length;k++){
   const s=g.fs[k]
   if(island(v[cursor]-base)===best){
     g.fs[dst++]=s
     for(let j=0;j<s;j++)f.push(map[v[cursor+j]-base])
   }
   cursor+=s
 }
 g.fs.length=dst;g.fm.length=dst
}
// Every part is closed, so signed volume determines its winding even after wear.
export function orient(g){
 const p=g.p,f=g.fv,n=g.n,par=new Int32Array(n),vol=new Float64Array(n)
 for(let i=0;i<n;i++)par[i]=i
 function root(i){while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i}
 let q=0
 for(const k of g.fs){
   const a=root(f[q])
   for(let j=1;j<k;j++)par[root(f[q+j])]=a
   q+=k
 }
 q=0
 for(const k of g.fs){
   const a=3*f[q],u=root(f[q])
   for(let j=1;j<k-1;j++){
     const b=3*f[q+j],c=3*f[q+j+1]
     vol[u]+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])+p[a+1]*(p[b+2]*p[c]-p[b]*p[c+2])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])
   }
   q+=k
 }
 q=0
 for(const k of g.fs){
   if(vol[root(f[q])]<0)for(let j=0;j<k/2;j++){
     const v=f[q+j];f[q+j]=f[q+k-1-j];f[q+k-1-j]=v
   }
   q+=k
 }
}

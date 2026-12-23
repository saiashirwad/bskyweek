const m={};
for(const o of C.scene.objects){
 if(o.type!=='MESH')continue;
 const k=o.data.name;m[k]??=[0,o.data.polygons.length];m[k][0]++;
}
return Object.entries(m).map(([k,[n,b]])=>[k,n,b,n*b]).sort((a,b)=>b[3]-a[3]).slice(0,24);

const m=D.objects.get('Broken towers').data,p=new Float32Array(3*m.vertices.length);m.vertices.foreach_get('co',p);
const indices=[0,1402,4707,7913,11037,14641,18085,21771,24436,28459,33503,36168,38431,41096,44142,47045,47653,54373];
const out=[];
for(let j=1;j<indices.length;j++){
 let x=0,y=0,z=-888,lo=9999,hi=-888;
 const n=indices[j]-indices[j-1];
 for(let i=indices[j-1]*3;i<indices[j]*3;i+=3){
  const a=-20*p[i+1],b=340-20*p[i],d=Math.hypot(a,b-640);
  x+=a/n;y+=b/n;z=Math.max(z,(p[i+2]-2.4)*20);lo=Math.min(lo,d);hi=Math.max(hi,d);
 }
 out.push([j-1,x,y,z,lo,hi].map(Math.round));
}
return out;

const tracks=[];
for(const a of Array.from(D.actions)){
 if(!a.users)continue;
 for(const fc of Array.from(a.layers[0].strips[0].channelbags[0].fcurves)){
  const k=fc.keyframe_points,n=k.length;if(!n||k[n-1].co[0]<1100)continue;
  const p=fc.data_path;
  const pts=new Float32Array(n*2);k.foreach_get('co',pts);
  tracks.push([a.name,p,n,Array.from(pts).slice(-Math.min(14,2*n)).map(x=>+x.toFixed(3))]);
 }
}
const fin=D.objects.get('Pectoral'),sc=C.scene;
return {tracks,fin:[fin.parent.name,fin.parent.scale.toArray(),fin.scale.toArray(),fin.location.toArray(),fin.data.vertices.length],lights:Array.from(sc.objects).filter(o=>o.type==='LIGHT'&&!o.name.startsWith('Lamp ')).map(o=>[o.name,o.data.type,o.data.energy,o.data.use_shadow,o.location.toArray(),o.rotation_euler.toArray()])};

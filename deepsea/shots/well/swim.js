import {Geo,rng,pad,material,TAU,toObject,lerp} from 'core.js';
const R=rng(142),sc=C.scene;
const vein=material('Bell | dusk',N=>{
  const d=N.dat(),s=N.map(d.b,.3,1,.61,.27);
  N.out(N.glass0(N.comb(s,N.times(s,1.05),N.times(s,1.09))));
},{blend:true});
const mats=['Lantern bell Nacre','Oral folds Nacre','Threads Nacre'].map(name=>D.materials.get(name));
for(const [i,m] of mats.entries()){
 const n=m.node_tree.nodes;
 const k=Array.from(n).find(o=>o.bl_idname==='ShaderNodeMapRange'&&o.inputs.get('To Max').default_value>2.9);
 k.inputs.get('From Min').default_value=.42;k.inputs.get('From Max').default_value=.94;
 k.inputs.get('To Min').default_value=.22;k.inputs.get('To Max').default_value=[3.45,5.2,6.8][i];
}
for(let i=0;i<8;i++){
 const g=new Geo(),r=R.range(.81,1.07),h=R.range(1.06,1.46),seg=30;
 const skirt=(u,t)=>{
   const a=u*TAU,lobe=Math.cos(10*a),radius=r*(Math.sin(t*1.72)**.83+.035*lobe*t**4);
   return [radius*Math.cos(a),radius*Math.sin(a),h*(1-t**1.85)-.16+.055*lobe*t**5,u,t,0,t<.53?.76:1];
 };
 g.surf(seg,13,skirt,{flip:true});
 g.mat=3;
 g.surf(seg,4,(u,t)=>{
   const [x,y,z]=skirt(u,1);
   return [x*t,y*t,z+.37*(1-t*t),u,t,0,0];
 });
 for(let j=0;j<11;j++){
   const a=j*TAU/11,p=R()*TAU,L=h*R.range(2,4),w=j<3?.13:.034;
   g.mat=j<3?1:2;
   const [x,y,z]=skirt(j/11,1);
   g.surf(2,20,(u,v)=>{
     const d=(2*u-1)*w*(1-.75*v),wave=v*.22*Math.sin(p+v*7);
     const b=j<3?.29:.95-.23*v;
     return [x*b+wave+d*Math.cos(a+v*4)+.29*v*v,y*b+.16*v*Math.cos(v*8+p)+d*Math.sin(a+v*4)+.45*v*v,z-L*v,u,v,0,p];
   });
 }
 const tmp=await toObject(g,'Scypha '+pad(i),{mats:[...mats,vein]});
 const o=D.objects.get('Medusa '+pad(i));o.data=tmp.data;D.objects.remove(tmp);
}
for(let j=0;j<5;j++){
 const me=D.objects.get('Ascent '+j).data,n=me.vertices.length,rot=me.attributes.get('rot'),v=new Float32Array(3*n);
 for(let k=0;k<n;k++){
  v[3*k]=-R.range(.56,1.07);v[3*k+1]=.14*R.gauss();v[3*k+2]=-.91+.24*R.gauss();
 }
 rot.data.foreach_set('vector',v);me.update();
}
sc.frame_set(97);
await ba.session.save({path:params.dir+'/scene.blend'});
return true;

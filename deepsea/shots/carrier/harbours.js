// Dense low arcades on the ledges, separated by radial alleys.
// The bare skin between the cheek and first retaining wall stays clear.
import {TAU,V,clamp,lerp,smooth,rng,fbm,Geo,material,toObject,scatter} from './core.js';
import {back} from './anatomy.js';
import {paint} from './wet.js';
const {dir}=params,sc=C.scene;
const R=rng(772),{PI,cos,sin,hypot,atan2,abs}=Math;
const sub=D.objects.get('vessel'),rig=D.objects.get('Cetus'),animal=D.objects.get('leviathan');
const shell=(name,c,rough)=>material(name,N=>N.out(N.fog(N.bsdf({'Base Color':c,Roughness:rough,'Specular IOR Level':.22}))));
sub.data.materials[0]=shell('Dull sea green | hull',[.027,.044,.039],.74);
sub.data.materials[1]=shell('Gaskets',[.009,.016,.016],.58);
sub.data.materials[2]=material('Filament',N=>N.out(N.fog(N.emit([1,.86,.66],22))));
sub.data.materials[3]=material('Running lights',N=>N.out(N.fog(N.emit([1,.86,.66],4.6))));
D.objects.get('Cabin').data.energy=3.4;
animal.data.materials[0]=paint(true)[0];
const basalt=material('Sea wall | slate',N=>{
 const d=N.dat(),n=N.noise(N.coord(),2.4,3,.56).fac;
 const c=N.mixc(n,[.017,.024,.026],[.088,.108,.098]);
 N.out(N.fog(N.bsdf({'Base Color':N.mixc(N.gt(d.d,.74),c,[.003,.004,.005]),Roughness:.81,'Specular IOR Level':.21,Normal:N.bump(n,.31,.042)})));
});
const coll=D.collections.get('Houses');
for(const m of Array.from(coll.objects))m.data.materials[0]=basalt;
D.objects.remove(D.objects.get('Saltmarket'),{do_unlink:true});
const items=[],g=new Geo();
const pos=(a,r)=>{
 const k=1+.068*cos(a*5)+.038*sin(a*7)+.12*fbm(3*cos(a),3*sin(a),4,3);
 return [38*r*k*cos(a),-9+47*r*k*sin(a)];
};
for(const [j,r,z,n] of [[0,.966,3.76,32],[1,.754,8.09,25],[2,.539,11.69,18],[3,.352,15.8,12]]){
 for(let b=0;b<n;b++){
   const a=(b+.37)/n*TAU;
   if(R()<.135)continue;
   const start=pos(a-.38*TAU/n,r),end=pos(a+.38*TAU/n,r),yaw=atan2(start[1]-end[1],start[0]-end[0]);
   const W=hypot(start[0]-end[0],start[1]-end[1]),cols=Math.max(2,Math.round(W/1.8)),w=W/cols;
   const step=R.range(.32,.67),setback=R.range(0,.64);
   for(let row=0;row<2;row++)for(let i=0;i<cols;i++){
     const t=(i+.5)/cols,d=1.64*row+setback;
     const x=lerp(start[0],end[0],t)+d*sin(yaw),y=lerp(start[1],end[1],t)-d*cos(yaw);
     const h=back(x,y)+z;
     const kind=R.pick([0,0,1,1,1,2,3,4,5]),s=step+R.range(-.079,.18)+row*.13;
     items.push({p:[x,y,h-.27],r:[0,0,yaw],s:[.612*w,.995,s],i:kind,t:R()});
     g.push(Geo.trs([x,y,h-.56],[0,0,yaw]));
     g.box(0,0,-.87,w*1.11,2.08,2.48,{taper:.91});
     g.box(0,.91,.46,w*1.02,.46,.21);
     g.pop();
   }
 }
}
scatter('Saltmarket',items,coll,{parent:rig});
const foundations=await toObject(g,'Shared foundations',{mats:[basalt],sharp:34});foundations.parent=rig;
const e=sc.eevee;e.use_overscan=true;e.overscan_size=4;e.taa_render_samples=16;
sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.frame_set(133);
await ba.session.save({path:dir+'/scene.blend'});
return {buildings:items.length,validation:await ba.scene.validate({}),overscan:e.use_overscan};

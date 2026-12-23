import {TAU,V,lerp,Geo,material,toObject,scatter,rng,fbm} from './core.js';
import {paint} from './wet.js';
import {back} from './anatomy.js';
const {dir}=params;
await ba.session.open({path:dir+'/arcades.blend'});
const rig=D.objects.get('Cetus'),sub=D.objects.get('vessel'),body=D.objects.get('leviathan');
body.data.materials[0]=paint(true)[0];
body.data.materials[5]=material('Oyster beds',N=>{
 const p=N.coord(),n=N.noise(p,5.8,5,.68).fac;
 const [x,y,z]=N.sep(p);
 const mask=N.times(N.map(N.abs(x),39,26),N.map(y,23,37));
 const base=N.mixc(N.map(n,.31,.71),[.022,.018,.016],[.16,.153,.142]);
 const color=N.mixc(N.times(.89,mask),base,[.013,.020,.022]);
 N.out(N.fog(N.bsdf({'Base Color':color,Roughness:.84,'Specular IOR Level':.15,Normal:N.bump(n,.4,.18)})));
});
const lens=material('Sub | lamp reflectors',N=>N.out(N.fog(N.emit([1,.86,.66],13))));
const g=new Geo();
for(const s of [-1,1])for(const h of [.486,-.333])g.sphere(s*(h>0?.36:.421),.96,h,.081,14,8);
const globes=await toObject(g,'Reflectors',{mats:[lens]});globes.parent=sub;globes.visible_shadow=false;
const {sin,cos,atan2,hypot}=Math,R=rng(611),items=[];
const pos=(a,r)=>{
 const k=1+.068*cos(a*5)+.038*sin(a*7)+.12*fbm(3*cos(a),3*sin(a),4,3);
 return [38*r*k*cos(a),-9+47*r*k*sin(a)];
};
for(const [a0,a1] of [[.72,.86],[1,1.21],[1.26,1.42],[1.59,1.81],[1.87,2.03],[2.19,2.35],[2.47,2.67],[2.72,2.81]]){
 const a=(a0+a1)/2,p=pos(a0,1.035),q=pos(a1,1.035),yaw=atan2(p[1]-q[1],p[0]-q[0]),W=hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(W/1.57);
 const n2=R.int(2,n-1);
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){
  if(j&&i>=n2)continue;
  const [x,y]=pos(lerp(a0,a1,(i+.5)/n),1.036+.027*j),h=back(x,y);
  items.push({p:[x,y,h-.23],s:[.61*W/n,.868,R.range(.48,.91)*(j?.69:1)],i:R.pick([0,1,2,2,2,3]),t:R(),r:[0,0,yaw]});
 }
}
scatter('Outer streets',items,D.collections.get('Houses'),{parent:rig});
C.scene.frame_set(133);
await ba.session.save({path:dir+'/scene.blend'});
return {n:items.length};

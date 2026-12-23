import {Geo,V,material,rng,toObject,smooth,TAU} from 'core.js';
const {sin,cos,abs}=Math;
// In the lee of the broken fans, encrusting colonies grade into hanging
// fronds. Anchor each colony directly to a vertex of the carved stone.
export async function weather(o,j){
 const m=o.data,n=m.vertices.length,Q=rng(9437+j*23);
 const p=new Float32Array(n*3),norm=new Float32Array(n*3);
 m.vertices.foreach_get('co',p);m.vertices.foreach_get('normal',norm);
 const silt=material('Bryozoan colonies',N=>{
  const t=N.noise(N.coord('Object'),17,4,.62).fac;
  const facing=N.map(N.sep(N.geom('Normal'))[2],-.41,.8,.17,1);
  const shade=N.times(facing,N.map(t,.2,.7,.18,.88));
  N.out(N.fog(N.bsdf({'Base Color':N.mixc(shade,[.005,.012,.01],[.154,.197,.132]),Roughness:.93})));
 });
 const g=new Geo();
 const count=j===1?138:j===2?194:116;
 for(let k=0,accepted=0;k<3500&&accepted<count;k++){
  const i=3*Q.int(0,n-1),x=p[i],y=p[i+1],z=p[i+2];
  if(z<4.8||z>7.1&&abs(x)<.84&&y>0||Math.hypot(x,y-1.86,z-5.62)<.98)continue;
  const up=norm[i+2];if(up<.4)continue;
  const r=Q.range(.034,.121)*(1+.17*j);
  const origin=[x,y,z];
  for(let q=0;q<4;q++){
   const a=TAU*Q(),b=q?r*.97:0;
   g.sphere(x+cos(a)*b,y+sin(a)*b,z,r*Q.range(.49,1.18),6,4,{sz:Q.range(.58,1.41)});
  }
  if(Q()<.085&&abs(x)>1.13){
   const len=Q.range(.33,.94);
   for(let l=0;l<5;l++){
    const length=len*Q.range(.51,1.17),w=Q.range(-.27,.27),a=Q();
    const pts=Array.from({length:6},(_,u)=>{
     const t=u/5;
     return [x+.1*sin(t*5+a*7)*t+w*t,y-.12*t+.1*t*cos(t*6+a*5),z+length*t];
    });
    g.tube(pts,t=>.029*(1.04-.98*t),5);
   }
  }
  accepted++;
 }
 const ob=await toObject(g,'Growth on the high ledges '+j,{mats:[silt]});ob.parent=o;ob.visible_shadow=false;
}

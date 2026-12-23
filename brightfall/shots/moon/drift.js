import {shell} from './wide.js';
import {material,scatter,Geo,TAU,library,rng,noise3,fbm,toObject} from './core.js';
const {sin,cos,hypot,abs,max,min,pow}=Math;
const path=params.root+'/shots/moon/';
await ba.session.reset({width:1920,height:1080,fps:24});
const sc=C.scene;sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=32;sc.cycles.use_denoising=true;sc.cycles.max_bounces=3;
sc.cycles.denoiser='OPENIMAGEDENOISE';sc.cycles.volume_bounces=0;
const clay=name=>material(name,n=>n.out(n.bsdf({}))),sizes=[];
for(let k=0;k<5;k++){
 const s=[1,2,0,1,2][k],o=await shell(s,k,[264,176,144,122,106][k],clay('Stratum '+k));
 o.name='Drum '+k;sizes.push([o.data.vertices.length,o["pores"]]);
}
const coll=library('Flakes'),m=clay('Spall'),r=rng(926),pi=Math.PI;
for(let i=0;i<24;i++){
 const g=new Geo(),arc=r.range(.22,2.1), width=r.range(.07,.4),layers=r.int(2,5),f=r.range(1,8),h=r.range(.08,.38),A=r.range(.1,.7),B=r.range(.1,.7);
 // broken radial segments cut from the corrugated rim
 for(let j=0;j<layers;j++){
   let id=g.n,M=16,K=12,t=j/layers,w=r.range(.85,1),start=r.range(-.49,-.32),end=r.range(.31,.5);
   for(let l=0;l<=M;l++)for(let k=0;k<K;k++){
     let a=TAU*k/K,v=cos(a),y=width*Math.sign(v)*pow(abs(v),.48)*.5;
     let u=start+(end-start)*l/M+y*(l/M*A+(1-l/M)*B)+r.gauss()*.009;
     let z=h*(t-.5+.42/layers*Math.sign(sin(a))*pow(abs(sin(a)),.45)),q=u*arc;
     y*=w+.13*sin(u*13+f)+.13*r.gauss();
     g.vert((1/arc+y)*sin(q),(1/arc+y)*cos(q)-1/arc,z-u*u*.20+.012*r.gauss()+.02*sin(u*14),abs(v),t,0,0);
     if(l){let b=id+l*K+k,c=id+l*K+(k+1)%K;g.face(b-K,c-K,c,b)}
   }
   for(let k=0;k<K;k++){
     let a=id+k,b=id+(k+1)%K;
     if(k<K-2){g.face(id+K-1,b,a);g.face(id+K-1+M*K,a+M*K,b+M*K)}
   }
 }
 await toObject(g,'flake'+i,{mats:[m],smooth:false,coll});
}
const bits=[];
for(let i=0;i<61500;i++){
 let t=r(),q=t*TAU*1.52-.65,arm=r()<.72?0:pi;
 if(r()<.81&&(sin(4*q+arm)+.45*sin(13*q))<-.56){i--;continue}
 let w=(.15+pow(r(),2))*1.2;
 let R=182+t*283+r.gauss()*36*w;
 let a=q+arm+r.gauss()*.096*w;
 let x=R*cos(a),y=R*sin(a),z=R*(.32*cos(a)-.13*sin(a)+.14*cos(2*q+1))+110*(t-.54)+r.gauss()*49*w;
 if(hypot(x,y,z)<171||y< -620){i--;continue}
 if(i===0){x=-210;y=-152;z=-57;}
 let size=i===0?30:i<=1000?r.range(2.47,3.53):i<=1024?r.range(4,9):.045*pow(21,r());
 bits.push({p:[x,y,z],r:[r.gauss()*.65,r.gauss()*.57-.32,a+1.57+r.gauss()*.67],s:size,i:r.int(0,23)});
}
scatter('Eddy',bits,coll);
await ba.session.save({path:path+'drift.blend'});return {sizes};


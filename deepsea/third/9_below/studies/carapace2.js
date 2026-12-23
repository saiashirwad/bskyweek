import {Geo,material,toObject,rng,V,TAU,noise3,fbm,smooth,gauss,clamp} from 'core.js';
import {keys} from 'motion.js';
import {sand,rise,arch,xyz,axis,travel,vx,vy} from 'floor.js';
const {sin,cos,abs,PI,max,min,pow,sqrt,hypot}=Math;

// Each scute has a broad root, a long face, a damaged bevel and an undercut.
// The rim projects beyond the root of the following row. All the ridges
// follow this boundary, including the growth lines in the material.
function shell(p){
 return material('Accretions',N=>{
  const dat=N.dat(),P=N.geom(),t=N.attr('seconds','VIEW_LAYER').fac;
  const [s,d]=[N.vmath('DOT_PRODUCT',P,[.2684,.9633,0]),N.vmath('DOT_PRODUCT',P,[.9633,-.2684,0])];
  const uv=N.comb(dat.a,dat.b,dat.c);
  const mottled=N.noise(uv,3.64,5,.64,.23).fac;
  const grain=N.noise(uv,25,4,.55,.66).fac;
  const pit=N.noise(uv,69,3,.6,.16).fac;
  const lip=N.map(dat.b,.71,.964,0,1,'SMOOTHSTEP');
  const u=N.minus(N.times(dat.a,2),1);
  const r=N.plus(N.times(N.times(u,u),.18),dat.b);
  const age=N.plus(r,N.plus(N.times(.052,mottled),N.times(.022,grain)));
  const step=N.plus(N.times(111,age),N.times(1.28,N.sin(N.times(41,age))));
  const edge=N.pow(N.plus(.5,N.times(.5,N.math('COSINE',step))),3.4);
  const cut=N.voronoi(uv,4.38,'DISTANCE_TO_EDGE').dist;
  const scar=N.times(N.map(cut,.019,.001),N.map(mottled,.62,.72));
  const curve=N.minus(N.plus(N.times(.43,edge),N.plus(N.times(.86,mottled),N.times(.59,pit))),scar);
  const n=N.bump(curve,.43,4.1),eye=N.geom('Incoming');
  const ice=N.map(N.vmath('DOT_PRODUCT',n,[-.62,-.46,.65]),-.145,.98,.076,1);
  const albedo=N.times(N.map(mottled,.23,.71,.59,1.22),N.map(grain,.23,.74,.71,1.14));
  const highlight=N.times(N.plus(.72,N.times(.74,lip)),N.map(edge,.33,.91,.79,1.25));
  const attenuation=N.times(dat.d,N.map(dat.c,.02,.96,.72,1.21));
  const ridge=N.times(N.times(ice,highlight),N.times(albedo,attenuation));
  const cobalt=N.vmath('SCALE',[.015,.047,.058],undefined,ridge);
  const sweep=N.map(t,10.31,13.48,0,1,'SMOOTHSTEP');
  const fall=N.map(N.abs(N.minus(s,N.plus(239,N.times(sweep,703)))),3030,30,.004,1,'SMOOTHSTEP');
  const mantle=N.map(d,2765,-861,.16,1);
  const L=N.vmath('NORMALIZE',N.vmath('SUBTRACT',N.comb(N.times(sweep,132),N.plus(284,N.times(912,sweep)),11),P));
  const H=N.vmath('NORMALIZE',N.vmath('ADD',L,eye));
  const cosine=N.max(0,N.vmath('DOT_PRODUCT',n,H));
  const diff=N.max(0,N.vmath('DOT_PRODUCT',L,n));
  const wet=N.plus(N.times(.048,diff),N.plus(N.times(.353,N.pow(cosine,22)),N.times(2.11,N.pow(cosine,128))));
  const reflected=N.times(N.times(wet,N.pow(fall,2.13)),N.times(attenuation,N.times(mantle,N.times(albedo,N.plus(.63,N.times(1.59,lip))))));
  const amber=N.vmath('SCALE',[1,.416,.097],undefined,N.times(reflected,p.wet??.88));
  const fog=N.vmath('SCALE',[.004,.017,.022],undefined,N.map(d,2270,-1850,.07,.83));
  N.out(N.emit(N.vmath('ADD',fog,N.vmath('ADD',cobalt,amber))));
 });
}
export async function carapace(p){
 const g=new Geo(),open=[],R=rng(77194);
 const marks=[[0,0,.14],[.14,.08,.19],[.24,.22,.25],[.34,.32,.36],[.43,.46,.56],[.53,.57,.74],[.61,.63,.81],[.69,.73,.91],[.765,.78,.98],[.825,.849,1],[.88,.935,1],[.919,.983,.99],[.952,1,.99],[.977,.968,.95],[.997,.878,.82],[1,.762,.67],[.996,.594,.37],[.972,.43,.17],[.927,.26,.084],[.87,-.35,.05]];
 let count=0;
 for(let j=-5;j<=5;j++){
  const D=j*521+10*j*j+10,step=510+18*j;
  const w=996+j*16;
  for(let i=-10;i<=10;i++){
   const cx=(i+(j%2?.5:0))*w+150+78*sin(j*1.17)+R.range(-45,45);
   const seed=R(),a=R.range(.006,.151),broken=R()<.14,gap=R.range(-.74,.74),pitch=R.range(-18,22);
   const offset=R.range(-37,28),height=R.range(189,252),width=w*.55*R.range(.981,1.04);
   const tall=height*smooth(-2430,-1026,D);
   const growth=g.n;
   g.surf(38,marks.length-1,(u,v,m,k)=>{
    const q=2*u-1,[r,h,ao]=marks[k];
    const stud=.18*sin(2*q+.56*j)+.115*sin(5*q+.7*i);
    const rim=pow(abs(q),2.42),chip=gauss(q-gap,.086)*(broken?.72:.13)*smooth(.58,.99,r);
    const inc=noise3(q*8.8,r*5,seed*48);
    const span=width*(.887+.13*sin(r*2.3)-.089*rim*smooth(.7,.98,r));
    let s=cx+q*span+(r-.4)*22+10*inc;
    let d=D+offset+65*sin(.00091*s+j*.21)+50*sin(.0023*s+j*.51)+s*.056;
    d+=step*((r-.54)*1.57-.528*rim*r+.15*stud-.43*chip)+7*inc;
    const h0=1-.24*rim-.24*pow(abs(q),13);
    const z=sand(s,d)-307+tall*(h*h0-.34*chip)+pitch*q+13*inc+14*noise3(q*2.3,r*2,seed*17);
    const pos=xyz(s,d,z);
    const factor=gauss(s,4400)*gauss(d+1150,1690);
    const ds=factor*(i+.5)*46,dd=factor*(j+2)*91;
    open.push(...xyz(s+ds,d+dd,z+(r-.55)*factor*92));
    return [...pos,u,r,seed,ao*(1-.87*pow(abs(q),8))];
   },{flip:true});
   // Close the thick side faces. The open base is inside the underlying hide.
   for(const e of [0,38]){
    const prev=g.n;
    for(let k=0;k<marks.length;k++){
     const id=(growth+k*39+e),i3=id*3;
     const floor=g.vert(g.p[i3],g.p[i3+1],g.p[i3+2]-284,e/38,marks[k][0],seed,.047);
     open.push(open[i3],open[i3+1],open[i3+2]-284);
     if(k>0)g.face(id-39,id,floor,floor-1);
    }
   }
   count++;
  }
 }
 const ob=await toObject(g,'The armour',{mats:[shell(p)],sharp:49});
 arch(ob,g.p);
 const slip=ob.shape_key_add({name:'Opening seams',from_mix:false});
 slip.data.foreach_set('co',new Float32Array(open));slip.slider_max=1.5;
 keys(ob.data.shape_keys,'key_blocks["Opening seams"].value',[[1,0],[164,0],[218,.088],[257,.438],[312,1],[340,1.26]]);
 return count;
}

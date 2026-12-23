import {Geo,material,toObject,rng,noise3,smooth,gauss} from 'core.js';
import {keys} from 'motion.js';
import {sand,arch,xyz} from 'floor.js';
import {scour} from 'scour.js';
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
  const pit=N.noise(uv,91,3,.64,.23).fac;
  const crust=N.map(N.plus(pit,N.times(.55,grain)),.917,1.12);
  const spores=N.map(pit,.396,.249);
  const lip=N.map(dat.b,.71,.964,0,1,'SMOOTHSTEP');
  const u=N.minus(N.times(dat.a,2),1);
  const r=N.plus(N.times(N.times(u,u),.18),dat.b);
  const age=N.plus(r,N.plus(N.times(.052,mottled),N.times(.022,grain)));
  const step=N.plus(N.times(111,age),N.times(1.28,N.sin(N.times(41,age))));
  const edge=N.pow(N.plus(.5,N.times(.5,N.math('COSINE',step))),3.4);
  const cut=N.voronoi(uv,4.38,'DISTANCE_TO_EDGE').dist;
  const scar=N.times(N.map(cut,.019,.001),N.map(mottled,.62,.72));
  const seam=N.attr('Old wound').fac;
  const relief=N.minus(N.plus(N.times(.18,edge),N.plus(N.times(.86,mottled),N.times(.63,pit))),scar);
  const curve=N.plus(relief,N.minus(N.plus(N.times(.36,crust),N.times(1.7,seam)),N.times(.33,spores)));
  const n=N.bump(curve,.43,4.1),eye=N.geom('Incoming');
  const ice=N.map(N.vmath('DOT_PRODUCT',n,[-.62,-.46,.65]),-.145,.98,.076,1);
  const albedo=N.times(N.map(mottled,.23,.71,.59,1.22),N.map(grain,.23,.74,.71,1.14));
  const highlight=N.times(N.plus(.72,N.times(.74,lip)),N.map(edge,.33,.91,.907,1.11));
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
  const fog=N.vmath('SCALE',[.006,.02,.026],undefined,N.map(d,2270,-1850,.071,1.07));
  const detail=N.plus(N.times(.319,crust),N.times(1.16,N.max(seam,0)));
  const bone=N.vmath('SCALE',[.132,.133,.106],undefined,N.times(detail,N.times(attenuation,ice)));
  const wetShell=N.vmath('ADD',bone,N.vmath('SCALE',N.vmath('ADD',cobalt,amber),undefined,N.map(seam,-.87,.04,.237,1)));
  // Sand remains for longest in sheltered notches, sliding down the face.
  const gravity=N.map(t,8.34,12.8,0,1,'SMOOTHSTEP');
  const streak=N.noise(N.comb(N.times(dat.a,22),N.minus(N.times(dat.b,3.1),N.times(gravity,3.84)),dat.c),1,4,.62,.44).fac;
  const cove=N.plus(N.times(.47,N.abs(u)),N.times(.47,N.minus(1,dat.b)));
  const sandbank=N.map(N.minus(N.plus(cove,streak),N.times(.38,gravity)),.699,1.117);
  const loess=N.vmath('SCALE',[.062,.084,.092],undefined,N.times(sandbank,N.times(streak,N.times(attenuation,.93))));
  N.out(N.emit(N.vmath('ADD',fog,N.vmath('ADD',wetShell,loess))));
 });
}
// Old tears predate the opening of the seams. Sample in resting position
// so their severed ends stay embedded in the right plate as it moves.
function gash(s,d){
 const jitter=11*sin(s*.018)+9*sin(s*.031)+33*sin(s*.0047)+9*noise3(s*.036,d*.023,2);
 const a=d-.487*s-1686+jitter,b=d-.599*s+1611+jitter,c=d+.33*s-1989+jitter;
 const cut=(r,w)=>(.67*gauss(abs(r)-1.37*w,.93*w)-gauss(r,.91*w));
 return cut(a,42)*gauss(s+2024,1411)+cut(b,33)*gauss(s-2311,1321)+cut(c,41)*gauss(s-1036,1080);
}
function plates(j,w){
 const R=rng(9732+671*j),row=[];
 const center=119+132*sin(j*1.13)+116*(j%2?.97:-1);
 const radius=w*R.range(.337,.493);
 row.push([0,center,radius*2.107,1]);
 for(const side of [-1,1]){
  let edge=center+side*radius;
  for(let i=1;i<=8;i++){
   const span=w*R.range(.71,1.23)*(1+.25*smooth(400,3510,abs(edge)));
   const split=R()<.174&&i>1;
   const sizes=split?[span*R.range(.397,.58)]:[span];
   if(split)sizes.push(span-sizes[0]);
   for(const size of sizes){
    row.push([side*i,edge+side*.5*size,size*1.089,0]);
    edge+=side*size;
   }
  }
 }
 return row;
}
export async function carapace(p){
 const g=new Geo(),open=[],scars=[],R=rng(77194),sites=[],J=rng(6306);
 const marks=[[0,0,.14],[.14,.08,.19],[.24,.22,.25],[.34,.32,.36],[.43,.46,.56],[.53,.57,.74],[.61,.63,.81],[.69,.73,.91],[.765,.78,.98],[.825,.849,1],[.88,.935,1],[.919,.983,.99],[.952,1,.99],[.977,.968,.95],[.997,.878,.82],[1,.762,.67],[.996,.594,.37],[.972,.43,.17],[.927,.26,.084],[.87,-.35,.05]];
 let count=0;
 for(let j=-5;j<=5;j++){
  const D=j*521+10*j*j+10,step=510+18*j;
  const w=996+j*16;
  for(const [i,cx,size,keel] of plates(j,w)){
   const seed=R(),fault=R(),broken=fault<.131,gap=R.range(-.74,.74),pitch=R.range(-24,27);
   const shoulder=smooth(670,4330,abs(cx));
   const offset=R.range(-74,63),height=R.range(193,242)*(1-.23*shoulder),width=size*.5;
   if(fault<.024&&!keel)continue;
   const skew=R.range(-.16,.15),worn=R.range(.69,1.29);
   const tall=height*smooth(-2430,-1026,D);
   const growth=g.n;
   g.surf(38,marks.length-1,(u,v,m,k)=>{
    const q=2*u-1,[r,h,ao]=marks[k];
    const stud=.18*sin(2*q+.56*j)+.115*sin(5*q+.7*i);
    const rim=pow(abs(q),2.42),chip=gauss(q-gap,broken?.198:.074)*(broken?.83:.113)*smooth(.58,.99,r);
    const inc=noise3(q*8.8,r*5,seed*48);
    const span=width*(.887+.13*sin(r*2.3)-.089*rim*smooth(.7,.98,r));
    let s=cx+q*span+(r-.4)*22+10*inc;
    let d=D+offset+65*sin(.00091*s+j*.21)+50*sin(.0023*s+j*.51)+s*.056;
    d+=step*((r-.54)*1.57-.528*rim*r+.15*stud-.46*chip+skew*q)+11*inc;
    const cut=gash(s,d);scars.push(cut);
    const h0=1-.24*rim-.24*pow(abs(q),13);
    const spine=keel*gauss(q,.288)*worn*smooth(.15,.887,r);
    const depth=307-tall*(h*h0-.43*chip)-pitch*q-14*inc-14*noise3(q*2.3,r*2,seed*17)-cut*37-91*spine;
    const z=sand(s,d)-max(27,depth);
    const pos=xyz(s,d,z);
    const factor=gauss(s,4400)*gauss(d+1150,1690);
    const ds=factor*(cx/980+.5)*46,dd=factor*(j+2)*91;
    const dz=(r-.55)*factor*92+spine*42*smooth(-1020,240,d);
    open.push(...xyz(s+ds,d+dd,z+dz));
    if(k===12&&(m===6||m===32)&&abs(s)<5510&&d>-1630&&d<2290&&(broken||J()<.43)){
     sites.push({s,d,z,ds,dd,dz});
    }
    return [...pos,u,r,seed,ao*(1-.87*pow(abs(q),8))];
   },{flip:true});
   // Close the thick side faces. The open base is inside the underlying hide.
   for(const e of [0,38]){
    const prev=g.n;
    for(let k=0;k<marks.length;k++){
     const id=(growth+k*39+e),i3=id*3;
     const floor=g.vert(g.p[i3],g.p[i3+1],g.p[i3+2]-284,e/38,marks[k][0],seed,.047);
     open.push(open[i3],open[i3+1],open[i3+2]-284);
     scars.push(scars[id]);
     if(k>0)g.face(id-39,id,floor,floor-1);
    }
   }
   count++;
  }
 }
 const ob=await toObject(g,'The armour',{mats:[shell(p)],sharp:49});
 const wound=ob.data.attributes.new('Old wound','FLOAT','POINT');
 wound.data.foreach_set('value',new Float32Array(scars));
 arch(ob,g.p);
 const slip=ob.shape_key_add({name:'Opening seams',from_mix:false});
 slip.data.foreach_set('co',new Float32Array(open));slip.slider_max=1.5;
 keys(ob.data.shape_keys,'key_blocks["Opening seams"].value',[[1,0],[164,0],[218,.088],[257,.438],[312,1],[340,1.26]]);
 await scour(sites,p);
 return count;
}

import {Geo,material,toObject,rng,gauss,smooth} from 'core.js';
import {keys} from 'motion.js';
import {xyz,arch,vx,vy} from 'floor.js';
const {abs,cos,sin,PI}=Math;

// Every stream is rooted in a sampled lip of the armour mesh. This carries
// the root along the opening seam while the rest falls into the next hollow.
function separate(ob,g,delta){
 arch(ob,g.p);
 const shift=ob.shape_key_add({name:'On the rim',from_mix:false});
 const a=new Float32Array(g.p);
 for(let k=0;k<a.length;k+=3){
  const [s,d,z]=delta[k/3];
  a[k]+=d*vx-s*vy;a[k+1]+=d*vy+s*vx;a[k+2]+=z;
 }
 shift.data.foreach_set('co',a);
 shift.slider_max=1.5;
 keys(ob.data.shape_keys,'key_blocks["On the rim"].value',[[1,0],[164,0],[218,.088],[257,.438],[312,1],[340,1.26]]);
}
function flow(p){
 return material('Sand draining away',N=>{
  const d=N.dat(),t=N.attr('seconds','VIEW_LAYER').fac;
  const k=N.minus(t,N.times(d.c,2.19));
  const drain=N.map(k,6.97,8.79,0,1,'SMOOTHSTEP');
  const stop=N.map(k,8.91,11.94,1,.027,'SMOOTHSTEP');
  const u=N.times(d.a,4.51),v=N.times(N.minus(d.b,N.times(k,.49)),3.46);
  const f=N.noise(N.comb(u,v,N.times(d.c,54)),1,4,.621,.52).fac;
  const dust=N.noise(N.comb(N.times(u,3.1),v,N.times(d.c,8.3)),1,4,.49,.42).fac;
  const r=N.map(N.abs(N.minus(d.a,.5)),.47,.223,0,1,'SMOOTHSTEP');
  const e=N.times(N.map(d.b,.014,.142),N.map(d.b,.949,.45));
  const light=N.mixc(d.d,[.095,.155,.162],[.296,.181,.096]);
  const density=N.times(N.times(stop,drain),N.times(r,e));
  const alpha=N.times(N.times(density,N.map(f,.267,.739,0,1)),N.times(dust,p.spill??.716));
  N.out(N.mixs(alpha,N.glass0(),N.emit(light)));
 },{blend:true});
}
export async function scour(sites,p){
 const g=new Geo(),R=rng(2548),sand=[],flotsam=new Geo(),debris=[],spin=[];
 for(const {s,d,z,ds,dd,dz} of sites){
  const width=R.range(91,269),len=R.range(246,494),seed=R(),amber=gauss(s-112,1240);
  const side=s<10?-1:1;
  g.surf(11,15,(u,v)=>{
   const w=(u-.5)*width*(.67+1.018*v),slip=side*len*v*.27;
   const h=z+61-len*(v*v*.71+.178*v);
   const point=xyz(s+w+slip,d+len*v*.619+7*sin(15*v+seed*6),h);
   sand.push([ds,dd,dz]);
   return [...point,u,v,seed,amber];
  });
  const n=R.int(3,11);
  for(let i=0;i<n;i++){
   const phase=R(),drift=R.range(217,457),height=R.range(11,49);
   const sz=R.range(3,13),orientation=R.range(-PI,PI);
   const pos=xyz(s+R.gauss()*width*.227,d+R.range(-27,49),z+R.range(-27,32));
   const first=flotsam.n;
   flotsam.push(Geo.trs(pos,[orientation,R.range(-.82,.82),R()*PI],[1,1,1]));
   flotsam.box(0,0,0,sz,sz*R.range(.64,1.5),height,{taper:R.range(.53,1.17)});
   flotsam.pop();
   for(let k=first;k<flotsam.n;k++){
    debris.push([ds,dd,dz]);
    spin.push({pos,side,drift,phase,orientation});
    flotsam.dat[k*4+2]=amber;
    flotsam.dat[k*4+3]=seed;
   }
  }
 }
 const ob=await toObject(g,'Out of the crevices',{mats:[flow(p)]});ob.visible_shadow=false;
 separate(ob,g,sand);
 const slate=material('Slivers of masonry',N=>{
  const dat=N.dat(),n=N.geom('Normal');
  const coast=N.map(N.vmath('DOT_PRODUCT',n,[.04,.41,.85]),-.15,.83,.039,.94);
  const stone=N.mixc(dat.c,[.049,.071,.073],[.231,.131,.052]);
  N.out(N.emit(stone,N.times(coast,N.map(dat.d,.07,.87,.53,1.13))));
 });
 const blocks=await toObject(flotsam,'Chips in the seams',{mats:[slate],smooth:false});
 blocks.visible_shadow=false;
 separate(blocks,flotsam,debris);
 // Time samples of the falling scraps. Relative keys interpolate the
 // rotation within each arc independently of the two larger movements.
 for(let j=0;j<=6;j++){
  const name='Slide '+j;
  const key=blocks.shape_key_add({name,from_mix:false}),v=new Float32Array(flotsam.p);
  for(let k=0;k<v.length;k+=3){
   const {pos,side,drift,phase,orientation}=spin[k/3];
   const progress=smooth(.34*phase,.74+.26*phase,j/6);
   const y=v[k+1]-pos[1],z=v[k+2]-pos[2],r=progress*orientation*1.43;
   const travel=progress*drift;
   v[k]+=travel*(.691*vx-.38*side*vy);
   v[k+1]=pos[1]+y*cos(r)-z*sin(r)+travel*(.691*vy+.38*side*vx);
   v[k+2]=pos[2]+z*cos(r)+y*sin(r)+29*sin(progress*7.21)-travel*progress*1.034;
  }
  key.data.foreach_set('co',v);
  const f=198+18*j;
  keys(blocks.data.shape_keys,'key_blocks["'+name+'"].value',[[f-18,0],[f,1],[f+18,j===6?1:0]],{ease:'LINEAR'});
 }
}

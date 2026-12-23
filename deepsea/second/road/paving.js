import {Geo,toObject,material,rng} from 'core.js';
import {roadZ,lamp} from './camera.js';
// Low bevels leave the narrow bed of dark silt visible in the joints.
// The receiving block stays exactly level with the lamp pose in camera.js.
export async function paving(){
 const slabs=new Geo(),R=rng(412);
 const slate=material('Way | wet andesite',N=>{
  const p=N.geom('Position'),d=N.dat();
  const grain=N.noise(p,14,5,.63).fac,stone=N.noise(p,2.2,5,.58).fac;
  const scratch=N.noise(p,173,2,.53).fac;
  const palette=N.mixc(N.map(stone,.27,.75),[.035,.041,.055],[.158,.173,.174]);
  const tint=N.mixc(N.times(.68,d.a),palette,[.019,.026,.028]);
  const rough=N.map(grain,.27,.76,.43,.81);
  const pool=N.vmath('DISTANCE',p,lamp);
  const glow=N.times(N.map(grain,.24,.67,.65,1.1),N.exp(N.times(-5.4,pool)));
  const answer=N.attr('groundGlow','VIEW_LAYER').fac;
  const wet=N.bsdf({'Base Color':tint,Roughness:rough,'Specular IOR Level':.09,
    'Emission Color':[1,.368,.089],'Emission Strength':0,
    Normal:N.bump(N.plus(N.times(grain,.67),N.times(scratch,.31)),.57,.0045)});
  const [x,y,z]=N.sep(p);
  const bottom=N.map(y,-73.4,-60,.082,1,'SMOOTHSTEP');
  const low=N.mixs(bottom,N.emit([.0005,.001,.0011],1),wet);
  const reflected=N.emit([1,.39,.103],N.times(glow,answer));
  N.out(N.adds(N.fog(low),reflected));
 });
 const bed=material('Way | sand in the joints',N=>N.out(N.fog(N.bsdf({'Base Color':[.025,.028,.032],Roughness:.93}))));
 function slab(x,y,w,d,top,id,flat){
  const lip=R.range(.004,.008),dx=flat?0:R.range(-.003,.003),dy=flat?0:R.range(-.003,.003);
  const shape=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a,b,R.range(.002,.006),R.range(.002,.005)]);
  const ring=(e,z)=>shape.map(([a,b,i,j])=>slabs.vert(x+a*(w/2-e-i),y+b*(d/2-e-j),top+z+a*dx+b*dy,id,0,0));
  const bottom=ring(0,-.17),edge=ring(0,-lip),cap=ring(lip,0);
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   slabs.face(bottom[i],bottom[j],edge[j],edge[i]);slabs.face(edge[i],edge[j],cap[j],cap[i]);
  }
  slabs.face(...cap);
 }
 const y0=lamp[1],d=1.19;
 for(let row=-9;row<335;row++){
  const y=y0+d*row;
  const w=row%2?1.155:2.26;
  slab(0,y,w,d,roadZ,R(),true);
  for(const sign of [-1,1]){
   let x=w/2;
   for(const width of [1.89,2.24,2.15,2.11,2.1,4.38,9.6,30,60]){
    slab(sign*(x+width/2),y,width,d,roadZ+R.range(-.003,.002),R(),false);
    x+=width;
   }
  }
 }
 slabs.mat=1;slabs.box(0,120,roadZ-.084,236,401,.15);
 await toObject(slabs,'Way | the threshold',{mats:[slate,bed],smooth:false});
}


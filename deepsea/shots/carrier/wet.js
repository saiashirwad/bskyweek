import {material} from 'core.js';
export function paint(wet=false){
 const mat=(name,fn)=>material(wet?"Wet "+name:name,N=>{const q=fn(N,N.dat(),N.coord());N.out(wet?N.fog(q):q);});
 const skin=mat('Folded basalt',(N,d,p)=>{
  const n=N.noise(p,.139,6,.69).fac,f=N.noise(p,2.18,5,.66).fac;
  const lines=N.noise(N.vmath('MULTIPLY',p,[1,.24,1.3]),.4,5,.55,.57).fac;
  const pale=N.map(N.plus(d.a,N.times(n,.75)),.73,1.34),pit=N.voronoi(p,1.75).dist;
  const grey=N.mixc(N.map(lines,.29,.69),[.019,.026,.033],[.097,.135,.143]);
  let c=N.mixc(pale,grey,N.mixc(N.map(f,.24,.78),[.129,.149,.143],[.52,.51,.435]));
  const crust=N.map(N.plus(n,N.times(f,.29)),.741,.862);
  c=N.mixc(crust,c,N.mixc(N.map(pit,.15,.58),[.34,.28,.21],[.068,.047,.038]));
  c=N.mixc(d.c,c,[.31,.302,.258]);c=N.mixc(d.b,c,[.005,.003,.005]);
  const [x,y,z]=N.sep(p);
  const brow=N.times(N.map(y,11,36),N.times(N.map(z,1,6),N.map(N.abs(x),48,29)));
  const far=N.map(x,18,43);
  const mask=N.max(brow,N.times(far,.84));
  const vein=N.noise(N.comb(N.times(x,.37),N.times(y,1.39),N.times(z,1.67)),.78,4,.54,.23).fac;
  const sweep=N.plus(N.plus(z,N.times(y,.48)),N.plus(N.times(x,.082),N.times(vein,1.75)));
  const ribs=N.times(.5,N.plus(1,N.sin(N.times(sweep,6.9))));
  const creases=N.plus(N.times(ribs,.154),N.times(vein,.775));
  const slate=N.mixc(N.map(creases,.23,.74),[.006,.012,.014],[.026,.043,.045]);
  c=N.mixc(N.times(.945,mask),c,slate);
  const h=N.plus(N.times(lines,.72),N.plus(N.times(pit,crust),N.times(f,.37)));
  const height=N.plus(N.times(N.minus(1,mask),h),N.times(mask,N.plus(N.times(creases,.86),N.times(f,.048))));
  const gloss=N.plus(N.times(N.minus(1,mask),N.map(n,.32,.71,.34,.61)),N.times(mask,.48));
  const shader=N.bsdf({'Base Color':c,Roughness:gloss,Normal:N.bump(height,.49,.24),'Specular IOR Level':N.map(mask,0,.85,.48,.104),'Coat Weight':N.map(mask,0,.85,.158,.012),'Coat Roughness':.34});
  const dim=N.add('ShaderNodeBsdfDiffuse',{}, {Color:N.mixc(.35,c,[.008,.015,.021]),Normal:N.bump(height,.36,.18),Roughness:.63}).outputs[0];
  return N.mixs(N.max(N.times(far,.961),N.times(brow,.46)),shader,dim);
 });
 const iris=mat('Oculus',(N,d,p)=>{
  const a=N.times(N.map(d.a,.855,.91),N.map(d.a,1.47,1.29)),k=N.map(d.b,-.75,.79,.31,.98);
  const c=N.mixc(N.times(a,k),[.001,.002,.003],[.028,.042,.039]);
  return N.adds(N.bsdf({'Base Color':c,'Coat Weight':.66,'Coat Roughness':.13,Roughness:.17}),N.emit([.26,.61,.62],N.times(N.times(a,k),.006)));
 });
 const basic=(name,a,b,scale)=>mat(name,(N,d,p)=>{
  const n=N.noise(p,scale,5,.68).fac;
  return N.bsdf({'Base Color':N.mixc(N.map(n,.33,.64),a,b),Roughness:.75,Normal:N.bump(n,.5,.19)});
 });
 return [skin,iris,mat('Comb',(N,d)=>N.bsdf({'Base Color':N.mixc(N.map(d.b,0,2),[.14,.122,.106],[.015,.008,.01]),Roughness:.58})),basic('Collar',[.037,.056,.056],[.31,.321,.264],1.66),basic('Patina',[.015,.023,.025],[.14,.086,.059],2.15),basic('Acorn shells',[.073,.053,.048],[.352,.336,.283],3.52)];
}

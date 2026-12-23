import {material} from 'core.js';
export function paint(wet=false){
 const mat=(name,fn)=>material(wet?"Wet "+name:name,N=>{const q=fn(N,N.dat(),N.coord());N.out(wet?N.fog(q):q);});
 const skin=mat('Old slate',(N,d,p)=>{
  const n=N.noise(p,.139,6,.69).fac,f=N.noise(p,2.18,5,.66).fac;
  const lines=N.noise(N.vmath('MULTIPLY',p,[1,.24,1.3]),.4,5,.55,.57).fac;
  const pale=N.map(N.plus(d.a,N.times(n,.75)),.73,1.34),pit=N.voronoi(p,1.75).dist;
  const grey=N.mixc(N.map(lines,.29,.69),[.019,.026,.033],[.097,.135,.143]);
  let c=N.mixc(pale,grey,N.mixc(N.map(f,.24,.78),[.129,.149,.143],[.52,.51,.435]));
  const crust=N.map(N.plus(n,N.times(f,.29)),.741,.862);
  c=N.mixc(crust,c,N.mixc(N.map(pit,.15,.58),[.34,.28,.21],[.068,.047,.038]));
  c=N.mixc(d.c,c,[.31,.302,.258]);c=N.mixc(d.b,c,[.005,.003,.005]);
  const [x,y,z]=N.sep(p);
  const mask=N.times(N.map(y,17,37),N.times(N.map(z,0,8),N.map(N.abs(x),34,21)));
  const vein=N.noise(N.vmath('MULTIPLY',p,[.46,1.8,1.6]),1.8,5,.64,.67).fac;
  c=N.mixc(N.times(.43,mask),c,N.mixc(vein,[.02,.033,.04],[.083,.098,.106]));
  const h=N.plus(N.times(lines,.78),N.plus(N.times(pit,crust),N.plus(N.times(f,.42),N.times(N.times(mask,vein),.52))));

  return N.bsdf({'Base Color':c,Roughness:N.plus(N.map(n,.32,.71,.34,.61),N.times(.25,mask)),Normal:N.bump(h,.52,.28),'Coat Weight':N.map(mask,0,1,.16,.018),'Coat Roughness':.29});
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

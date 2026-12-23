import {material} from 'core.js';
export const gold=[1,.412,.093];
export function surfaces(){
 const stone=(name,lo,hi,scale=1,rough=.8,metal=.07)=>material(name,N=>{
  const p=N.geom(),s=N.noise(p,2.3*scale,2,.62).fac,q=N.noise(p,25*scale,2,.64).fac;
  const v=N.map(N.plus(N.times(q,.52),N.times(s,.48)),.31,.69);
  const chip=N.map(N.noise(p,7*scale,1).fac,.52,.74,.25,1);
  const h=N.plus(N.times(chip,.72),N.times(q,.84));
  N.out(N.fog(N.bsdf({'Base Color':N.mixc(v,lo,hi),Roughness:rough,Metallic:metal,Normal:N.bump(h,.36,.032/scale)})));
 });
 const basalt=stone('Dressed basalt',[.009,.017,.02],[.131,.156,.158]);
 const edge=stone('Hand polished rims',[.044,.046,.038],[.32,.285,.183],1.42,.41,.28);
 const rope=stone('Tarred flax',[.017,.009,.006],[.173,.093,.033],3);
 const green=stone('Copper weed',[.017,.043,.019],[.174,.329,.116],2);
 const brass=stone('Cast hooks',[.041,.028,.016],[.31,.19,.065],2,.49,.53);
 const terracotta=stone('Iron oxide clay',[.06,.021,.012],[.36,.133,.063],1.92);
 const blue=stone('Enamel in threads',[.017,.046,.051],[.045,.21,.227],1.6);
 const rim=material('Door | light under the lip',N=>{
  const d=N.dat(),p=N.geom();
  const grit=N.noise(p,31,2).fac;
  const m=N.bsdf({'Base Color':N.mixc(grit,[.026,.022,.016],[.27,.21,.151]),Roughness:.51,Normal:N.bump(grit,.31,.022)});
  const stain=N.map(N.noise(p,3.6,2).fac,.26,.71,.49,1.25);
  N.out(N.fog(N.adds(m,N.emit(gold,N.times(1.67,N.times(d.c,stain))))));
 });
 const inside=material('Door | distant light through water',N=>{
  const p=N.geom(),d=N.dat();
  const grain=N.map(N.noise(p,4.6,4).fac,.24,.73,.69,1.29);
  const fire=N.mixc(N.min(1,N.times(d.c,.38)),[1,.359,.079],[1,.657,.259]);
  N.out(N.fog(N.emit(fire,N.times(N.times(grain,d.c),N.map(N.rand(),0,1,.91,1.25)))));
 });
 const lamp=material('Lamp | amber glass',N=>{
  const q=N.noise(N.geom(),22,4).fac;
  const rim=N.facing(.52);
  N.out(N.fog(N.emit(N.mixc(rim,[1,.676,.246],gold),N.times(N.map(q,.25,.75,2.7,7.4),N.map(rim,0,1,1,.37)))));
 });
 const halo=material('Lamp | scattering',N=>{
  const f=N.pow(N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming'))),13);
  N.out(N.adds(N.glass0(),N.emit(gold,N.times(.142,N.times(f,N.clear())))));
 },{blend:true,shadow:false});
 const dusk=material('Gold lost in water',N=>{
  const d=N.dat();
  const t=N.attr('distantTime','VIEW_LAYER').fac;
  const w=N.map(N.minus(t,d.d),0,.423,0,1,'SMOOTHSTEP');
  const changing=N.map(d.c,0,.5);
  const dim=N.plus(N.minus(1,changing),N.times(changing,N.map(d.c,.5,1,N.minus(1,w),w)));
  // Half the former diameter at half intensity, with a faint, wider skirt.
  const z=N.add('ShaderNodeCameraData').outputs.get('View Distance');
  const depth=N.map(z,61,161,0,1,'SMOOTHSTEP');
  const tint=N.mixc(depth,gold,[1,.632,.29]);
  const r2=N.times(d.b,d.b);
  const core=N.exp(N.times(-3.54,r2));
  const haze=N.times(.056,N.exp(N.times(-.64,r2)));
  const f=N.times(N.plus(core,haze),N.map(d.b,1.65,2.45,1,0,'SMOOTHSTEP'));
  const light=N.times(N.times(d.a,dim),N.times(f,N.map(depth,0,1,.84,.043)));
  N.out(N.adds(N.glass0(),N.emit(tint,light)));
 },{blend:true,shadow:false});
 const shale=material('Walls disappearing',N=>{
  const p=N.geom(),a=N.map(N.noise(p,.72,3,.64).fac,.16,.88,.39,.92);
  const dot=N.map(N.vmath('DOT_PRODUCT',N.geom('Normal'),[.44,-.43,.58]),-.62,.87,.039,1);
  N.out(N.fog(N.emit([.007,.024,.031],N.plus(.062,N.times(dot,a)))));
 });
 const fade=material('Where light escapes',N=>{
  const p=N.geom(),v=N.dat().c;
  const a=N.map(N.noise(p,3.32,4,.62).fac,.24,.76,.35,1.18);
  const dot=N.map(N.vmath('DOT_PRODUCT',N.geom('Normal'),[.89,-.18,.81]),-1,.98,.069,1);
  const grain=N.map(N.noise(p,.42,2).fac,.22,.77,.37,1.27);
  const sky=N.emit([.034,.11,.151],N.times(N.times(a,grain),dot));
  const leak=N.emit([1,.451,.179],N.times(N.times(a,v),N.map(N.rand(),0,1,.43,1.19)));
  N.out(N.fog(N.adds(sky,leak)));
 });
 const seams=material('Deep mortar',N=>N.out(N.fog(N.emit([1,.377,.073],.289))));
 const farStone=material('Edges through blue water',N=>{
  const side=N.map(N.vmath('DOT_PRODUCT',N.geom('Normal'),[.75,-.482,.72]),-.6,.87,.24,1);
  const uneven=N.map(N.noise(N.geom(),.18,2).fac,.24,.77,.28,1.08);
  N.out(N.adds(N.fog(N.emit([.013,.062,.096],side)),N.emit([.006,.021,.026],N.times(uneven,side))));
 });
 return [basalt,edge,rope,green,brass,terracotta,blue,rim,inside,lamp,halo,dusk,shale,fade,seams,farStone];
}

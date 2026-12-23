import bpy from 'bpy';
import {dsl,material} from 'core.js';
const D=bpy.data,C=bpy.context;
export function water(N){
 const {plus,times,minus,over,pow,abs,map,sep,comb,noise,mixc}=N;
 const ray=N.add('ShaderNodeTexCoord').outputs.get('Window');
 const [x,y]=sep(ray),inv=minus(1,y),a=minus(x,.61);
 const off=noise(comb(times(x,3.5),times(y,1.3),2),1,5,.56,.43).fac;
 const b=plus(over(a,plus(1.52,y)),times(minus(off,.5),.055));
 const plume=noise(comb(times(b,10),times(y,.65),1.8),1,5,.51,.17).fac;
 const sheets=noise(comb(times(b,67),times(y,1.35),.49),1,4,.55,.35).fac;
 const dust=noise(comb(times(x,11),times(y,5.5),.42),1,6,.63,.26).fac;
 const rays=plus(times(plume,.67),plus(times(sheets,.21),times(dust,.12)));
 const cone=N.exp(times(-7,times(a,a)));
 const falloff=times(pow(plus(.06,inv),1.39),plus(.55,times(1.16,cone)));
 const light=times(falloff,plus(.24,times(1.66,pow(map(rays,.19,.78),2))));
 let hue=mixc(map(light,0,1.8),[.111,.088,.153],[.24,.165,.21]);
 return N.vmath('ADD',[.004,.003,.007],N.vmath('SCALE',hue,null,light));
}
export function world(){
 let w=C.scene.world=D.worlds.new('Second sea');w.use_nodes=true;
 const N=dsl(w.node_tree),{times,plus,map,pow}=N;
 const k=N.sep(N.coord('Generated'))[2];
 const energy=plus(.008,plus(times(.24,pow(map(k,-.27,1),2)),times(9,pow(map(k,.785,1),4))));
 const sky=N.vmath('SCALE',[.9,.79,1],null,energy);
 const camera=N.add('ShaderNodeLightPath').outputs.get('Is Camera Ray');
 N.put(w.node_tree.nodes.get('Background'),'Color',N.mixc(camera,sky,water(N)));
}
function cast(N,fine,close){
 const {plus,times,minus,abs,fract,map,pow,noise,comb,mixc,lt,max,gt}=N;
 const {a:u,b:v,c:g,d:edge}=N.dat();
 const rand=N.rand(),p=comb(times(u,12),v,rand);
 const weather=noise(p,4.1,5,.59,.32).fac;
 const wear=map(weather,.37,.62);
 const grain=noise(p,94,3,.59,.22).fac;
 const phase=plus(times(g,22),times(weather,.13));
 const rib=abs(minus(fract(phase),.5));
 const line=map(rib,.035,.077,1,0);
 const rim=map(edge,.88,.998);
 let polish=times(map(g,.42,.51),map(g,.77,.7));
 let base=mixc(wear,[.023,.016,.028],[.175,.128,.138]);
 let h=plus(times(weather,.19),times(rib,.25));
 let trim=times(line,map(grain,.26,.58));
 if(fine){
  const drag=noise(comb(times(u,7),times(g,21),rand),9,5,.54,.3).fac;
  const facets=N.voronoi(comb(times(u,3.7),times(g,3),rand),9,'DISTANCE_TO_EDGE').dist;
  const seams=map(facets,.005,.019,1,0);
  const f=minus(times(v,2),1),path=minus(u,plus(.899,plus(times(.034,N.sin(times(f,6))),times(.006,N.sin(times(f,19))))));
  const fault=map(abs(path),.001,.004,1,0);
  const band=map(abs(minus(fract(times(phase,4)),.5)),.025,.1,1,0);
  base=mixc(times(wear,map(drag,.4,.68)),base,[.25,.205,.198]);
  base=mixc(max(fault,times(seams,wear)),base,[.009,.006,.011]);
  trim=max(trim,times(band,map(drag,.56,.64)));
  h=minus(plus(h,plus(times(drag,.23),times(grain,.094))),plus(times(.17,trim),plus(times(.25,fault),times(.115,times(wear,seams)))));
 }
 base=mixc(trim,base,[.53,.347,.233]);
 const rough=mixc(polish,[.43,.43,.43],[.126,.126,.126]);
 const pos=N.geom(),[x,y,z]=N.sep(pos);
 const focus=comb(plus(x,times(.24,z)),plus(y,times(.17,z)),0);
 const ripple=noise(focus,.068,3,.54,1.1).fac;
 const caustic=map(abs(minus(ripple,.48)),.008,.096,1,0);
 const dist=N.add('ShaderNodeCameraData').outputs.get('View Distance');
 const tau=N.exp(times(dist,close&&!fine?-.022:-.00156));
 const normal=fine?N.bump(h,.62,.021):undefined;
 const metal=N.bsdf({'Base Color':base,Metallic:plus(.51,times(polish,.33)),Roughness:plus(rough,times(wear,.113)),Normal:normal});
 const transmission=N.add('ShaderNodeBsdfTranslucent',{}, {Color:[.52,.315,.28,1]}).outputs[0];
 const bsdf=N.mixs(times(.73,rim),metal,transmission);
 const glint=times(times(plus(.025,trim),plus(.023,times(.41,caustic))),plus(.22,wear));
 // Reflection of the narrow, refracted fan of light under the field.
 const incoming=N.geom('Incoming'),n=N.geom('Normal');
 const reflect=N.vmath('REFLECT',N.vmath('SCALE',incoming,null,-1),n);
 const down=N.vmath('DOT_PRODUCT',reflect,[0,0,-1]);
 const flash=times(pow(map(down,.37,.998),2),times(plus(.14,times(.86,polish)),plus(.36,times(2.4,caustic))));
 const variation=plus(.22,times(2.9,pow(rand,3)));
 const flashEnergy=times(times(flash,variation),times(plus(.11,grain),fine?.61:close?.9:8.9));
 const grazing=abs(N.vmath('DOT_PRODUCT',incoming,n));
 const mid=abs(minus(grazing,.72));
 const reflection=times(times(pow(map(mid,.19,.005),2),map(down,.06,.76)),times(plus(.16,polish),plus(.48,caustic)));
 const band=times(variation,times(fine?.13:close?.7:3.4,reflection));
 const edging=times(map(grazing,.075,.004),times(plus(.025,times(1.18,caustic)),times(variation,pow(wear,2))));
 const fill=fine?times(plus(.017,times(.13,caustic)),times(plus(.03,wear),grain)):0;
 const structure=plus(plus(plus(glint,fill),edging),plus(band,flashEnergy));
 const erosion=fine&&close?plus(.1,times(1.7,map(grain,.33,.69))):1;
 const local=N.adds(bsdf,N.emit([.95,.79,.84],times(erosion,structure)));
 N.out(N.mixs(tau,N.emit(water(N),1),local));
}
export function metals(close){
 return [material('Field metal',N=>cast(N,false,close)),material('Intaglio',N=>cast(N,true,close)),
 material('Old bond',N=>N.out(N.bsdf({'Base Color':[.5,.25,.12],Metallic:.84,Roughness:.29,'Emission Color':[.61,.33,.225],'Emission Strength':.085}))),
 material('Scale',N=>N.out(N.bsdf({'Base Color':[.16,.116,.135],Metallic:.23,Roughness:.53})))];
}

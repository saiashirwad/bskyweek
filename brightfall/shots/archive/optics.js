import bpy from 'bpy';
import {material,dsl} from 'core.js';
const C=bpy.context,D=bpy.data;
export const gold=[1,.72,.36], white=[1,.855,.635];
function depth(N){
 const p=N.geom(),d=N.vmath('DISTANCE',p,C.scene.camera.location.toArray());
 return N.minus(1,N.exp(N.times(-.008,d)))
}
function air(N,shader,glow){
 const [x,y,z]=N.sep(N.geom());
 const light=N.times(N.map(N.over(z,N.plus(18,N.abs(y))),0,.315,.85,.133),N.map(N.noise(N.comb(N.plus(x,N.times(z,.25)),N.times(y,.065),N.times(z,.045)),.28,3).fac,.22,.8,.52,1.1))
 return N.mixs(depth(N),shader,N.emit(white,N.times(glow,light)))
}
function caustic(N,p,scale){
 let n=N.noise(p,scale,3,.55,.3),q=N.vmath('ADD',N.vmath('SCALE',p,null,scale),N.vmath('SCALE',n.color,null,1.7));
 let v=N.voronoi(q,1.4,'DISTANCE_TO_EDGE').dist;
 return N.plus(N.map(v,0,.105,1,0,'SMOOTHSTEP'),N.map(n.fac,.31,.78,.02,.75))
}
export function ocean(power){
 let w=C.scene.world=D.worlds.new('Last sea');w.use_nodes=true;let t=w.node_tree;t.nodes.clear();let N=dsl(t);
 const dir=N.coord('Generated'),[x,y,z]=N.sep(dir);
 let h=N.map(z,.27,-.016,0,1,'SMOOTHSTEP');
 const shafts=N.noise(N.comb(N.plus(x,N.times(.34,z)),N.times(.25,y),N.times(.065,z)),8,4,.53,.17).fac;
 let rad=N.plus(N.times(.24,N.pow(h,4)),N.times(N.map(shafts,.32,.71,.03,.83),N.plus(.40,N.pow(h,2))));
 let band=N.map(N.abs(z),.0,.091,1.85,0,"SMOOTHSTEP");rad=N.plus(rad,N.plus(band,N.map(z,.36,-.39,.078,.33)));let col=N.mixc(h,[.62,.56,.45],white);
 let bg=N.add('ShaderNodeBackground',{}, {Color:col,Strength:N.times(power,rad)});
 N.add('ShaderNodeOutputWorld',{}, {Surface:bg.outputs[0]});
 return material('The other half',N=>{
    let p=N.geom(),q=N.vmath('MULTIPLY',p,[1,.95,1]);
    let n=N.noise(q,.76,5,.5,.34).fac,m=N.noise(q,3.31,2).fac,
        b=N.bump(N.plus(n,N.times(m,.13)),.25,.008),
        ca=caustic(N,p,.21);
    let gl=N.add('ShaderNodeBsdfAnisotropic',{}, {Color:[.88,.85,.80,1],Roughness:.009,Normal:b}).outputs[0];
    let angle=N.abs(N.sep(N.geom('Incoming'))[2]);
    let strength=N.times(N.plus(.031,N.times(ca,.017)),N.map(angle,.01,.65,.048,4.85));
    return N.out(air(N,N.adds(gl,N.emit(white,N.times(power,strength))),1.45*power))
 })
}
export function optical(fine,hero,power,spent=false,source=[0,0,3.25]){
 return material(spent?'Exhausted':hero?'The returning liquid':fine?'Near liquids':'Far liquids',N=>{
    const r=N.rand(),p=N.geom(),q=N.coord('Generated'),n=N.noise(q,5,4,.58,.4),crust=N.noise(q,110,3).fac;
    let cloudy=spent?1:0;
    let rough=hero?.013:N.plus(N.map(r,0,1,.008,.032),N.times(cloudy,.21));
    let tint=spent?[.19,.165,.128,1]:hero?[.715,.765,.75,1]:N.ramp(r,[[0,[.2,.205,.156]],[.25,[.64,.68,.61]],[.52,[.48,.39,.248]],[.78,[.245,.36,.325]],[.87,[.73,.65,.4]],[1,[.33,.27,.17]]]);
    let ior=hero?1.29:N.map(r,0,1,1.21,1.69);
    let normal;
    if(fine){
      let age=N.map(n.fac,.55,.72,0,.84,'SMOOTHSTEP');
      let t=N.times(age,N.map(crust,.4,.74,0,hero?.08:.27));
      rough=N.plus(rough,t);
      normal=N.bump(N.plus(n.fac,N.times(t,.055)),.15,hero?.004:.013)
    }
    const glass=N.add('ShaderNodeBsdfGlass',{}, {Color:tint,IOR:ior,Roughness:rough,Normal:normal}).outputs[0];
    const face=N.abs(N.vmath('DOT_PRODUCT',N.geom('Normal'),N.geom('Incoming')));
    const edge=N.map(face,.08,.61,.985,0,'SMOOTHSTEP');
    let s=N.mixs(edge,glass,N.emit([.008,.005,.002]));
    if(fine){
     let c=caustic(N,p,1.67);
     let underside=N.map(N.sep(N.geom('Normal'))[2],-.42,-.97,0,.59);
     s=N.adds(s,N.emit(gold,N.times(c,N.times(underside,power))));
     if(!hero){
       // Solid angle of the arriving light seen down the specular ray.
       const v=N.vmath('SUBTRACT',source,p),d=N.vmath('LENGTH',v);
       const ray=N.vmath('REFLECT',N.vmath('SCALE',N.geom('Incoming'),null,-1),normal);
       const miss=N.times(d,N.vmath('DISTANCE',ray,N.vmath('NORMALIZE',v)));
       const spot=N.plus(N.map(miss,.005,.101,16,0,'SMOOTHSTEP'),N.map(miss,.065,.285,1.43,0,'SMOOTHSTEP'));
       const c=N.times(N.map(d,.64,6,1,0,'SMOOTHSTEP'),spot);
       s=N.adds(s,N.emit(gold,c));
     }
    }
    const aerial=air(N,s,power*.69);
    const rim=N.times(N.map(face,.12,.49,.85,0),N.map(depth(N),.22,.84,1,0));
    N.out(hero?s:N.mixs(rim,aerial,N.emit([.018,.012,.008])));
 })
}

import {costume} from './costume.js';
import {family} from './families.js';
import {rig,CENTER} from './poses.js';
import {Geo,toObject,material} from 'core.js';
await ba.session.reset({width:1920,height:804,fps:24});
const textile=(name,a,b,rough=.85)=>material(name,N=>{
 const v=N.coord('Object'),nap=N.noise(v,84,3,.61).fac;
 const base=N.mixc(nap,a,b);
 const fil=N.noise(v,510,2,.58).fac;
 const bs=N.bsdf({'Base Color':base,Roughness:rough,'Sheen Weight':.033,'Sheen Roughness':.74,Normal:N.bump(fil,.24,.00039)});
 N.out(bs);
});
const wool=textile('Undyed kelp | double cloth',[.004,.006,.007],[.038,.032,.025]);
const skin=textile('Palm | oxidised bronze',[.029,.012,.006],[.19,.11,.052],.61);
const band=textile('Ochre | selvedge',[.03,.017,.008],[.172,.094,.035]);
const shoe=textile('Bound sole',[.006,.004,.003],[.039,.028,.016]);
// In a crowd a thousand point lights would exhaust the shadow atlas.
// Bake the diffuse return from each lamp into the fronts of sleeves.
const cloth=(name,color)=>material(name,N=>{
 const p=N.coord('Object'),[x,y,z]=N.sep(p);
 const variation=N.add('ShaderNodeObjectInfo').outputs.get('Random');
 const nap=N.noise(p,65,3,.55).fac;
 const base=N.mixc(nap,color.map(v=>v*.21),color);
 const tint=N.mixc(N.times(variation,.43),base,[.007,.007,.008]);
 const d=N.dat(),rim=N.pow(N.facing(.5),2);
 const wrap=N.times(N.plus(N.times(d.a,.61),N.times(N.times(d.b,rim),.026)),N.map(variation,0,1,.61,1.05));
 N.out(N.bsdf({'Base Color':tint,Roughness:.84,'Sheen Weight':.022,
  'Emission Color':[1,.416,.105],'Emission Strength':wrap}));
});
const walking=cloth('Charcoal',[.022,.019,.018]),blue=cloth('Deep ink',[.01,.024,.055]),rust=cloth('Worn madder',[.138,.027,.014]),umber=cloth('Walnut',[.073,.043,.018]);
const willow=textile('Bound reeds',[.022,.012,.006],[.141,.067,.018]);
const hair=textile('Coil',[.003,.002,.002],[.018,.012,.009]);
function glass(name,constant){
 return material(name,N=>{
  const u=N.facing(.48),grain=N.noise(N.coord('Object'),104,3,.55).fac;
  const strength=constant?1:N.attr('["glow"]','OBJECT').fac;
  const n=N.times(N.map(grain,.22,.74,.72,1.12),N.map(u,.08,.81,1,.31));
  N.out(N.bsdf({'Base Color':[.021,.011,.004],Roughness:.34,Metallic:.18,
    'Emission Color':N.mixc(u,[1,.68,.223],[1,.30,.048]),'Emission Strength':N.times(N.times(strength,constant?9:6.2),n)}));
 });
}
const lit=glass('Lights of the city',true),lamp=glass('The last lamp',false);
const parts={};
for(const lod of ['near','middle','far']){
 const {geo,labels}=costume(lod);
 const mats=[wool,skin,band,shoe];
 const single=await toObject(geo,'Pilgrim '+lod,{mats});
 rig(single,geo,labels);
 parts[lod]=[geo.n,geo.fs.length];
 for(let i=0;i<(lod==='near'?1:8);i++){
   const f=family(lod,i);
   const group=await toObject(f.geo,'Walker '+lod+(i?' '+i:''),{mats:[walking,skin,band,shoe,lit,blue,rust,umber,willow,hair]});
   rig(group,f.geo,f.labels,f.parts);
   group.location=[i*.66,lod==='near'?1:lod==='middle'?2:3,0];
 }
}
const lampMesh=new Geo();
lampMesh.sphere(0,0,0,.04,36,24);
const sphere=await toObject(lampMesh,'Seed lamp',{mats:[lamp]});
sphere.visible_shadow=false;sphere.location=CENTER;sphere['glow']=.999;
const path=params.dir+'/person.blend';
for(const [i,name] of ['Pilgrim middle','Pilgrim far'].entries())D.objects.get(name).location=[.55*(1+i),0,0];
await ba.session.save({path});
return {path,parts};

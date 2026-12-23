import {TAU,V,rng,Geo,toObject,material,library,scatter,fbm} from 'core.js';
import {swayPlants,swimFish,keys,driftSnow} from 'motion.js';
import {Vector} from 'mathutils';
export async function tide(skin){
 const R=rng(254),{sin,cos}=Math;
 const tubes=library('Fringe anemones'),flock=library('Luminous fry');
 const flesh=material('Madder and porcelain',N=>{
   const t=N.attr('tint','INSTANCER').fac,tip=N.dat().b;
   const c=N.mixc(t,[.21,.087,.057],[.18,.34,.32]);
   N.out(N.adds(N.bsdf({'Base Color':c,Roughness:.39}),N.emit([.28,.73,.72],N.times(.071,N.times(t,tip)))));
 });
 const shoal=material('Shoal | cold catch',N=>{
   const c=N.attr('tint','INSTANCER').fac;
   N.out(N.adds(N.bsdf({'Base Color':[.03,.07,.08],Roughness:.27}),N.emit([.18,.74,.87],N.times(.16,c))));
 });
 for(let i=0;i<3;i++){
   let g=new Geo();
   g.lathe([[.073,-.05],[.057,.19],[.08,.38],[.105,.401],[.079,.426],[.043,.38]],9);
   for(let j=0;j<8;j++){
     let a=j*TAU/8,h=R.range(.48,.66);
     g.tube([[.079*cos(a),.079*sin(a),.41],[.129*cos(a),.129*sin(a),h*.88],[.192*cos(a)+.055,.192*sin(a),h]],t=>.018-.009*t,4)
   }
   await toObject(g,'Anemone '+i,{mats:[flesh],coll:tubes});
   g=new Geo();g.surf(6,7,(u,t)=>[(i-1)*t*t*.15+.083*cos(u*TAU)*sin(t*3.14159),.5-t,.1*sin(u*TAU)*sin(t*3.14159)],{wrapU:true});
   g.face(g.vert(0,-.24,0),g.vert((i-1)*.15,-.5,.17),g.vert((i-1)*.15,-.5,-.17));
   await toObject(g,'Fry '+i,{mats:[shoal],coll:flock})
 }
 let items=[],school=[];
 for(let j=0;j<48;j++){
   const a=R()*TAU,r=R.range(36.2,44);
   for(let k=0;k<28;k++){
    let b=a+.031*R.gauss(),d=r+.51*R.gauss();
    const [hit,p]=skin.ray_cast(Vector([d*cos(b),d*sin(b),34]),Vector([0,0,-1]));
    if(hit&&p.z>1)items.push({p:[p.x,p.y,p.z-408.023],r:[R.gauss()*.26,R.gauss()*.26,R()*TAU],s:R.range(.25,.98),i:R.int(0,2),t:R()});
   }
 }
 swayPlants(scatter('Tide | polyps',items,tubes),{amount:.12,rate:.53});
 for(let j=0;j<5;j++){
   const b=R()*TAU,r=R.range(28,34);
   for(let k=0;k<47;k++){
    let a=b+R.gauss()*.117,d=r+R.gauss()*.61;
    school.push({p:[cos(a)*d,sin(a)*d,-396+.82*R.gauss()],r:[.16*R.gauss(),0,a],i:R.int(0,2),s:R.range(.13,.29),t:R()});
   }
 }
 const o=scatter('Tide | small fry',school,flock);swimFish(o,{hz:2.65,wander:.58});
 keys(o,'rotation_euler',[[1201,-.39],[1387,0],[1417,.092],[1473,.41],[1645,.9]],{index:2,ease:'LINEAR'});
 let flecks=[],grit=library('Floc');
 const silt=material('Silt | near socket',N=>{
  const k=N.attr('tint','INSTANCER').fac;
  N.out(N.adds(N.glass0(),N.emit([.65,.81,.8],N.times(N.attr('eye_clear','VIEW_LAYER').fac,N.times(k,.19)))));
 },{blend:true});
 let g=new Geo();g.sphere(0,0,0,1,5,3);(await toObject(g,'Silt | grit',{mats:[silt],coll:grit})).visible_shadow=false;
 for(let i=0;i<1750;i++){
  let a=R()*TAU,r=R.range(15,48);
  flecks.push({p:[r*cos(a),r*sin(a),-402+R()*21],s:R.range(.004,.024),t:R()**2})
 }
 let motes=scatter('Tide | silt',flecks,grit);motes.visible_shadow=false;
 driftSnow(motes,{center:[0,0,-392],size:[100,100,23],vel:[.07,-.05,-.087],wander:.34});
}

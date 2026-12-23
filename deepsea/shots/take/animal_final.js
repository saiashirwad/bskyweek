import {Geo,rng,TAU,toObject,fbm,smooth} from './core.js';
import {channel} from './rig.js';
const {dir}=params,sc=C.scene,obj=n=>D.objects.get(n),{sin,cos,abs,min,max,PI}=Math;
if(params.reload)await ba.session.open({path:dir+'/animal_crossing.blend'});
const K=obj('Kingdom'),S=K['units_per_carrier'],well=obj('Well | common axis'),g=new Geo(),R=rng(5281);
const lip=obj('Well | lip');lip.hide_render=true;lip.hide_viewport=true;
// Five missing sections of the coping. The piers end at the broken road, and the rubble fans out radially.
const holes=[[.2,.13],[1.54,.17],[2.84,.18],[3.88,.11],[5.4,.21]];
const broken=t=>holes.some(([a,r])=>abs(t-a)<r);
for(let j=0;j<138;j++){
 const t=TAU*j/138,x=cos(t),y=sin(t),r=157+R.gauss()*.83,h=R.range(.8,4.5);
 g.push(Geo.trs([r*x,r*y,0],[.03*R.gauss(),R.gauss()*.037,t-PI/2]));
 if(!broken(t)){
  g.box(0,0,h*.5-3.4,7.05,12.1,h+7,{taper:.94});
  if(R()>.26)g.box(0,0,h,7.1,12.8,1.88,{taper:.91});
 }
 if(j%6===1){
  const b=R.int(3,13),width=R.range(2.4,6.8);
  for(let i=0;i<b;i++){
   const z=max(1,6+4.3*sin(t*12+i*.63)+R.gauss()*2.1);
   if(R()<.14)continue;
   g.box(0,7+i*7,z*.5-5,width,7.3,z+11,{taper:.84});
   if(i%3===0)g.box(1,8+i*7,z*.5-6,width+3.5,3.7,z+12,{taper:.83});
  }
 }
 const n=broken(t)?17:R.int(4,10);
 for(let i=0;i<n;i++){
  const q=R.range(.56,3.38),dist=(broken(t)?-6:4)+R()**1.47*62;
  g.push(Geo.trs([R.gauss()*4,dist,-1+q*.23],[R()*.76,R()*.72,R()*PI]));
  g.box(0,0,0,q*1.86,q*1.16,q*1.62,{taper:R.range(.49,.92)});g.pop();
 }
 g.pop();
}
const coping=await toObject(g,'Well | fallen coping',{mats:[D.materials.get('Drowned ashlar')],smooth:false});coping.parent=well;
const l=obj('Well | light in the throat'),haze=obj('Haze | Shaft');
const pass=[[301,0],[468,0],[502,.19],[541,.68],[602,.81],[640,1],[697,.85],[735,.35],[756,.12],[785,0]];
for(let i=0;i<3;i++){
 const a=l.location[i],b=[43,31,-48][i],c=haze.location[i],d=[0,640,7][i];
 channel(l,'location',pass.map(([f,u])=>[f,a+(b-a)*u]),i);
 channel(haze,'location',pass.map(([f,u])=>[f,c+(d-c)*u]),i);
}
channel(l.data,'energy',pass.map(([f,u])=>[f,(68000+u*2160000)/(S*S)]));
channel(l.data,'cutoff_distance',pass.map(([f,u])=>[f,(185+u*51)/S]));
channel(sc,'["throat"]',[[301,.01],[469,.01],[500,1.67],[541,8.1],[593,10.2],[640,19.4],[698,15.4],[735,5.6],[765,1.6],[790,.01]]);
sc.frame_set(541);C.view_layer.update();
const validation=await ba.scene.validate({});
sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal.blend'});
return {validation,matrix:K.matrix_world.toArray(),n:g.n};

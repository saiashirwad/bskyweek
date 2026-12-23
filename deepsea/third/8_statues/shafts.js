// Restore the hand apertures from the motion study on the approved fan scene.
// The flame, spill, vessel, fingers and camera keep their existing keys.
import {Geo,V,TAU,material,toObject} from 'core.js';
import {keys} from 'motion.js';
const {dir}=params,{sin,cos,PI}=Math;
await ba.session.open({path:dir+'/stage_05.blend'});
const sc=C.scene;sc.frame_set(1);C.view_layer.update();
const faceCentres=[];
for(const i of [22,23,0,1,2,3,4]){
 const pivot=D.objects.get('Witness '+i),a=pivot.rotation_euler[2],s=pivot.scale[0];
 faceCentres.push([V.add(pivot.location.toArray(),[-2.43*s*sin(a),2.43*s*cos(a),6.58*s]),s]);
}
const rays=material('Dust | light through the hands',N=>{
 const d=N.dat(),p=N.geom('Position'),view=N.geom('Incoming');
 // Attenuate only where the camera's sightline passes close to a face.
 let clearance=1;
 for(const [centre,s] of faceCentres){
  const offset=N.vmath('SUBTRACT',p,centre);
  const miss=N.vmath('LENGTH',N.vmath('CROSS_PRODUCT',view,offset));
  clearance=N.min(clearance,N.map(miss,.46*s,1.34*s,.27,1,'SMOOTHSTEP'));
 }
 const time=N.attr('current_age','VIEW_LAYER').fac;
 const flow=N.vmath('ADD',p,N.vmath('SCALE',[.087,-.096,.174],undefined,time));
 const dust=N.map(N.noise(flow,1.25,4,.6).fac,.28,.72,.58,1.36);
 const phase=N.plus(N.times(d.d,63),N.times(N.rand(),6.28));
 const breath=N.plus(.97,N.times(.118,N.sin(N.plus(N.times(time,1.78),phase))));
 const profile=N.pow(N.minus(1,N.facing(.52)),2.35);
 const fade=N.pow(N.minus(1,d.b),1.98);
 const bright=N.times(N.attr('["glow"]','OBJECT').fac,N.attr('["reach"]','OBJECT').fac);
 const power=[profile,dust,clearance,breath,fade,d.d,bright,N.clear()].reduce((a,b)=>N.times(a,b));
 N.out(N.adds(N.glass0(),N.emit([1,.505,.126],power)));
},{blend:true});
const G=new Geo(),seed=D.objects.get('Witness 0 | Ember').location.toArray();
const slits=[
 [[0,.53,.20],[.17,1,.48],4.1,.395,.84],
 [[-.12,.57,.19],[-.59,1,.34],6.5,.291,.81],
 [[-.21,.55,-.047],[-.89,1,-.106],5.56,.212,.83],
 [[.21,.53,-.04],[.78,1,-.055],5.37,.274,.55],
 [[.09,.515,-.26],[.13,1,-.43],4.29,.368,.8],
 [[-.14,.52,-.26],[-.51,1,-.54],3.76,.155,.68]
];
for(const [offset,dir,len,width,power] of slits){
 G.push(Geo.along(V.add(seed,offset),dir));
 G.surf(20,20,(u,v)=>{
  const r=.019+width*v;
  return [cos(TAU*u)*r,sin(TAU*u)*r,v*len,u,v,0,power];
 },{wrapU:true});G.pop();
}
const ob=await toObject(G,'Shafts | shared geometry',{mats:[rays]});
ob.shape_key_add({name:'Basis'});
// The source stays pinned at the gap between fingers. Slight changes of
// direction accumulate with distance and differ from one slit to the next.
for(const [k,name] of ['Drift','Return'].entries()){
 const shape=ob.shape_key_add({name,from_mix:false});shape.slider_min=-1;
 const co=new Float32Array(G.p);
 for(let i=0;i<G.n;i++){
  const j=Math.floor(i/(20*21)),a=2.13*j+k*PI*.5;
  const length=G.dat[i*4+1]*slits[j][2];
  co[i*3]+=.014*length*cos(a);
  co[i*3+2]+=.019*length*sin(a);
 }
 shape.data.foreach_set('co',co);
 const curve=Array.from({length:109},(_,i)=>[i+228,sin(k*PI*.5+i*.0523)]);
 keys(ob.data.shape_keys,'key_blocks["'+name+'"].value',curve,{ease:'LINEAR'});
}
const all=[];
for(let i=0;i<24;i++){
 const o=D.objects.get(i?'Fingers | rays '+i:'Fingers | rays');
 o.data=ob.data;o['reach']=i?(params.far??1.06):(params.near??.63);
 all.push(o);
}
D.objects.remove(ob,{do_unlink:true});
const frames=[];
for(const f of [228,229,233,245,267,301,336]){
 sc.frame_set(f);C.view_layer.update();
 frames.push([f,...all.slice(0,4).map(o=>o['glow']),all[0].data.shape_keys.key_blocks.get('Drift').value]);
}
sc.frame_set(1);C.view_layer.update();
const check=await ba.scene.validate({});if(!check.ok)throw Error(JSON.stringify(check));
await ba.session.save({path:dir+'/stage.blend'});
return {seed,frames,count:all.length,errors:check.error_count};

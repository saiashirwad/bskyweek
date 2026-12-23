import {place} from 'sea_frame.js';
import {carrier,water} from 'abyss.js';
import {below} from 'fault.js';
import {grade} from 'sea.js';
import {material,Geo,toObject,rng} from 'core.js';
import {keys} from 'motion.js';
import {proof} from 'proof.js';
await ba.session.open({path:params.dir+'/city.blend'});
const sc=C.scene;
sc.frame_end=312;sc.frame_set(217);C.view_layer.update();
for(const n of ['The long back','Water over the far slope','Saddle | mantle'])D.objects.remove(D.objects.get(n),{do_unlink:true});
D.objects.remove(sc.camera,{do_unlink:true});
const cam=place([9620,-2420,2660],[0,260,-980],params.lens??36,312,[0,0,0],32000);
cam.data.clip_start=9;
sc.animation_data_clear();sc.view_settings.exposure=.18;sc.tide_of_light=1.1;
sc.seconds=.5;keys(sc,'["seconds"]',[[1,0],[312,311/24]],{ease:'LINEAR'});
const lens=sc.compositing_node_group;
grade({bloom:params.bloom??.63,bloomSize:.67,threshold:.34,vignette:.45,disperse:0,sat:1.02});
D.node_groups.remove(lens,{do_unlink:true});
const ship=D.objects.get('Survey vessel');ship.animation_data_clear();ship.location=[-55,232,213];ship.scale=[15,15,15];
const pane=D.objects.get('Homes | a light in every hand'),me=pane.data,co=new Float32Array(me.vertices.length*3);
me.vertices.foreach_get('co',co);
const Q=rng(799),data=new Float32Array(me.vertices.length*4);
const dat=me.attributes.get('dat');dat.data.foreach_get('color',data);
for(let i=0;i<co.length;i+=12){
 const x=co[i],y=co[i+1],rim=Math.abs(Math.hypot(x,y-640)-195)<41,gate=Math.abs(y-390)<12&&Math.abs(x)<145;
 const gain=(params.gain??1.16)*Q.range(.66,1.14)*(rim||gate?1.17:1);
 const flux=(rim||gate?1.21:.73)*(.34+2.03*Q()**3);
 for(let j=0;j<4;j++)data[i/3*4+j*4+2]*=flux;
 for(let k=0;k<3;k++){
 const m=(co[i+k]+co[i+k+6])*.5;
 for(let j=i+k;j<i+12;j+=3)co[j]=m+(co[j]-m)*gain;
}
}
dat.data.foreach_set('color',data);
me.vertices.foreach_set('co',co);me.update();
const shade=material('Dimmed by the water',N=>{
 const z=N.sep(N.coord())[2],high=N.map(z,-14,157,.04,.8);
 N.out(N.emit(N.mixc(high,[.009,.004,.001],[.049,.025,.009])));
});
for(const o of Array.from(sc.objects))if(o.type==='MESH'&&o.material_slots[0]?.material?.name==='Shale')o.material_slots[0].material=shade;
await carrier(params);
const rig=D.objects.new('Sounding',null);sc.collection.objects.link(rig);
for(const o of Array.from(sc.objects))if(o.name!=='Sounding'&&o.type==='MESH'&&!o.parent)o.parent=rig;
rig.location=[0,-166,376];rig.rotation_euler=[.035,.164,.058];rig.scale=[.871,.907,.846];
keys(rig,'location',[[1,-105],[159,-108],[203,-112],[257,-153],[312,-236]],{index:1});
keys(rig,'location',[[1,376],[173,376],[209,389],[246,466],[278,544],[312,578]],{index:2});
keys(rig,'rotation_euler',[[1,.035],[173,.035],[194,.06],[220,-.042],[259,-.082],[312,-.052]],{index:0});
keys(rig,'rotation_euler',[[1,.147],[174,.148],[239,.202],[312,.177]],{index:1});
// Scattered city light is held in the water, distinct from the sharp panes.
const mist=material('Gold at depth',N=>{
 const d=N.dat(),r=N.plus(N.times(d.a,d.a),N.times(d.b,d.b));
 const w=N.times(d.c,N.pow(N.max(0,N.minus(1,r)),3.2));
 N.out(N.adds(N.glass0(),N.emit([1,.412,.108],w)));
},{blend:true});
const halos=new Geo();
for(const [y,z,W,H,alpha] of [[320,221,1480,764,.056],[-111,237,783,343,.034],[446,282,418,391,.069],[785,236,522,334,.041]]){
 const k=halos.n;
 for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  halos.vert(534-.51*v*H+.22*u*W,y-.22*534+u*W,z+.55*534-237+.83*v*H,u,v,alpha);
 }
 halos.face(k,k+1,k+2,k+3);
}
const veil=await toObject(halos,'Aureole',{mats:[mist]});veil.parent=rig;veil.visible_shadow=false;
await water(params);await below(params);
const R=rng(3489),g=new Geo();
for(let i=0;i<5060;i++){
 const t=R.range(.14,.96),d=9350*t,s=R.range(-.56,.56)*d;
 const x=9620-d*.963+s*.268,y=-2420+d*.268+s*.963,z=2660-d*.351+d*R.range(-.29,.29);
 const r=Math.min(.000469*d,(.12+.76*R()**3)*(1+3.5*t)),a=R.range(.14,.55),l=R.range(.011,.184)*(1-t);
 if(t<.424)continue;
 const k=g.n;
 for(const [u,v] of [[-1,0],[0,1],[1,0],[0,-1]])g.vert(x,y+r*u,z+r*v*1.26,l,a);
 g.face(k,k+1,k+2,k+3);
}
const dust=material('Cold motes',N=>N.out(N.adds(N.glass0(),N.emit([.21,.51,.57],N.times(.68,N.dat().a)))),{blend:true});
const silt=await toObject(g,'Quiet pressure',{mats:[dust]});silt.visible_shadow=false;
keys(silt,'location',[[1,0],[312,-47]],{index:2,ease:'LINEAR'});
return await proof(params,73);

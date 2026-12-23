import {Geo,toObject,material} from 'core.js';
import {setup,camera,light,grade} from 'sea.js';
import {Vector} from 'mathutils';
const {dir,id,held=false}=params;
await ba.session.reset({width:1920,height:804,fps:24});
setup({width:1920,height:804,fps:24,samples:8,gi:false});
C.scene.eevee.use_fast_gi=false;
const rock=material('The last stone',N=>{
 const p=N.coord('Object'),c=N.dat();
 const ao=N.times(N.map(c.a,.16,.99,.23,1),N.map(c.b,0,.92,.29,1));
 const grain=N.noise(p,14,6,.67).fac;
 const strata=N.noise(p,1.22,6,.63).fac;
 const tone=N.times(N.map(N.plus(strata,grain),.64,1.24,.29,1),ao);
 N.out(N.bsdf({'Base Color':N.mixc(tone,[.008,.012,.013],[.299,.307,.29]),Roughness:.78,Normal:N.bump(grain,.4,.038)}));
});
const lamp=material('Light between fingers',N=>{
 const glow=N.attr('["glow"]','OBJECT').fac;
 N.out(N.bsdf({'Base Color':[.021,.014,.009], Roughness:.51,'Emission Color':[1,.45,.09],'Emission Strength':N.times(glow,9)}));
});
const rows=[];
for(const lod of ['near','far']){
 const suffix=lod==='near'?'':' far';
 bpy.ops.wm.ply_import({filepath:dir+(held?'/held_':'/')+lod+'.ply',forward_axis:'Y',up_axis:'Z',import_attributes:true});
 const ob=C.view_layer.objects.active,m=ob.data,n=m.vertices.length;
 ob.name='Keeper'+suffix;m.name=ob.name;
 m.materials.clear();m.shade_smooth();
 const a=new Float32Array(n),d=new Float32Array(n*4);
 for(const [j,key] of ['da','db','dc','dd'].entries()){
  const attr=m.attributes.get(key);attr.data.foreach_get('value',a);
  for(let i=0;i<n;i++)d[i*4+j]=a[i];m.attributes.remove(attr);
 }
 m.attributes.new({name:'dat',type:'FLOAT_COLOR',domain:'POINT'}).data.foreach_set('color',d);m.update();
 m.materials.append(rock);
 const g=new Geo();g.sphere(0,0,0,.50,suffix?20:80,suffix?12:44);
 const orb=await toObject(g,'Ember'+suffix,{mats:[lamp]});orb.location=held?[0,1.45,5.05]:[0,1.89,4.96];orb['glow']=.5;orb['glow']=0;orb.visible_shadow=false;
 rows.push({ob,orb});
}
const {ob,orb}=rows[0];
C.view_layer.update();
await ba.session.save({path:dir+(held?'/statue_held.blend':'/statue.blend')});
for(const o of [rows[1].ob,rows[1].orb])o.hide_render=true;
const w=D.worlds.new('Studio');C.scene.world=w;w.color=[.067,.107,.124];
const sun=(name,dir,energy,color,size)=>light('SUN',name,[0,0,0],{energy,color,size}).rotation_euler=Vector(dir).to_track_quat('-Z','Y').to_euler();
sun('Key',[-.84,-.53,-.91],3.4,[1,.93,.82],.16);
sun('Fill',[.54,-.91,.14],.82,[.5,.74,1],.24);
sun('Edge',[.63,.86,-.31],3.2,[.49,.77,1],.14);
const cam=camera({from:[0,50,4.1],to:[0,0,4.1],lens:50});
cam.data.type='ORTHO';cam.data.ortho_scale=21.6;
const studio=[];
for(const [x,angle] of [[6.6,0],[0,.72],[-6.6,Math.PI/2]]){
 for(const src of [ob,orb]){
  const o=D.objects.new('Studio '+src.name,src.data);C.scene.collection.objects.link(o);
  o.rotation_euler=[0,0,angle];const [X,Y,Z]=src.location.toArray();
  o.location=[x-Y*Math.sin(angle),Y*Math.cos(angle),Z];
  if(src.name==='Ember'){o['glow']=.5;o['glow']=1}
  studio.push(o);
 }
}
ob.hide_render=orb.hide_render=true;
async function proof(name,large){
 const path=dir+'/'+name+'_'+id+'.png';
 return (await ba.render.frame({path,width:large?1920:960,height:large?804:402,samples:8})).render_ms;
}
const full=await proof('statue',true);
for(const o of studio)o.hide_render=true;
ob.hide_render=orb.hide_render=false;orb['glow']=1;
cam.location=[2.4,24,4.21];cam.rotation_euler=Vector([0,1.72,5.15]).sub(Vector(cam.location)).to_track_quat('-Z','Y').to_euler();
cam.data.ortho_scale=5.9;
const hands=await proof('grip',false);
return {full,hands,size:ob.dimensions.toArray(),verts:rows.map(q=>q.ob.data.vertices.length)};

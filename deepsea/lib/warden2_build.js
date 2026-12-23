// Import a single finished Warden. Save before adding the studio or preview instances.
import {material} from './core.js';
import {setup,camera,light} from './sea.js';
import {Vector} from 'mathutils';
const {root,kind='a',ply,save=false,still,view='bust'}=params;
await ba.session.reset({width:1600,height:900,fps:30});
bpy.ops.wm.ply_import({filepath:ply,forward_axis:'Y',up_axis:'Z',import_attributes:true});
const ob=C.view_layer.objects.active,m=ob.data,n=m.vertices.length;
ob.name='warden_'+kind;m.name=ob.name;
m.materials.clear();m.shade_smooth();
const a=new Float32Array(n),d=new Float32Array(n*4);
for(const [j,key] of ['da','db','dc','dd'].entries()){
 const attr=m.attributes.get(key);attr.data.foreach_get('value',a);
 for(let i=0;i<n;i++)d[i*4+j]=a[i];m.attributes.remove(attr);
}
m.attributes.new({name:'dat',type:'FLOAT_COLOR',domain:'POINT'}).data.foreach_set('color',d);m.update();
const path=root+'/assets/warden2_'+kind+'.blend';
if(save)await ba.session.save({path});
if(view==='none')return {n,path};
setup({width:1600,height:900,samples:44,gi:false});
const clay=material('Fired chalk',N=>{const c=N.dat(); const v=N.times(N.map(c.a,0,1,.35,1),N.map(c.b,0,1,.35,1));N.out(N.bsdf({'Base Color':N.mixc(v,[.046,.046,.045],[.55,.522,.473]),Roughness:.72}))});
m.materials.append(clay);
const w=D.worlds.new('Studio');C.scene.world=w;w.color=[.016,.024,.038];
const sun=(nm,dir,energy,color,size)=>light('SUN',nm,[0,0,0],{energy,color,size}).rotation_euler=Vector(dir).to_track_quat('-Z','Y').to_euler();
sun('Key',[-.93,-.78,-.64],view==="orb"?1.72:3.65,[1,.93,.83],.093);
sun('Fill',[.86,-.62,-.07],.69,[.54,.75,1],.41);
sun('Rim',[.3,.8,-.25],1.48,[.72,.83,1],.14);
const preview=(x,ang)=>{const obj=D.objects.new('Other angle',m);C.scene.collection.objects.link(obj);obj.location=[x,0,0];obj.rotation_euler=[0,0,ang];};
const full=view==='full',h=full?4.28:8.38;
const cam=camera({from:[0,38,h+(full?3.2:0)],to:[0,0,h],lens:55});
cam.data.type='ORTHO';cam.data.ortho_scale=full?26.6:5.47;
if(full){ob.rotation_euler=[0,0,.52];preview(8.45,0);preview(-8.85,-2.52)}
else if(view==='bust'){ob.rotation_euler=[0,0,.285]}
else if(view==='collar'){cam.location=[0,38,7.5];cam.rotation_euler=Vector([0,0,6.82]).sub(cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=4.8;}
else if(view==='fracture'){cam.location=[7,19,22];cam.rotation_euler=Vector([0,0,6.69]).sub(cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=6.25;}
else if(view==='profile'){cam.location=[0,38,7.5];cam.rotation_euler=Vector([0,0,8.16]).sub(cam.location).to_track_quat('-Z','Y').to_euler();ob.rotation_euler=[0,0,1.155];cam.data.ortho_scale=5.6;}
else if(view==='base'){cam.location=[9,21,.23];cam.rotation_euler=Vector([0,0,-.45]).sub(cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=9.68;}
else if(view==='hands'){cam.location=[0,38,11];cam.rotation_euler=Vector([0,1.3,5.24]).sub(cam.location).to_track_quat('-Z','Y').to_euler();ob.rotation_euler=[0,0,.25];cam.data.ortho_scale=4.62;}
else if(view==='orb'){cam.location=[0,18,3.55];cam.rotation_euler=Vector([0,0,7.231]).sub(cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=12.05;ob.rotation_euler=[0,0,.53];light('POINT','orb',[0,1.86,5.62],{energy:368,size:.415,color:[1,.72,.41]}).parent=ob;bpy.ops.mesh.primitive_uv_sphere_add({radius:.5,segments:96,ring_count:64,location:[0,1.86,5.62]});const orb=C.view_layer.objects.active;orb.parent=ob;orb.visible_shadow=false;orb.data.materials.append(material('Sun',N=>N.out(N.emit([1,.78,.49],8))));}
C.view_layer.update();
const r=await ba.render.frame({path:still});
return {n,still,ms:r.render_ms};

import {Geo,toObject, material,library,scatter} from 'core.js';
import {field} from 'field.js';
const root=params.root+'/shots/archive/';
await ba.session.reset({width:640,height:360,fps:24});
const sc=C.scene;sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=5;sc.cycles.use_denoising=true;
const cam=D.objects.new('Descent',D.cameras.new('Scope'));sc.collection.objects.link(cam);sc.camera=cam;cam.location=[0,-11,2.75];cam.rotation_euler=[1.61,0,0];cam.data.lens=29;cam.data.clip_end=2000;
sc.world=D.worlds.new('Water');sc.world.color=[.075,.075,.075];
const mirror=material('silver',N=>N.out(N.bsdf({'Metallic':.82,'Base Color':[.84,.84,.84],'Roughness':.028,'Emission Color':[.65,.65,.65],'Emission Strength':.45})));
const floor=new Geo;floor.box(0,0,-1,1800,1800,2);await toObject(floor,'Mirror',{mats:[mirror],smooth:false});
const clay=material('Clay',N=>{let z=N.sep(N.geom('Normal'))[2],y=N.sep(N.geom())[1];N.out(N.emit(N.mixc(N.map(y,0,275,0,1),N.map(z,-1,.18,.58,.016),[.27,.27,.27])))});
const g=new Geo;g.sphere(0,0,0,1,28,18);const lib=library('Glass');await toObject(g,'Unit',{mats:[clay],coll:lib});
const q=new Geo;q.sphere(0,0,4.5,.3,56,32,{sz:1.13});q.tube([[0,0,4.64],[0,0,8]],u=>.034*(1-u),8);await toObject(q,'Return',{mats:[material('Bright',N=>N.out(N.emit([15,15,15])))]});
let obs=[],images=[],data=[];
for(let i=0;i<3;i++){let f=field(i);data.push(f.length);let ob=scatter('Study'+i,f,lib);ob.hide_render=true;obs.push(ob)}
for(let i=0;i<3;i++){obs[i].hide_render=false;let path=root+'study_'+i+'.png';await ba.render.frame({path});images.push(path);obs[i].hide_render=true;}
obs[1].hide_render=false;await ba.session.save({path:root+'forms.blend'});
await ba.render.contact_sheet({images,path:root+'forms_01.png',cols:3,tile_width:480,label_position:'none',gutter:5});return data;

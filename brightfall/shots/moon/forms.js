import {shell} from './study.js';
import {Vector} from 'mathutils';
import {material} from './core.js';
await ba.session.reset({width:1680,height:570,fps:24});
const sc=C.scene,path=params.root+'/shots/moon/';
sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=10;sc.cycles.use_denoising=true;sc.cycles.max_bounces=2;
const mat=material('clay',n=>n.out(n.bsdf({'Base Color':[.39,.39,.39],Roughness:.69})));
for(let s=0;s<3;s++)for(let k=0;k<4;k++){
 const a=await shell(s,k,84-k*10,mat,true);
 a.location=[(s-1)*368,0,0];
}
function add(d,p,target){const o=D.objects.new(d.name,d);sc.collection.objects.link(o);o.location=p;o.rotation_euler=Vector(target).sub(o.location).to_track_quat('-Z','Y').to_euler();return o}
const c=D.cameras.new('Study');c.type='ORTHO';c.ortho_scale=1104;c.clip_end=4000;sc.camera=add(c,[0,-1000,-80],[0,0,0]);
const d=D.lights.new('light','SUN');d.energy=5;d.angle=.23;add(d,[-5,-6,8],[0,0,0]);
const w=sc.world=D.worlds.new('Slate');w.color=[.15,.15,.15];
await ba.session.save({path:path+'study.blend'});
const r=await ba.render.frame({path:path+'forms_01.png'});
return r;


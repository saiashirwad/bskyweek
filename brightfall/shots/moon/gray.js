import {Vector} from 'mathutils';
import {rates} from './growth.js';
const sc=C.scene,path=params.root+'/shots/moon/';
for(let k=0;k<5;k++)D.objects.get('Drum '+k).rotation_euler=[0,-4.5*rates[k],0];
function add(d,p,target){const o=D.objects.new('FX '+d.name,d);sc.collection.objects.link(o);o.location=p;o.rotation_euler=Vector(target).sub(o.location).to_track_quat('-Z','Y').to_euler();return o}
const c=D.cameras.new('Study');c.lens=31;c.clip_end=4000;sc.camera=add(c,[0,-715,-84],[0,0,49]);
const d=D.lights.new('light','SUN');d.energy=3.3;d.angle=.18;add(d,[-5,-6,8],[0,0,0]);
const w=sc.world=D.worlds.new('Slate');w.color=[.15,.15,.15];
const r=await ba.render.frame({path:path+'forms_'+params.id+'.png',percentage:75,samples:8});return r;


import {people} from './crowd.js';
import {Geo,material,toObject} from 'core.js';
import {setup,camera,light,grade} from 'sea.js';
import {keys} from 'motion.js';
import {Vector} from 'mathutils';
const {dir,id,root,group=false}=params;
await ba.session.reset({width:1920,height:804,fps:24});
setup({width:1920,height:804,fps:24,samples:16,gi:false,exposure:.15});
const sc=C.scene;sc.frame_start=1;sc.frame_end=96;
const cast=people(root);
const w=D.worlds.new('Night sea');sc.world=w;w.color=[.018,.034,.056];
const sun=(name,direction,color,energy,size)=>light('SUN',name,[0,0,3],{size,energy,color}).rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler();
sun('Backwash',[-.34,1,-.63],[.36,.72,1],2.6,.23);
sun('Green light',[.64,-.48,-.67],[.47,.82,.82],1.21,.41);
const mat=material('Slate',N=>{
 const p=N.coord('Object'),n=N.noise(p,3.7,6,.61).fac;
 const band=N.noise(p,45,3,.6).fac;
 N.out(N.bsdf({'Base Color':N.mixc(n,[.007,.009,.013],[.03,.051,.057]),Roughness:.62,Normal:N.bump(band,.4,.0012)}));
});
const g=new Geo();g.box(0,3,-.05,80,80,.1);await toObject(g,'Floor',{mats:[mat],smooth:false});
grade({bloom:.21,bloomSize:.52,threshold:1.16,vignette:.37,disperse:0,grain:0});
const cam=camera({from:[0,-3,.54],to:[0,0,.24],lens:25.3});
const logs=[];
async function shoot(view,frame,from,to,lens){
 cam.location=from;cam.rotation_euler=Vector(to).sub(Vector(from)).to_track_quat('-Z','Y').to_euler();cam.data.lens=lens;
 sc.frame_set(frame);C.view_layer.update();
 const path=dir+'/'+view+'_'+id+'.png';
 const out=await ba.render.frame({path,width:1920,height:804,samples:16});
 logs.push([view,out.render_ms]);
}
if(!group){
 const a=cast.person({name:'Stationary',mode:'stand',position:[-.336,0,0]});
 const b=cast.person({name:'Walking',mode:'walk',phase:.09,position:[.336,0,0]});
 keys(b.body,'location',[[1,-.54],[96,.52875]],{index:1,ease:'LINEAR'});
 for(const [view,turn] of [['front',Math.PI],['side',-Math.PI*.5],['back',0]]){
  a.body.rotation_euler=[0,0,turn];b.body.rotation_euler=[0,0,turn];
  await shoot(view,49,[0,-3,.436],[0,0,.222],25.3);
 }
 await shoot('detail',49,[.92,-1.62,.61],[.05,0,.231],36);
}else{
 cast.procession({name:'Up the road',path:[[0,0,0],[0,2,0],[.54,4,0],[.85,5,0],[.85,7.5,0]],width:4.1,lod:'middle',count:60,seed:181,lights:32});
 await shoot('depart',39,[-1.04,-3.57,1.75],[.07,2.78,.2],32);
 await shoot('arrive',39,[1.83,10.91,1.70],[.61,3.91,.13],32);
}
return logs;

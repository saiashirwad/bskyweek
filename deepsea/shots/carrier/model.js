import {paint} from './texture.js';
import {animal,EYE} from './anatomy.js';
import {material} from './core.js';
import {setup,camera,light} from './sea.js';
import {Vector} from 'mathutils';
const {dir,id,root}=params;
await ba.session.reset({width:960,height:540,fps:24});
setup({width:960,height:540,fps:24,gi:false,samples:10});
const simple=(name,c)=>material(name,N=>N.out(N.bsdf({'Base Color':c,Roughness:.64})));
const clay=simple('Fired chalk',[.43,.406,.37]),eye=material('Eye',N=>{
 const d=N.dat(),c=N.mixc(N.times(N.map(d.a,.85,.89),N.map(d.a,1.48,1.24)),[.006,.007,.007],[.34,.3,.23]);
 N.out(N.bsdf({'Base Color':c,Roughness:.13,'Coat Weight':.4}));
});
const o=await animal([clay,eye,simple('Baleen',[.24,.225,.2]),simple('Yoke',[.32,.3,.26]),simple('Link',[.16,.14,.12]),simple('Shell',[.6,.56,.49])]);
C.scene.frame_end=240;C.scene.frame_set(133);
const stash=Array.from(o.data.materials),final=paint();
for(let i=0;i<6;i++)o.data.materials[i]=final[i];
await ba.session.save({path:root+'/assets/leviathan.blend'});
for(let i=0;i<6;i++)o.data.materials[i]=stash[i];
const w=D.worlds.new('Grey');C.scene.world=w;w.color=[.055,.064,.078];
for(const [x,y,z,e,c] of [[.85,1,.72,3.65,[1,.94,.84]],[-1,.8,.01,.96,[.6,.76,1]],[-.5,-1,.66,2.76,[.77,.86,1]]])light('SUN','Studio',[x,y,z],{to:[0,0,0],color:c,size:.135,energy:e});
const cam=camera({from:[0,200,0],to:[0,0,0]}),images=[];
for(const [i,[from,to,l]] of [[[0,325,16],[0,0,-3],40],[[-62,112,-2],[-8,52,-4],25],[[-370,0,20],[0,-43,-8],39],[[0,-50,525],[0,-43,0],38],[[-52,66,5],EYE,52]].entries()){
 cam.location=from;cam.rotation_euler=Vector(to).sub(Vector(from)).to_track_quat('-Z','Y').to_euler();cam.data.lens=l;
 const path=dir+'/anatomy_'+id+'_'+i+'.png';await ba.render.frame({path});images.push(path);
}
await ba.render.contact_sheet({path:dir+'/clay_'+id+'.png',images:images.slice(0,4),cols:2,tile_width:480});
return {n:o.data.vertices.length,images};

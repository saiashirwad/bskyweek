import bpy from 'bpy';
import { pass, root as finRoot, span, halfBreadth, finSection } from './transit.js';
import { Geo, V, TAU, toObject, material, smooth, lerp, rng, library, scatter, fbm } from 'core.js';
import { light, camera } from 'sea.js';
import { keys, travel, driftSnow } from 'motion.js';
import { pose, visitor, dive } from './path.js';
const D=bpy.data, C=bpy.context;
const lamp=[1,.86,.66], cold=[.42,.80,.95];
const framePairs = fn => Array.from({length:240},(_,i)=>[i+1,fn(i/24)]);
const property = (name,pairs) => { C.scene[name]=.5; keys(C.scene,'["'+name+'"]',pairs); };
const sample = (o,fn,path='location') => travel(o,1,240,(_,f)=>fn((f-1)/24),{step:1,path});
export function dolly(){
  const cam = camera({from:[-96,-78,6],to:[0,0,-120],lens:19,focus:100,fstop:1.1,clip:1500});
  cam.data.clip_start=.25;
  sample(cam,s=>pose(s).eye);
  sample(cam,s=>pose(s).rotation,'rotation_euler');
  for (const [path,k] of [['lens','lens'],['shift_x','dx'],['shift_y','dy']])
    keys(cam.data,path,framePairs(s=>pose(s)[k]));
  keys(cam.data,'dof.focus_distance',[[1,260],[36,164],[97,92],[240,83]]);
  return cam;
}
export function cues(){
  property('nose',pass.nose);
  property('openSea',[[1,1],[193,1],[217,.93],[226,.69],[235,0],[240,0]]);
  property('lampPower',[[1,.28],[36,.8],[83,1],[207,1],[225,.26],[237,0]]);
  property('tracery',[[1,.18],[18,.32],[66,1],[240,1]]);
}
export async function eclipse(){
  const sky=light('SPOT','Zenith',[-40,-30,330],{to:[20,20,-150],color:cold,energy:3.7e6,size:23,angle:80,blend:.8});
  const sliver=light('SPOT','Cleft',pass.source,{to:[104,60,-165],color:cold,energy:2.25e7,size:4,angle:9,blend:.4});
  const fill=light('AREA','Waterline',[-50,18,78],{to:[-52,-20,-65],color:cold,energy:5700,size:86,shadow:false});
  for(const o of [sky,sliver,fill]){
    const e=o.data.energy;
    keys(o.data,'energy',[[1,e],[193,e],[213,e*.87],[225,e*.5],[235,0],[240,0]]);
  }
  const shadow=new Geo();
  shadow.surf(1,240,(u,v)=>{
    const y=300*v;
    return [(u*2-1)*halfBreadth(y),y,0];
  });
  for(const side of [-1,1])shadow.surf(96,1,(u,v)=>{
    const x=finRoot+span*u,[center,radius]=finSection(x);
    return [side*x,center+(2*v-1)*radius,0];
  },{flip:side<0});
  const cutter=await toObject(shadow,'Carrier | shadow above the rim',{mats:[material('Umbra',N=>N.out(N.bsdf({'Base Color':[.001,.001,.001],Roughness:1})))]});
  cutter.rotation_euler=[0,0,-Math.atan2(pass.sin,pass.cos)];
  cutter.location=[0,0,pass.height];
  for(const [i,w,b] of [[0,pass.sin,pass.cos],[1,pass.cos,-pass.sin]])
    keys(cutter,'location',pass.nose.map(([f,y])=>[f,y*w+pass.offset*b]),{index:i});
}
// The light is integrated on a bundle of nested, additive shells. The
// outermost shell contributes almost nothing, even grazing the lens.
export async function submersible(root){
  const ob=D.libraries.load(root+'/assets/vessel.blend',{objects:['vessel']}).objects[0];
  C.scene.collection.objects.link(ob);
  const metal=(name,c,r)=>material(name,N=>N.out(N.fog(N.bsdf({'Base Color':c,Roughness:r,Metallic:.34}))));
  const hot=(name,c,e)=>material(name,N=>N.out(N.fog(N.emit(c,N.times(e,N.attr('lampPower','VIEW_LAYER').fac)))));
  const mats=[metal('Charcoal enamel',[.063,.082,.086],.4),metal('Rubber',[.006,.01,.012],.6),
    hot('Search lamps',lamp,7),hot('Running light',[1,.46,.18],.4),metal('Canopy',[.01,.026,.029],.15),hot('Cockpit',lamp,.3)];
  mats.forEach((m,i)=>{ob.material_slots[i].material=m;});
  const pivot=D.objects.new('Descent',null); C.scene.collection.objects.link(pivot);
  ob.parent=pivot;
  const axis=V.norm([0,1,-.17]);
  pivot.rotation_euler=[Math.asin(dive[2])+Math.atan(.17),0,Math.atan2(-dive[0],dive[1])];
  sample(pivot,visitor);
  const spot=light('SPOT','Sounding',[0,1.22,.05],{to:V.add([0,1.22,.05],axis),color:lamp,angle:15,blend:1,size:.18,shadow:false,range:95});
  spot.parent=pivot;
  keys(spot.data,'energy',[[1,3500],[65,16000],[207,16000],[228,2500],[237,0]]);
  const m=material('Searchlight penumbra',N=>{
    const d=N.dat(),w=N.attr('lampPower','VIEW_LAYER').fac;
    const cone=N.pow(N.max(0,N.minus(1,d.b)),3.1);
    const mist=N.map(N.noise(N.geom('Position'),.24,3,.6).fac,.28,.72,.68,1.23);
    const fade=N.times(N.times(N.times(cone,w),mist),N.times(N.clear(),d.c));
    N.out(N.adds(N.glass0(),N.emit(lamp,N.times(fade,N.map(d.b,0,.018,0,1)))));
  },{blend:true});
  const g=new Geo();
  for (const side of [-1,1]){
    g.push(Geo.along([side*.36,.92,.486],[side*.021,1,-.17]));
    for(let i=0;i<9;i++){
      const k=(i+.5)/9;
      g.surf(24,32,(u,t)=>{
        const len=104*t*t,r=.065+len*(.028+.21*k);
        return [r*Math.cos(TAU*u),r*Math.sin(TAU*u),len,u,t*t,.015*Math.exp(-4.4*k*k),0];
      },{wrapU:true});
    }
    g.pop();
  }
  const beam=await toObject(g,'Twin pools of lamplight',{mats:[m]});beam.parent=pivot;beam.visible_shadow=false;
  return ob;
}
// Fine motes, scattered in world space in veils along the entire dolly path.
export async function marineSnow(){
  const lib=library('Silt grains'),q=new Geo(),R=rng(734);
  q.sphere(0,0,0,1,6,4);
  const m=material('Backscatter',N=>{
    const t=N.attr('tint','INSTANCER').fac;
    const dist=N.add('ShaderNodeCameraData').outputs.get('View Distance');
    const fade=N.times(N.map(dist,14,23,0,1,'SMOOTHSTEP'),N.map(dist,37,70,1,0));
    const light=N.times(N.attr('openSea','VIEW_LAYER').fac,N.times(fade,N.times(t,.073)));
    N.out(N.adds(N.glass0(),N.emit(cold,light)));
  },{blend:true});
  (await toObject(q,'Fleck',{coll:lib,mats:[m]})).visible_shadow=false;
  const center=[-69,-63,-9],size=[104,80,116],it=[];
  for(let i=0;i<18500;i++){
    const p=center.map((a,i)=>a+size[i]*(R()-.5));
    const density=smooth(-.14,.19,fbm(p[0]*.06,p[1]*.05,p[2]*.075,3));
    if(R()>density*.64) continue;
    it.push({p,s:R.range(.003,.011),i:0,t:R()**2*density});
  }
  const flakes=scatter('Flurries',it,lib);flakes.visible_shadow=false;
  driftSnow(flakes,{center,size,vel:[.1,.03,-.13],wander:.44});
}

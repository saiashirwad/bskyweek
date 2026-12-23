import {sheet,living,surfaceFrame} from 'tissue.js'
import {grafts} from 'graft.js'
import {sea} from 'ocean.js'
import {tissue,implants,bead,silt} from 'optics.js'
import {V,toObject} from 'core.js'
import {grade} from 'lens.js'
import {Vector} from 'mathutils'
const dir=params.root+'/shots/animal/',id=params.id,shot=params.shot||'wide',t=params.t??({wide:2,axis:6,close:5}[shot])
await ba.session.reset({width:1920,height:1080,fps:24})
const sc=C.scene
sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=params.spp||32;sc.cycles.use_denoising=true;sc.cycles.denoiser='OPENIMAGEDENOISE';sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=2;sc.cycles.volume_bounces=1;sc.cycles.sample_clamp_indirect=3
sc.view_settings.look='AgX - Medium High Contrast'
const cam=D.objects.new('Eye',D.cameras.new('Eye'));sc.collection.objects.link(cam);sc.camera=cam
const at=sheet(1,t)
let eye=[-96,196,206],target=[0,0,-16],lens=30.7,drop=[-14,57,109]
if(shot==='axis'){eye=[0,0,33];target=[0,0,-3];lens=6;drop=[0,0,15]}
if(shot==='close'){
 const {o,n,a,b}=surfaceFrame(at,params.u??3.595,params.v??2.422)
 drop=V.add(o,V.mul(n,1.9))
 eye=V.add(drop,V.add(V.mul(a,7.4),V.add(V.mul(n,9),V.mul(b,-8.8))))
 target=V.add(drop,V.mul(n,-2.5));lens=31
}
cam.location=eye;cam.rotation_euler=Vector(target).sub(Vector(eye)).to_track_quat('-Z','Y').to_euler()
cam.data.lens=lens;cam.data.clip_end=2000;cam.data.clip_start=.04
await sea(t)
const skin=tissue(t,drop,shot)
const {g,f}=living(at,t,params.nu||1280,params.nv||320)
const mantle=await toObject(g,'Eversion',{mats:[skin]})
mantle.data.attributes.new({name:'wind',type:'FLOAT_VECTOR',domain:'POINT'}).data.foreach_set('vector',f)
if(shot==='close'){
 const nu=params.nu||1280,nv=params.nv||320
 let co=new Float32Array(g.p)
 if(t!==5){
  const ref=sheet(1,5)
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)co.set(ref(i*2*Math.PI/nu,j*2*Math.PI/nv),3*(i+j*nu))
 }
 mantle.data.attributes.new({name:'rest',type:'FLOAT_VECTOR',domain:'POINT'}).data.foreach_set('vector',co)
}
if(shot!=='wide'){
 const smooth=mantle.modifiers.new('Elastic recovery','SUBSURF')
 smooth.levels=1;smooth.render_levels=1
}
await grafts(at,...implants())
await bead(drop,t)
await silt(eye,t)
for(let m of D.materials) m.cycles.emission_sampling="NONE"
grade({bloom:.54,bloomSize:.58,threshold:.9,disperse:.005,vignette:.52,grain:0})
const save=await ba.session.save({path:dir+(params.final?shot+'_02':'study')+'.blend'})
const r=await ba.render.frame({path:dir+'look_'+id+'.png',percentage:params.pct||100})
return {eye,drop,stats:r.stats,ms:r.render_ms,gpu:r.device,problems:save.problems}

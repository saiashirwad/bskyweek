import {sheet,body} from 'tissue.js'
import {toObject,material} from 'core.js'
import {Vector} from 'mathutils'
const dir=params.root+'/shots/animal/'
await ba.session.reset({width:640,height:360,fps:24})
const sc=C.scene
sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=5;sc.cycles.use_denoising=true;sc.cycles.max_bounces=2
sc.world=D.worlds.new('Clay');sc.world.color=[.52,.52,.52]
const cam=D.objects.new('Eye',D.cameras.new('Eye'));sc.collection.objects.link(cam);sc.camera=cam
cam.location=[32,-225,183];cam.rotation_euler=Vector([0,0,-9]).sub(cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=32;cam.data.clip_end=2000
const key=D.objects.new('Key',D.lights.new('Key','SUN'));sc.collection.objects.link(key)
key.rotation_euler=[-.35,.95,0];key.data.energy=5;key.data.angle=.22
const mat=material('Shale',N=>N.out(N.bsdf({'Base Color':[.32,.32,.32],Roughness:.5})))
let images=[]
for(let j=0;j<3;j++){
 const ob=await toObject(body(sheet(j,2),640,144),'Eversion '+j,{mats:[mat]})
 const path=dir+'clay_'+j+'.png';images.push(path)
 await ba.render.frame({path});ob.hide_render=true
}
D.objects.get('Eversion 1').hide_render=false
await ba.session.save({path:dir+'forms.blend'})
return await ba.render.contact_sheet({path:dir+'forms_01.png',images,cols:3,tile_width:640,label_position:'none'})

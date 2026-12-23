import bpy from 'bpy'
import {Geo,dsl,material,toObject} from 'core.js'
const D=bpy.data,C=bpy.context
export async function sea(t){
 const sc=C.scene
 sc.world=D.worlds.new('Scattered gold');sc.world.use_nodes=true
 const nt=sc.world.node_tree;nt.nodes.clear()
 const N=dsl(nt)
 const z=N.sep(N.coord('Normal'))[2]
 const bg=N.add('ShaderNodeBackground',{}, {Color:[.97,.722,.286,1],Strength:N.plus(.007,N.times(.97,N.pow(N.map(z,.12,1),2.2)))})
 N.add('ShaderNodeOutputWorld',{}, {Surface:bg.outputs[0]})
 const key=D.objects.new('Upwelling',D.lights.new('Warm column','SUN'));sc.collection.objects.link(key)
 key.rotation_euler=[3.46,-.47,.18];key.data.energy=3.4;key.data.angle=.21;key.data.color=[1,.79,.52]
 const volume=material('Liquid III',(n,m)=>{
  const {sep,comb,times,plus,noise,map,pow}=n
  let [x,y,z]=sep(n.geom())
  // Cross sections perpendicular to the rising light. Slowly shear the entire
  // field with depth so separate bands cross the sightline at different ranges.
  const u=plus(plus(x,times(.34,y)),times(z,.145+.057*Math.sin(.62*t)))
  const v=plus(y,times(z,.27+.044*Math.cos(.49*t)))
  const sheet=comb(plus(u,t*.87),times(.092,v),0)
  const bands=pow(map(noise(sheet,.035,2,.45).fac,.39,.76),2.7)
  const lines=pow(map(noise(sheet,.161,1,.43).fac,.42,.81),2.4)
  const intensity=times(map(z,186,-105,.044,1),plus(.00005,times(bands,plus(.0034,times(.009,lines)))))
  const fog=n.add('ShaderNodeVolumeScatter',{}, {Color:[.74,.82,.83,1],Density:.00041,Anisotropy:.22}).outputs[0]
  const abs=n.add('ShaderNodeVolumeAbsorption',{}, {Color:[.51,.54,.56,1],Density:.0024}).outputs[0]
  const shafts=n.emit([1,.736,.32],intensity)
  n.out(null,n.adds(n.adds(fog,abs),shafts))
  m.cycles.volume_step_rate=10
 })
 const water=new Geo();water.box(0,0,80,860,860,520)
 await toObject(water,'Amber',{mats:[volume],smooth:false})
}

import bpy from 'bpy'
import {Geo,TAU,material,toObject,dsl,scatter,library,rng,V,noise3} from 'core.js'
const D=bpy.data,C=bpy.context
const {cos,sin}=Math

// A swaying projected field, focused caustics nested inside broad swells.
function swell(N,p,t){
 const {vmath:vm,noise,plus,times,map,pow,voronoi}=N
 const v=vm('ADD',p,[t*.71,t*.53,0])
 const bend=vm('ADD',v,vm('SCALE',noise(v,.038,3,.53).color,null,13))
 const edge=voronoi(bend,.09,'DISTANCE_TO_EDGE').dist
 return plus(map(noise(v,.065,3).fac,.28,.74,.2,1.4),times(1.7,pow(map(edge,.16,0),3)))
}
import {dermis} from 'dermis.js'
export function tissue(t,drop,shot){
 return material('Mantle • transmission',N=>{
  const {vmath:vm,plus,minus,times,pow,map,noise,voronoi,mixc,geom,sep,comb,attr}=N
  let data=attr('dat'),p=data.vec,depth=data.alpha
  const ripple=noise(p,.29,4,.59,.13),broad=noise(p,.079,4,.52,.2)
  const warped=vm('ADD',p,vm('SCALE',broad.color,null,5.6))
  const sac=voronoi(warped,.12).dist
  const pocket=pow(map(sac,.71,.13),1.6)
  const mesh=voronoi(warped,.39,'DISTANCE_TO_EDGE').dist
  const walls=map(mesh,.076,.008)
  // The first two components are periodic coordinates transverse to the helical bundles.
  const [a,b,pulse]=sep(attr('wind').vec)
  const helix=comb(plus(a,times(3,broad.fac)),plus(b,times(2.6,ripple.fac)),times(.1,sep(p)[2]))
  const cord=noise(helix,.45,2,.57).fac
  const strand=noise(helix,2.6,2,.51).fac
  let nerves=plus(times(map(cord,.55,.78),.79),times(map(strand,.49,.77),.21))
  let thin=pow(minus(1,depth),2.3)
  const normal=geom('Normal'),[x,y,z]=sep(geom()),nz=sep(normal)[2]
  let swim=swell(N,comb(plus(x,times(.19,z)),y,0),t)
  let wrap=pow(map(nz,.97,-1,.06,1),1.5)
  let internal=plus(plus(times(.84,thin),times(.29,wrap)),times(.08,N.facing(.44)))
  let light=times(internal,plus(.42,times(.76,swim)))
  const scatter=times(plus(.21,times(1.58,pocket)),times(map(walls,0,1,1,.73),map(ripple.fac,.25,.8,.61,1.39)))
  const density=times(scatter,minus(1,times(.69,nerves)))
  let col=N.ramp(plus(thin,times(.35,wrap)),[[0,[.21,.013,.009]],[.3,[.48,.054,.022]],[.65,[1,.26,.062]],[1,[1,.52,.19]]])
  let glow=vm('SCALE',col,null,times(density,light))
  let pumping=times(times(pow(pulse,15),pow(nerves,2)),map(broad.fac,.27,.75,.03,1.8))
  glow=vm('ADD',glow,vm('SCALE',[1,.59,.19],null,pumping))
  // Thin parallel bands beneath the membrane come and go in groups.
  const fascicle=noise(vm('ADD',helix,vm('SCALE',ripple.color,null,.51)),1.62,2,.5).fac
  const glint=times(pow(map(fascicle,.49,.81),2),pow(map(cord,.36,.72),2))
  const broken=times(glint,map(broad.fac,.36,.63,.03,.46))
  glow=vm('ADD',glow,vm('SCALE',[1,.53,.16],null,broken))
  const d=vm('DISTANCE',geom(),drop)
  glow=vm('ADD',glow,vm('SCALE',[1,.24,.045],null,times(pow(map(d,6,.1),3),times(1.8,density))))
  const fine=noise(p,5,3,.55,.22).fac
  const fineBump=N.bump(plus(times(.13,walls),plus(times(.56,strand),fine)),.44,.042)
  let wet=N.add('ShaderNodeBump',{}, {Height:plus(times(.36,pocket),ripple.fac),Distance:.28,Strength:.36,Normal:fineBump}).outputs[0]
  if(shot==='wide'){
   // Aggregate colour of small capillary beds seen against the deeper chambers.
   const strands=noise(helix,1.28,3,.53).fac
   let detail=plus(times(.49,noise(p,.92,4,.61).fac),times(.51,strands))
   const branches=times(map(detail,.5,.74,.003,.72),map(broad.fac,.4,.64,.015,.68))
   glow=vm('ADD',vm('SCALE',glow,null,map(detail,.21,.79,.51,1.64)),vm('SCALE',[1,.56,.23],null,branches))
  }
  if(shot==='close'){
   const {dapple,wrinkle}=dermis(N,attr('rest').vec,glow,wet,drop)
   glow=dapple;wet=wrinkle
  }
  N.out(N.bsdf({'Base Color':mixc(broad.fac,[.064,.009,.004],[.43,.109,.033]),Roughness:map(fine,.25,.74,.09,.32),IOR:1.46,'Subsurface Weight':.19,'Subsurface Scale':1.4,'Subsurface Radius':[1,.44,.18],'Emission Color':glow,'Emission Strength':1,Normal:wet}))
 })
}
export function implants(){
 const slab=material('Manganese',N=>{
  const p=N.attr('dat').vec,n=N.noise(p,1.4,5).fac
  N.out(N.bsdf({'Base Color':N.mixc(N.map(n,.53,.84),[.009,.006,.014],[.093,.05,.021]),Roughness:N.map(n,.2,.87,.18,.68),Metallic:.49,Normal:N.bump(n,.5,.062)}))
 })
 const scar=material('Pearlescent repair',N=>{
  const p=N.attr('dat'),n=N.noise(p.vec,1.7,5,.61,.12).fac
  N.out(N.bsdf({'Base Color':[.68,.41,.2],'Subsurface Weight':.5,'Subsurface Scale':.64,Roughness:.26,Normal:N.bump(n,.64,.11),'Emission Color':[1,.55,.24],'Emission Strength':N.times(n,N.map(p.alpha,0,.77,.58,.045))}))
 })
 return [slab,scar]
}
export async function sea(t){
 const sc=C.scene
 sc.world=D.worlds.new('Scattered gold');sc.world.use_nodes=true
 const tree=sc.world.node_tree;tree.nodes.clear()
 const N=dsl(tree),{sep,comb,noise,times,plus,map,pow,vmath:vm}=N
 const [x,y,z]=sep(N.coord('Normal'))
 const incline=map(z,.12,.99,.008,1)
 const ray=comb(plus(x,t*.005),y,times(z,.1))
 const wobble=noise(ray,4.3,4,.49,.25)
 const rip=noise(ray,23,4,.56,.35)
 const light=times(pow(incline,1.5),plus(map(wobble.fac,.26,.82,.3,1.84),map(rip.fac,.35,.74,.05,.45)))
 const shafts=noise(comb(plus(times(x,2.2),times(z,.6)),times(y,1.3),times(z,.13)),5.1,2.9,.55,.23).fac
 const shafts2=noise(comb(plus(times(x,5),times(z,1.34)),times(y,2.9),times(z,.31)),11,3,.51,.07).fac
 const beams=times(map(shafts,.24,.76,.55,1.55),map(shafts2,.25,.83,.87,1.18))
 const bg=N.add('ShaderNodeBackground',{}, {Color:[.96,.695,.217,1],Strength:plus(.012,times(times(light,beams),.86))})
 N.add('ShaderNodeOutputWorld',{}, {Surface:bg.outputs[0]})
 const key=D.objects.new('Upwelling',D.lights.new('Warm column','SUN'));sc.collection.objects.link(key)
 key.rotation_euler=[3.46,-.47,.18];key.data.energy=3.4;key.data.angle=.21;key.data.color=[1,.79,.52]
 const volume=material('Liquid III',N=>{
  const fog=N.add('ShaderNodeVolumeScatter',{}, {Color:[.74,.82,.83,1],Density:.00051,Anisotropy:.24}).outputs[0]
  const abs=N.add('ShaderNodeVolumeAbsorption',{}, {Color:[.51,.54,.56,1],Density:.0021}).outputs[0]
  N.out(null,N.adds(fog,abs))
 })
 const water=new Geo();water.box(0,0,80,860,860,520)
 await toObject(water,'Amber',{mats:[volume],smooth:false})
}
export async function bead(p,t){
 const core=material('Home',N=>N.out(N.emit([1,.72,.36],t===5?24:210)))
 const fluid=material('Drop',N=>N.out(N.bsdf({'Base Color':[1,.88,.63],IOR:1.19,'Transmission Weight':1,Roughness:.06,'Emission Color':[1,.48,.13],'Emission Strength':.38})))
 let g=new Geo()
 g.sphere(...p,.089,36,28,{sz:1.26});g.mat=1
 g.surf(72,40,(a,b)=>{
   let r=.294*sin(Math.PI*b)*(1+.043*sin(3*a*TAU+t*7)+.11*cos(Math.PI*b))
   return [p[0]+r*cos(a*TAU),p[1]+r*sin(a*TAU),p[2]-.36*cos(Math.PI*b)]
 },{wrapU:true})
 await toObject(g,'Returning',{mats:[core,fluid]})
 let glint=material('Wake',N=>N.out(N.emit([1,.56,.21],N.times(t===5?6:24,N.pow(N.minus(1,N.dat().b),2)))))
 g=new Geo();g.tube(Array.from({length:42},(_,i)=>{let a=i/41;return V.add(p,[a*.14*sin(a*9-4*t),a*.16*cos(6*a-5*t),.31+4.65*a])}),a=>.024*(1-a)**.94,8)
 await toObject(g,'Trace',{mats:[glint]})
 const l=D.objects.new('Local light',D.lights.new('Six units','POINT'));C.scene.collection.objects.link(l)
 l.location=V.add(p,[-.42,0,-.05]);l.data.energy=64;l.data.color=[1,.61,.22];l.data.shadow_soft_size=.52;l.data.use_custom_distance=true;l.data.cutoff_distance=6
}
export async function silt(cam,t){
 let lib=library('Floc'),g=new Geo();g.sphere(0,0,0,1,6,4,{sz:1.37})
 let dust=material('Suspension',N=>N.out(N.bsdf({'Base Color':[.31,.21,.087],Roughness:.62,'Emission Color':[1,.62,.21],'Emission Strength':N.times(.41,N.rand())})))
 await toObject(g,'Fine grain',{mats:[dust],coll:lib})
 let items=[],R=rng(91)
 for(let i=0;i<6400;i++){
   let v=[R.gauss(),R.gauss(),R.gauss()]
   let d=R.range(2,72), p=V.add(cam,V.mul(V.norm(v),d))
   if(noise3(...V.mul(p,.095))<-.15)continue
   items.push({p,r:[R()*3,R()*3,R()*3],s:d*(.00021+.0007*R()**3)})
 }
 for(let i=0;i<41000;i++){
  const p=[R.range(-169,169),R.range(-209,144),R.range(-81,281)]
  let n=noise3(...V.mul(p,.039))
  if(n<.01) continue
  p[0]+=sin(t*.31+p[2]*.06)*1.7;p[1]+=1.4*cos(t*.43+p[0]*.05)
  let d=V.len(V.sub(p,cam))
  let size=Math.min(.155*R()**2+.012,d*.00091)
  items.push({p,r:[R()*3,R()*3,R()*3],s:size})
 }
 scatter('Currents',items,lib)
}

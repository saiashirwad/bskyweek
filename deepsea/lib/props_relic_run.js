const jobs=[barge,stele,brazier,()=>amphora(false),()=>amphora(true),hand,arch,dome,shrine,stairs,drums,chain]
const stats=[],selected=params.ids??jobs.map((_,i)=>i)
if(params.library){
 const path=params.root+'/assets/relics.blend'
 const names=selected.map(i=>'relic_'+String(i).padStart(2,'0'))
 const obs=D.libraries.load(path,{objects:names}).objects
 for(const name of names){
   const ob=obs.find(o=>o.name===name),m=ob.data
   C.scene.collection.objects.link(ob)
   const p=new Float32Array(3*m.vertices.length)
   m.vertices.foreach_get('co',p)
   const [a,b]=bounds({p})
   stats.push({name,n:m.vertices.length,size:V.sub(b,a).map(x=>+x.toFixed(3)),min:a})
 }
}else for(const i of selected){
 g=new Parts();R=rng(1197+i)
 jobs[i]()
 erode([.54,.85,.62,.422,.309,.729,1.4,1.26,.72,1.33,1.21,1][i],i*8.934)
 orient(g)
 const name='relic_'+String(i).padStart(2,'0')
 stats.push(await finish(g,name,[],i===4?29:i===5?35:48))
}
if(params.reuse){
 const all=jobs.map((_,i)=>i).filter(i=>!selected.includes(i)).map(i=>'relic_'+String(i).padStart(2,'0'))
 const old=D.libraries.load(params.root+'/assets/'+params.reuse+'.blend',{objects:all}).objects
 for(const ob of old)C.scene.collection.objects.link(ob)
}
if(params.save)await ba.session.save({path:params.root+'/assets/'+(params.dest??'relics')+'.blend'})
if(params.reuse)for(const ob of D.objects)if(!stats.some(x=>x.name===ob.name))ob.hide_render=true
const clay=material('Patinated shell lime',N=>{
 const d=N.dat()
 const c=N.mixc(N.times(N.pow(d.a,.68),N.plus(.31,N.times(d.b,.69))),[.082,.064,.056],N.mixc(d.d,[.47,.452,.406],[.686,.561,.357]))
 N.out(N.bsdf({'Base Color':c,Roughness:.8}))
})
const cols=params.cols??4,cell=params.cell??5.3,spacing=params.spacing??4.2
for(let k=0;k<stats.length;k++){
 const {name,size,min:lo}=stats[k],ob=D.objects.get(name)
 ob.data.materials.append(clay)
 if(stats.length===1)continue
 const j=selected[k],angle=params.angles?.[k]??[1.06,-.29,-.478,-.321,.26,.91,.731,.28,.52,.38,.78,.163][j],sc=cell*(params.scales?.[j]??params.sc??.643)/max(...size)
 ob.scale=[sc,sc,sc];ob.rotation_euler=[0,0,angle]
 const [x,y,z]=size.map((d,i)=>(.5*d+lo[i])*sc)
 ob.location=[(.5*(cols-1)-k%cols)*cell-x*cos(angle)+y*sin(angle),-x*sin(angle)-y*cos(angle),-z+(.5*(ceil(stats.length/cols)-1)-Math.floor(k/cols))*spacing]
}
studio(params.from??[0,23,8],params.to??[0,0,0],params.lens??50,params.ortho??(cell*cols))
D.objects.get('Fill').data.energy=1.73
D.objects.get('Fill').rotation_euler=[1.45,0,2.911]
if(params.library){
 C.scene.render.engine="BLENDER_EEVEE"
 C.scene.eevee.taa_render_samples=48
}
const f=await ba.render.frame({path:params.still})
return {stats,ms:f.render_ms}

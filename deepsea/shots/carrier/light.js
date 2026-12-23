// Run after metropolis.js. Keep the clay build isolated so shader edits are cheap.
import {Geo,TAU,V,toObject,material,dsl,rng,clamp,smooth,lerp} from './core.js';
import {setup,camera,light,water,snow,grade,shafts} from './sea.js';
import {stone,arcadeMat} from './ruins.js';
import {paint} from './texture.js';
import {link,gold,cold,warm,drift,pod,diver,keys,prop,aim} from './tide.js';
const {dir,root,id}=params;
if(params.reload)await ba.session.open({path:dir+'/boroughs.blend'});
const sc=C.scene,rig=D.objects.get('Cetus'),body=D.objects.get('leviathan'),cam=sc.camera;
for(const o of Array.from(D.objects))if(o.type==='LIGHT')D.objects.remove(o,{do_unlink:true});
setup({width:960,height:540,fps:24,samples:10,gi:false});
const sky=[.5,-.82,.52];
water({low:[.0004,.0015,.0022],low2:[.00092,.0046,.0064],mid:[.002,.018,.026],high:[.005,.036,.048],top:[.011,.05,.068],density:.0053,start:81,ambient:.36,murk:[.62,1.27],
glows:[{dir:sky,color:[.034,.129,.143],power:12},{dir:[.86,-.55,.28],color:[.006,.022,.023],power:18}]});
const fog=D.node_groups.get('DeepFog'),N=dsl(fog),out=Array.from(fog.nodes).find(n=>n.type==='GROUP_OUTPUT'),clear=out.inputs.get('Clear').links[0].from_socket,blend=Array.from(fog.nodes).find(n=>n.type==='MIX_SHADER');
const visible=N.times(clear,N.attr('resolve','VIEW_LAYER').fac);
for(const socket of [out.inputs.get('Clear'),blend.inputs[0]]){fog.links.remove(socket.links[0]);fog.links.new(visible,socket);}
prop('resolve',[[1,.14],[48,.27],[73,.52],[124,1],[193,1],[240,1]]);
const opt={scale:.61,spark:0,crustAmt:.22,pale:[.36,.41,.39],dark:[.041,.065,.078],siltAmt:.51};
const mats=paint(true),wall=arcadeMat('Salt stone',{...opt,lit:0}),carved=stone('Chalk warden',{...opt,scale:1.6,carved:true});
const kelp=material('Fucus',N=>N.out(N.fog(N.bsdf({'Base Color':N.mixc(N.dat().c,[.023,.039,.035],[.12,.105,.066]),Roughness:.61}))));
const ember=material('The three lights',N=>N.out(N.emit(N.mixc(N.facing(),[1,.81,.52],gold),23)));
for(const o of Array.from(D.objects)){
 if(o.type!=='MESH'||o===body||!o.data.materials.length)continue;
 const m=o.data.materials[0].name;
 if(m==='Wall')o.data.materials[0]=wall;
 if(m==='Carved')o.data.materials[0]=carved;
 if(m==='Pearl')o.data.materials[0]=ember;
 if(m==='Leaf')o.data.materials[0]=kelp;
 if(m==='Bronze')o.data.materials[0]=mats[4];
 if(o.name.startsWith('Ember')){
   const p=o.location.toArray(),glow=light('POINT','Votive',p,{energy:2370,color:gold,range:11,size:.89,shadow:false});glow.parent=rig;
   const halo=material('Orbs | suspended silt',N=>{
    const u=N.pow(N.minus(1,N.facing(.47)),7);
    N.out(N.adds(N.glass0(),N.emit(gold,N.times(.048,u))));
   },{blend:true});
   const g=new Geo();g.sphere(0,0,0,6.2,32,18);
   const bloom=await toObject(g,'Lamp halo',{mats:[halo]});bloom.location=p;bloom.parent=rig;bloom.visible_shadow=false;
 }
}
for(let i=0;i<6;i++)body.data.materials[i]=mats[i];
const rim=light('SUN','Window',[.48,-.92,.78],{to:[0,0,0],energy:4.65,color:cold,size:.1});
light('SUN','Bounce',[-.58,.96,.51],{to:[0,0,0],energy:.325,color:cold,size:.52,shadow:false});
const glimmer=light('AREA','Softbox | ocular reflection',[-57,83,21],{color:cold,to:[-29,46,1],energy:8350,size:16,shadow:false});glimmer.parent=rig;
const crest=light('SPOT','Blue shaft',[-19,37,151],{color:cold,to:[-18,28,0],energy:653000,angle:62,blend:.97,size:11});crest.parent=rig;
const sub=await diver(root);
sub.location=[-45,91,-9];sub.rotation_euler=aim([-45,91,-9],[-24,52,5],'Y');
const [left,right]=await pod();
left.location=[163,-30,65];left.rotation_euler=[.04,.11,.32];left.scale=[.69,.69,.69];
right.location=[-49,-263,92];right.rotation_euler=[-.04,-.17,-.26];right.scale=[.79,.79,.79];
const floc=await snow('Marine snow',{center:[-79,126,2],size:[76,61,58],count:1700,r:[.003,.018],color:cold,strength:.19,keepOut:[-97,155,-8],keep:6});
cam.data.dof.use_dof=true;cam.data.dof.focus_distance=138;cam.data.dof.aperture_fstop=.91;
grade({bloom:.38,bloomSize:.66,threshold:.67,vignette:.49,disperse:0,sat:1.03});
sc.frame_set(133);
await ba.session.save({path:dir+'/lit.blend'});
const f=await ba.render.frame({path:dir+'/look_'+id+'.png'});
return {ms:f.render_ms,luma:f.stats.mean_luma};

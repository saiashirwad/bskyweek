// Import the two parametric carvings. Always save the library before adding the clay studio.
import {material} from './core.js';
import {camera, light, setup} from './sea.js';
import {Vector} from 'mathutils';
const {root,still,view=0,save=false,halo=true,glow=0,reuse=false}=params;
const info=[];
if(!reuse){
  await ba.session.reset({width:1600,height:900,fps:30});
  for(const [file,name] of [['head','sleeper'],['lid','sleeper_lid'],['eye','sleeper_eye'],...(halo?[['halo','sleeper_halo']]:[])]){
    bpy.ops.wm.ply_import({filepath:'/tmp/astra_face_'+file+'.ply',forward_axis:'Y',up_axis:'Z',import_attributes:true});
    const o=C.view_layer.objects.active, m=o.data,n=m.vertices.length;
    if(file==='lid')o.location=[.301,.555,-.023];
    o.name=name;m.name=name;m.materials.clear();m.shade_smooth();
    const dat=new Float32Array(n*4),chan=new Float32Array(n);
    for(let i=0;i<4;i++){const a=m.attributes.get(['da','db','dc','dd'][i]);a.data.foreach_get('value',chan);for(let k=0;k<n;k++)dat[4*k+i]=chan[k];m.attributes.remove(a);}
    m.attributes.new({name:'dat',type:'FLOAT_COLOR',domain:'POINT'}).data.foreach_set('color',dat);
    m.update();info.push([name,n,m.polygons.length,m.edges.length]);
  }
  if(save){const s=await ba.session.save({path:root+'/assets/sleeper.blend'});info.push(s.problems);}
  setup({width:1600,height:900,gi:false,samples:32});
  const clay=material('Ivory',(N)=>{const d=N.dat();N.out(N.adds(N.bsdf({'Base Color':N.mixc(N.times(d.a,d.b),[.07,.065,.062],[.51,.473,.417]),Roughness:.66}),N.emit([1,.41,.098],N.times(d.d,glow))));});
  const iris=material('Polished obsidian',N=>{const d=N.dat();N.out(N.adds(N.bsdf({'Base Color':[.006,.012,.018],Metallic:.34,Roughness:.155}),N.emit([1,.62,.26],N.times(d.d,params.fire??4))));});
  for(const o of C.scene.objects)o.data.materials.append(o.name==='sleeper_eye'?iris:clay);
  const sun=(name,d,e,c,s)=>light('SUN',name,[0,0,0],{energy:e,color:c,size:s}).rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler();
  sun('Key',[-.87,-.67,-.76],4.8,[1,.953,.9],.185);sun('Fill',[.88,-.74,-.25],.83,[.53,.72,1],.63);sun('Sky',[.25,.65,-1],1.9,[.52,.73,1],.32);
  camera({from:[0,5,0],to:[0,0,0]});
}
const lid=D.objects.get('sleeper_lid');
lid.rotation_mode='AXIS_ANGLE';lid.rotation_axis_angle=[params.angle??0,...Vector([1,-.63,.21]).normalized().toArray()];
const cam=C.scene.camera,[f,t,l]=[
  [[0,5.6,-.1],[0,.5,-.088],51],[[2.82,4.41,-1.21],[0,.49,-.073],48],
  [[.997,2.13,-.35],[.281,.607,.005],72],[[0,8,-.32],[0,-.2,.55],36],
  [[3.95,2.32,-.31],[0,.25,-.098],47],[[1.63,3.31,-.718],[.1,.619,-.174],37],
  [[-2.45,4.58,-1.72],[0,.5,.205],51],[[0,6.65,-.14],[0,.5,-.04],52]
][view];
cam.location=f;cam.data.lens=l;cam.rotation_euler=Vector(t).sub(Vector(f)).to_track_quat('-Z','Y').to_euler();C.view_layer.update();
const r=await ba.render.frame({path:still});return {info,ms:r.render_ms,luma:r.stats.mean_luma};

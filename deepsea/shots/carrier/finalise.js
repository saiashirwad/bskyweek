import {V,dsl,material,lerp} from './core.js';
import {keys,prop,drift} from './tide.js';
const {root,dir,id}=params;
if(params.reload)await ba.session.open({path:dir+'/scene.blend'});
const sc=C.scene,rig=D.objects.get('Cetus'),sub=D.objects.get('vessel');
const headings=[];
let last;
for(let f=-3;f<=245;f+=4){
 sc.frame_set(f);
 const q=sub.rotation_euler.toArray();
 if(last!==undefined){
  while(q[2]-last>Math.PI)q[2]-=Math.PI*2;
  while(q[2]-last< -Math.PI)q[2]+=Math.PI*2;
 }
 last=q[2];headings.push([f,q]);
}
keys(sub,'rotation_euler',headings);
const world=sc.world.node_tree,N=dsl(world),glow=world.nodes.get('Vector Math.003'),exponent=world.nodes.get('Math.001');
prop('cold_break',[[1,.003],[47,.058],[80,.43],[115,1],[181,1],[209,0]]);
world.links.new(N.times(exponent.outputs[0],N.attr('cold_break','VIEW_LAYER').fac),glow.inputs.get('Scale'));
const plant=material('Trailing kelp',N=>{
 const d=N.dat(),c=N.mixc(N.plus(N.times(d.b,.7),N.times(d.c,.3)),[.018,.036,.035],[.127,.147,.083]);
 N.out(N.fog(N.bsdf({'Base Color':c,Roughness:.76})));
});
const templates=D.libraries.load(root+'/assets/kelp.blend',{objects:['kelp_00','weed_00']}).objects;
for(let i=0;i<2;i++){
 const ob=templates.find(o=>o.name.startsWith(i?'weed_':'kelp_'));
 C.scene.collection.objects.link(ob);ob.parent=rig;ob.data.materials.clear();ob.data.materials.append(plant);drift(ob,.47);
 const coords=i?[[-42,1,19],[24,30,24],[-16,31,31],[-23,28,25],[1,36,29],[-35,-6,24]]:[[-39,1,22],[-22,27,28],[-15,32,32],[-28,23,23],[-8,-19,64],[5,-15,59]];
 for(let j=0;j<coords.length;j++){
   const o=j?ob.copy():ob;
   if(j)C.scene.collection.objects.link(o);
   o.location=coords[j];o.rotation_euler=[(i?-.94:1.67)+.14*Math.sin(j*3),.11*Math.sin(j),.27*Math.cos(2*j)];
   const s=i?1.21:.63+.17*Math.sin(j*6.8);
   o.scale=[s,s,s];
 }
}
sc.frame_set(133);
sc.render.resolution_x=1280;sc.render.resolution_y=720;sc.eevee.taa_render_samples=18;
await ba.session.save({path:dir+'/scene.blend'});
return {validation:await ba.scene.validate({}),n:D.objects.length};

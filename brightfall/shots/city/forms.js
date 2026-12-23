import {dsl,material,library,scatter,toObject} from 'core.js';
import {layout,foil} from 'field.js';
const dir=params.root+'/shots/city/';
await ba.session.reset({width:480,height:270,fps:24});
const sc=C.scene; sc.render.engine='CYCLES';sc.cycles.device='GPU';sc.cycles.samples=5;sc.cycles.use_denoising=false;sc.cycles.max_bounces=1;
const cam=D.objects.new('Observer',D.cameras.new('24mm'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=24;cam.data.clip_end=5000;cam.rotation_euler=[Math.PI/2,0,0];
let w=sc.world=D.worlds.new('Silver');w.use_nodes=true;let W=dsl(w.node_tree),v=W.sep(W.coord('Generated'))[2];
W.put(w.node_tree.nodes.get('Background'),'Strength',W.map(v,-.4,.4,.07,.85));
const grey=material('Foil',N=>{
 let depth=N.add('ShaderNodeCameraData').outputs.get('View Distance');
 let haze=N.map(depth,285,710,0,.39);
 N.out(N.bsdf({'Base Color':[.08,.08,.08],'Metallic':.45,'Roughness':.38,'Emission Color':[1,1,1],'Emission Strength':haze}));
});
const col=library('Lenses');await toObject(foil(),'Section',{mats:[grey],coll:col});
let images=[],counts=[],stats=[];
for(let i=0;i<3;i++){
 const items=layout(i,{layers:8});counts.push(items.length);
 const ob=scatter('field '+i,items,col),path=dir+'model_'+i+'.png';images.push(path);
 const frame=await ba.render.frame({path});stats.push(frame.render_ms);ob.hide_render=true;
}
await ba.render.contact_sheet({path:dir+'forms_01.png',images,tile_width:480,cols:3,gutter:4,label_position:'none'});
return {counts,stats};

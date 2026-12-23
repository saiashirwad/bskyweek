// Save a self-contained scene matching the queue. Check the saved copy
// with no dependency on the order in which a renderer requests frames.
import {proof} from 'proof.js';
const {dir,root,id}=params;
const path=root+'/third/final/5.blend';
await ba.session.open({path:dir+'/'+params.open+'.blend'});
const sc=C.scene;sc.render.resolution_x=1920;sc.render.resolution_y=804;sc.render.resolution_percentage=100;
sc.render.image_settings.file_format='PNG';sc.eevee.taa_render_samples=16;
sc.eevee.use_overscan=true;sc.eevee.overscan_size=4;
const old=D.node_groups.get('Lens');
if(old&&sc.compositing_node_group.name!==old.name)D.node_groups.remove(old,{do_unlink:true});
if(!params.keepLeft){
 // The opposite side of the avenue projects beyond the left limit.
 for(let i=2;i<=16;i+=2){
  const suffix=' '+String(i).padStart(3,'0');
  for(const label of ['Warden','Pearl','Penumbra','Through the hands','Face']){
   const item=D.objects.get(label+suffix);if(item)D.objects.remove(item,{do_unlink:true});
  }
 }
}
sc.frame_set(265);C.view_layer.update();
const report=await ba.scene.validate({});
if(!report.ok)throw Error(JSON.stringify(report));
if(sc.frame_start!==1||sc.frame_end!==312||sc.render.fps!==24)throw Error('Frame range');
await ba.session.save({path});
await ba.session.open({path});
const full=await proof({...params,width:1920,height:804,samples:16,frame:265},265);
const cues=[];
for(const f of [312,1,174,198,222,265]){
 C.scene.frame_set(f);C.view_layer.update();
 cues.push([f,...[1,3,5,7,9,11].map(i=>D.objects.get('Pearl '+String(i).padStart(3,'0'))['glow'])]);
}
if(cues[1].slice(1).some(Boolean)||cues[2].slice(1).some(Boolean)||!cues[3][1]||!cues[4][2])throw Error('Invalid light cues');
return {path,report,full,cues};

// Check the same transition frames either side of the revision in one render session.
const {dir}=params,check=[325,469,769,788,793,817],records=[];
let id=161;
for(const name of ['final_v1','final']){
 await ba.session.open({path:dir+'/animal_'+name+'.blend'});
 const sc=C.scene,cam=sc.camera,paths=[];
 for(const [o,path,count] of [[cam,'location',3],[cam,'rotation_euler',3],[cam.data,'lens',1]]){
  for(let index=0;index<count;index++){
   const fc=o.animation_data.action.fcurve_ensure_for_datablock(o,path,count===1?{}:{index});
   paths.push(Array.from({length:517},(_,i)=>fc.evaluate(i+301)));
  }
 }
 const angles=[];
 for(const f of check){
  sc.frame_set(f);C.view_layer.update();
  const r=await ba.render.frame({path:dir+'/animal_'+id+'.png',width:960,height:540,samples:6});
  angles.push([f,id++,r.render_ms]);
 }
 records.push({name,paths,angles});
}
return {equalCamera:JSON.stringify(records[0].paths)===JSON.stringify(records[1].paths),tests:records.map(r=>[r.name,r.angles])};

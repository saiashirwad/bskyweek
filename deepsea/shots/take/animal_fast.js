import {bore} from "./animal_aperture.js";
// Use the approved scene as an immutable source. The two hand-offs retain exact camera, lighting and time keys.
import {channel} from './rig.js';
const {dir}=params;
await ba.session.open({path:dir+'/animal.blend'});
const sc=C.scene,obj=n=>D.objects.get(n),all=Array.from(sc.objects);
sc.frame_set(325);C.view_layer.update();bore();
const uses={},pool=new Map();
function reduce(me,r){
 const tag=me.name+' @'+r;
 if(pool.has(tag))return pool.get(tag);
 const temp=D.objects.new('Temporary reduction',me);sc.collection.objects.link(temp);
 const mod=temp.modifiers.new('Preserve silhouette','DECIMATE');mod.ratio=r;
 C.view_layer.update();
 const out=D.meshes.new_from_object(temp.evaluated_get(C.evaluated_depsgraph_get()));
 out.name=tag;
 D.objects.remove(temp,{do_unlink:true});
 uses[tag]=[me.vertices.length,out.vertices.length];
 pool.set(tag,out);return out;
}
function span(o,a,b){
 const rows=[];
 if(a>301)rows.push([301,1],[a-1,1]);
 rows.push([a,0],[b,0]);if(b<823)rows.push([b+1,1]);
 const k=channel(o,'hide_render',rows);
 for(const pt of Array.from(k.keyframe_points))pt.interpolation='CONSTANT';
 o.hide_viewport=false;
}
function twin(o,mesh,label,from,to){
 const q=D.objects.new(o.name+' | '+label,mesh);
 sc.collection.objects.link(q);q.parent=o.parent;
 q.location=o.location;q.rotation_mode=o.rotation_mode;q.rotation_euler=o.rotation_euler;q.scale=o.scale;
 span(q,from,to);return q;
}
for(const o of all){
 const n=o.name;
 if(/^Warden \d\d\d$/.test(n)){
  const id=Number(n.slice(-3)),source=o.data;
  // Nearby Wardens retain the moulded hands and facial relief. A second silhouette is used only below 60 pixels.
  o.data=reduce(source,id<6?.36:id<12?.18:.117);span(o,301,382);
  twin(o,reduce(source,.035),'distant',383,739);
 }else if(n==='head'){
  o.data=reduce(o.data,.11);span(o,301,723);
 }else if(n==='Well | Warden 019'){
  const lod=obj('Well | Warden 015').data.copy();lod.materials.clear();lod.materials.append(o.data.materials[0]);
  twin(o,lod,'seen from above',606,763);
  span(o,764,823);
 }else if(/^Well \| Warden/.test(n)){
  const me=o.data;
  twin(o,reduce(me,.106),'seen from above',615,754);span(o,755,823);
 }else if(n==='Well | Paving'||n==='Well | Pier tops'||n==='Well | Hero galleries'||n==='Well | Worn flags'||n==='Well | Deposits between the flags'){
  span(o,682,823);
 }else if(n==='Well | Street'||n==='Well | Piers'||n==='Well | Street bed'||n==='Well | Bridges'||n==='Well | Bridge decks'){
  span(o,565,823);
 }else if(n==='Well | Seal'||n==='Well | Seal bezel'){
  span(o,652,823);
 }else if(n==='Pectoral'||n==='Acorn colonies | fin'){
  span(o,421,695);
 }else if(n==='Fouling'||n==='Alluvium'||n==='Cloudlets'){
  span(o,360,693);
 }else if(n==='Ridge'){
  span(o,326,774);
 }else if(n==='Shell Gate'||n==='Gate script'||n==='Beyond'||n==='Shell | recessed archivolt'){
  span(o,301,784);
 }else if(n==='Rubble'||n==='Road | drowned landing'){
  span(o,301,739);
 }else if(n==='City'||n==='Colonnade'||n==='Road'||n==='Seabed'||n==='Road | lee bank'||n==='Gate stair'){
  span(o,301,739);
 }else if(n==='Drowned arcade'||n==='Rooms without roofs'||n==='Broken towers'||n==='Rubble in the lanes'||n==='Windrows of silt'||n.startsWith('Outer wards')){
  span(o,301,774);
 }else if(/^Lamp \d/.test(n)||/^Beacon haze/.test(n)){
  span(o,301,739);
 }
}
for(const o of Array.from(D.objects)){
 if(/^Rock \d{3}$/.test(o.name))o.data=reduce(o.data,.043);
 else if(/^Tower \d{3}$/.test(o.name))o.data=reduce(o.data,.27);
 else if(/^Column \d{3}$/.test(o.name)&&o.data.vertices.length>1000)o.data=reduce(o.data,.43);
}
// Sediment opacity is driven by burial, which is identically zero outside this interval.
for(const n of ['Alluvium','Cloudlets'])span(obj(n),452,638);
const lights=all.filter(o=>o.type==='LIGHT'&&o.data.use_shadow&&!o.hide_render);
for(const o of lights){
 if(o.name==='Gate key')channel(o.data,'use_shadow',[[301,1],[368,1],[369,0]]);
 if(o.name==='Well | Lamp 019')channel(o.data,'use_shadow',[[301,0],[691,0],[692,1]]);
}
sc.frame_set(541);C.view_layer.update();
const validation=await ba.scene.validate({});
sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_fast.blend'});
return {validation,uses,shadows:lights.map(o=>o.name)};

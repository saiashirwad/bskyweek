// Animated visibility on the resident objects supersedes hide_render on a frame change.
// Temporarily detach those actions for this diagnostic. Never save these switches.
const {dir,id,width=1280,samples=16}=params;
const sc=C.scene,all=Array.from(sc.objects),o=n=>D.objects.get(n);
sc.frame_set(325);
const results=[];
const test=async(name,items=[])=>{
 const restore=items.map(o=>[o,o.animation_data?.action]);
 for(const [o,a] of restore){
  if(a)o.animation_data.action=null;
  o.hide_render=true;
 }
 sc.frame_set(325);C.view_layer.update();
 const n=Number(id)+results.length;
 const r=await ba.render.frame({path:dir+'/animal_'+n+'.png',width,height:width*9/16,samples});
 results.push({n,name,ms:r.render_ms,lum:r.stats.mean_luma,switched:items.filter(o=>o.hide_render).length});
 for(const [o,a] of restore){
  o.hide_render=false;
  if(a)o.animation_data.action=a;
 }
 fs.write('animal_confirmation.json',JSON.stringify(results,null,1));
};
const wards=all.filter(o=>/^Warden \d/.test(o.name));
const ruins=all.filter(o=>/^(Broken towers|Drowned arcade|Rooms without roofs|Rubble in the lanes|Outer wards|City$|Rubble$|Colonnade$)/.test(o.name)&&!o.hide_render);
await test('control');
for(const n of ['Ridge','Cloudlets','Alluvium','Seston','Pectoral'])await test(n,[o(n)]);
await test('statues',wards);
await test('ruins',ruins);
await test('city only',[o('City')]);
await test('ground',[o('Seabed'),o('Road | lee bank'),o('Road | drowned landing')]);
return results;

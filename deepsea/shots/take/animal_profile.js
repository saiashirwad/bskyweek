// Only the duplicate is used for destructive profiling. A dry scene snapshot is restored before optimizing.
const {dir,id,width=1280,samples=16}=params;
const sc=C.scene,all=Array.from(sc.objects),obj=n=>D.objects.get(n);
sc.frame_set(469);
await ba.session.save({path:dir+'/animal_fast.blend'});
const results=[];
const frame=async(label,f=325)=>{
 const n=Number(id)+results.length;
 const r=await ba.render.frame({path:dir+'/animal_'+n+'.png',width,height:width*9/16,samples});
 results.push({n,label,f,ms:r.render_ms,lum:r.stats.mean_luma});
 fs.write('animal_times.json',JSON.stringify(results,null,1));
};
for(const f of [469,745,325]){
 sc.frame_set(f);C.view_layer.update();await frame('reference',f);
}
const lights=all.filter(o=>o.type==='LIGHT'&&o.data.use_shadow&&!o.hide_render);
const lamps=lights.filter(o=>/lamp|gate|votive|cabin/i.test(o.name));
const mute=async(label,items)=>{
 for(const o of items)o.hide_render=true;
 C.view_layer.update();await frame(label);
 for(const o of items)o.hide_render=false;
};
const shadow=async(label,items)=>{
 for(const o of items)o.data.use_shadow=false;
 C.view_layer.update();await frame(label);
 for(const o of items)o.data.use_shadow=true;
};
const markers=all.filter(o=>/^Warden [0-9]/.test(o.name));
const rooms=all.filter(o=>/^(Broken towers|Drowned arcade|Rooms without roofs|Rubble in the lanes|Outer wards|City$|Rubble$|Colonnade$)/.test(o.name)&&!o.hide_render);
await shadow('lamp shadows',lamps);
await mute('statues',markers);
await mute('ruins',rooms);
const trace=sc.eevee.use_raytracing;sc.eevee.use_raytracing=false;
await frame('ray tracing (already off if false)');sc.eevee.use_raytracing=trace;
await mute('instanced city only',[obj('City')]);
await mute('scallop only',[obj('Shell Gate')]);
await mute('hide, fin, suspended sediment',all.filter(o=>/^(Ridge$|Pectoral$|Fouling$|Alluvium$|Cloudlets$|Acorn colonies|Seston$)/.test(o.name)));
await shadow('every shadow',lights);
await frame('control');
const gas=all.filter(o=>/^Haze \||^Beacon haze/.test(o.name));
const fog=D.node_groups.get('DeepFog');
const inlet=Array.from(fog.nodes).find(o=>o.type==='GROUP_INPUT'),outlet=Array.from(fog.nodes).find(o=>o.type==='GROUP_OUTPUT');
fog.links.new(inlet.outputs[0],outlet.inputs[0]);
for(const o of gas)o.hide_render=true;
C.view_layer.update();await frame('fog bypass compile');await frame('fog and haze');
const lightNames=lamps.map(o=>o.name),shadowNames=lights.map(o=>o.name);
await ba.session.open({path:dir+'/animal_fast.blend'});
return {results,lamps:lightNames,trace,shadows:shadowNames};

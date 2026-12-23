C.scene.render.use_persistent_data=false;
const sc=C.scene,all=Array.from(sc.objects),{id,dir}=params;
const results=[];
for(const [j,[name,pattern]] of [
 ['control',/^NOTHING/],['organisms',/^(Drift |Tide |Carrier \| lateral|Tidal quarter)/],
 ['architecture',/^(City|Tower |Drowned arcade|Outer wards|Broken towers|Rubble|Rooms without roofs|Wards |Basilica |Burial |Colonnade)/],
 ['life only',/^(Drift |Tide )/],['body',/^(Ridge|Alluvium|Cloudlets|Acorn |Fouling|Seston)/],
 ['wards alone',/^(Wards |Basilica |Burial |Outer wards|Broken towers|Drowned arcade)/],
 ['gate',/^(Shell Gate|Gate |Warden |Colonnade)/],['City scatter',/^City$/],
 ['no shadows',/^NOTHING/],['control',/^NOTHING/]
].entries()){
 sc.frame_set(552+j);C.view_layer.update();
 const list=all.filter(o=>!o.hide_render&&pattern.test(o.name)),shadows=all.filter(o=>name==='no shadows'&&o.type==='LIGHT'&&o.data.use_shadow);
 const actions=list.map(o=>o.animation_data?.action);
 for(const o of list){if(o.animation_data?.action)o.animation_data.action=null;o.hide_render=true}
 for(const o of shadows)o.data.use_shadow=false;
 const r=await ba.render.frame({path:dir+'/animal_'+(+id+j)+'.png',width:1920,height:1080,samples:16});
 results.push([name,Math.round(r.render_ms),list.length]);
 for(const [i,o] of list.entries()){o.hide_render=false;if(actions[i])o.animation_data.action=actions[i]}
 for(const o of shadows)o.data.use_shadow=true;
}
return results;

const {dir,shot,frame:f,mode}=params,s=C.scene;
const list=Array.from(s.objects);
if(mode==='noShadows')for(const o of list){if(o.type==='LIGHT')o.data.use_shadow=false;}
if(mode==='noMods')for(const o of list){for(const m of Array.from(o.modifiers))m.show_render=false;}
if(mode==='noTown')for(const o of list){if(o.type==='MESH'&&o.parent?.name==='Kingdom')o.hide_render=true;}
if(mode==='noLights')for(const o of list){if(o.name.startsWith('Constellations'))o.hide_render=true;}
if(mode==='noSkin')D.objects.get('Ridge').hide_render=true;
if(mode==='simple'){
 const m=D.materials.new('Matte');m.use_nodes=true;D.objects.get('Ridge').data.materials[0]=m;
}
const start=Date.now();
s.frame_set(f);
const t=Date.now(),r=await ba.render.frame({path:dir+'/bench/'+shot+'_'+mode+'_'+f+'.png',width:1920,height:804,percentage:100,samples:16,file_format:'PNG'});
return {shot,mode,f,set:t-start,render:r.render_ms,clock:Date.now()-t,luma:r.stats.mean_luma};

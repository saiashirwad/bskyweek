// Diagnostic in memory only. No saving.
import {material} from 'core.js';
const key=[
 ['Broken towers',[1,.002,0]],['Rooms without roofs',[0,1,.005]],['Rubble in the lanes',[0,.003,1]],
 ['Outer wards | exposed rooms',[.9,0,.86]],['Outer wards | fallen stone',[1,1,.003]],['Outer wards | broken keeps',[0,.88,1]],
 ['Drowned arcade',[.77,.2,0]],['Tidal quarter | arches',[.3,.033,.9]],['Tidal quarter | outer cloisters',[.3,1,.22]],
 ['Wards | tenements',[.4,.13,.075]],['City',[.86,.93,.97]],['Rubble',[.2,.21,.19]]
];
const saved=[];
try{
 for(const [label,color] of key){
  const m=material('Pass '+label,N=>N.out(N.emit(color,.8)));
  for(const name of [label,label+' | clear']){
   const o=D.objects.get(name);
   if(!o)continue;
   for(const slot of Array.from(o.material_slots)){
    saved.push([slot,slot.material]);slot.material=m;
   }
  }
 }
 for(const f of [441,457,479,499]){
  C.scene.frame_set(f);C.view_layer.update();
  await ba.render.frame({path:params.dir+'/animal_foreground_'+f+'.png',width:640,height:360,samples:2});
 }
}finally{
 for(const [slot,m] of saved.reverse())slot.material=m;
}
return key;

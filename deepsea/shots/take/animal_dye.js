import {material} from 'core.js';
const labels=['Well | Cliff','Well | Pier tops','Well | Piers','Saddle | mantle','Well | lip','Well | Street bed','Well | Worn flags','Well | Hero galleries','Ridge'];
const colors=[[.8,0,0],[0,.8,0],[0,0,.8],[.8,.8,0],[.8,0,.8],[0,.8,.8],[.3,.3,.3],[.8,.36,0],[.4,.8,.6]];
const a=[];
try{
 for(const [i,label] of labels.entries()){
  const o=D.objects.get(label);if(!o||!o.material_slots.length)continue;
  const q=o.material_slots[0];
  a.push([q,q.material]);q.material=material('Diagnostic '+i,N=>N.out(N.emit(colors[i],1)));
 }
 for(const f of [1120,1213,1033]){
  C.scene.frame_set(f);await ba.render.frame({path:params.dir+'/animal_dye_'+f+'.png',width:640,height:360,samples:2});
 }
}finally{
 for(const [q,m] of a)q.material=m;
}
return a.map(([q,m])=>m.name);

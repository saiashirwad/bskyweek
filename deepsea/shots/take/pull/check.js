import {wide} from './rig.js';
await ba.session.open({path:params.dir+'/pull/animal_'+(params.original?'before':'candidate')+'.blend'});
wide();
const sc=C.scene,report=[];
for(const f of [391,415,451,467,483,505,510,530,657,816]){
 sc.frame_set(f);C.view_layer.update();
 const objs=Array.from(sc.objects).filter(o=>!o.hide_render),near=objs.filter(o=>/^Warden \d{3}/.test(o.name));
 const lights=objs.filter(o=>o.type==='LIGHT').sort((a,b)=>a.name.localeCompare(b.name)).map(o=>[o.name,o.data.energy,o.location.toArray(),o.data.use_shadow]);
 report.push([f,sc.camera.matrix_world.toArray(),sc.camera.data.lens,lights,near.sort((a,b)=>a.name.localeCompare(b.name)).map(o=>[o.name,o.data.vertices.length]),objs.map(o=>o.name).sort(),params.original?null:sc['avenue_water']]);
}
return report;

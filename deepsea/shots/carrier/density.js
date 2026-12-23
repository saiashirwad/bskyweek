import {dsl} from './core.js';
const {dir}=params;
for(const [key,v] of [['Sediment | veil',.75],['Suspended mud',.64]]){
 const nt=D.materials.get(key).node_tree,N=dsl(nt),em=nt.nodes.get('Emission');
 const x=N.sep(N.coord())[0],bias=N.map(x,14,24,1,.25,'SMOOTHSTEP');
 const sh=em.inputs[1].links[0].from_socket;
 const g=N.noise(N.coord(),1.14,3,.53,.47).fac;
 N.put(em,1,N.times(N.times(v,bias),N.times(sh,N.map(g,.26,.71,.31,1.64))));
}
const light=D.objects.get('Sounding light').data,fc=light.animation_data.action.fcurve_ensure_for_datablock(light,'energy');
for(const p of Array.from(fc.keyframe_points))p.co[1]*=1.37;fc.update();
light.spot_size=.221;
C.scene.frame_set(187);
await ba.session.save({path:dir+'/dense.blend'});
return {ok:true};

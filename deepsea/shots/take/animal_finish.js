// Color continuity with the avenue. Do not bake this into the rough version, whose edit already contains a tint.
import {dsl} from './core.js';
import {sceneKey} from './rig.js';
const {dir}=params,sc=C.scene,obj=n=>D.objects.get(n);
if(params.reload)await ba.session.open({path:dir+'/animal_fast.blend'});
sceneKey('portal_tint',[[301,.9999],[348,.9999],[370,.82],[400,.19],[421,0]]);
const mat=obj('Beyond').data.materials[0],nt=mat.node_tree,N=dsl(nt);
const em=Array.from(nt.nodes).find(n=>n.bl_idname==='ShaderNodeEmission'),color=em.inputs[0].links[0].from_socket;
const reach=N.map(N.dat().b,.046,.705,.04,1,'SMOOTHSTEP');
const strength=N.times(N.attr('portal_tint','VIEW_LAYER').fac,reach);
const tint=N.mixc(strength,[1,1,1],[.57,.326,.138]);
N.put(em,'Color',N.vmath('MULTIPLY',color,tint));
// Use the exact window ID and random selection from arcadeMat in the source avenue.
sceneKey('high_windows',[[301,2.97],[325,3],[354,2.42],[387,.9],[423,.09],[469,.014],[589,.01],[670,0]]);
const arc=D.materials.get('Marl').copy();arc.name='Avenue | amber in the arcades';
const tree=arc.node_tree,F=dsl(tree),data=F.dat();
const out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
const lit=F.lt(F.white(F.comb(data.c,3.1,7.7)).val,.03);
const base=F.pow(F.map(data.b,0,1,1,.05),1.6);
const watt=F.times(F.times(F.gt(data.d,.75),lit),F.times(F.times(base,F.clear()),F.attr('high_windows','VIEW_LAYER').fac));
const original=out.inputs[0].links[0].from_socket;
F.put(out,0,F.adds(original,F.emit([1,.55,.2],watt)));
const assigned=[];
for(const o of Array.from(D.objects))if(/^Tower \d{3}$/.test(o.name)){
 if(!o.data.attributes.get('dat'))throw Error('Missing arcade identifiers');
 o.data.materials[0]=arc;assigned.push(o.name);
}
sc.frame_set(541);C.view_layer.update();const validation=await ba.scene.validate({});
sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_final.blend'});
return {validation,assigned,frame:sc.frame_current};

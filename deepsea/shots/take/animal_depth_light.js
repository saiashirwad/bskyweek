import {dsl} from 'core.js';
import {channel,sceneKey} from './rig.js';
const {sky=.4,gold=.25}=params;
const s=C.scene;
const smooth=t=>(t=Math.max(0,Math.min(t,1)),t*t*(3-2*t));
const pulse=(f,a,b,c,d)=>smooth((f-a)/(b-a))*smooth((d-f)/(d-c));
const rows=fn=>Array.from({length:181},(_,i)=>[i+1021,fn(i+1021)]);
// Begin the return to the blue of the shaft before the rim goes past.
// An eased, nearly linear rise avoids a sudden push halfway down.
function transition(f){
 const x=(f-1121)/80;
 if(x<=0)return 0;
 if(x>=1)return 1;
 const r=.16;
 return (x<r?x*x/(2*r):x>1-r?1-r-(1-x)*(1-x)/(2*r):x-r/2)/(1-r);
}
sceneKey('well_exterior',rows(f=>1-transition(f)));
// Only the city lights are touched. Sample the existing folds in the
// original energy curves first, preserving the pullback and the join.
for(const name of ['Under ice','Refraction','Pale shaft','Shoulder','Shallow water']){
 const l=D.objects.get(name).data,fc=l.animation_data.action.fcurve_ensure_for_datablock(l,'energy');
 const old=Array.from(fc.keyframe_points).map(pt=>pt.co.toArray());
 const rise=rows(f=>fc.evaluate(f)*(1+sky*pulse(f,1021,1086,1141,1188)));
 channel(l,'energy',[...old.filter(([f])=>f<1021),...rise,...old.filter(([f])=>f>1201)]);
}
sceneKey('well_amber',rows(f=>gold*pulse(f,1021,1090,1093,1158)));
const veil=D.objects.get('Abyss | veil').material_slots[0].material.node_tree;
const fog=D.node_groups.get('DeepFog.001');
for(const nt of [veil,fog]){
 const N=dsl(nt),em=nt.nodes.get('Emission');
 const a=N.attr('well_amber','VIEW_LAYER').fac;
 let q=a;
 if(nt===fog){
  const p=N.add('ShaderNodeTexCoord',{object:D.objects.get('Well | common axis')}).outputs.get('Object');
  q=N.times(q,N.map(N.sep(p)[2],-208,-385,0,1,'SMOOTHSTEP'));
 }
 const i=em.inputs[1];
 N.put(em,1,N.times(N.plus(1,q),i.is_linked?i.links[0].from_socket:i.default_value));
}
s.frame_set(1090);C.view_layer.update();
return [s['well_exterior'],s['well_amber']];

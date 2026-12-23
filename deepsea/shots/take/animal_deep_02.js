import {dsl} from 'core.js';
import {channel,sceneKey,wide} from './rig.js';
const {dir,cleft=.31,zenith=.27,side=.27,glow=.05,stone=.53,muted=1,warm=1}=params;
await ba.session.open({path:dir+'/animal_turquoise.blend'});
wide();
const s=C.scene;
const axis=D.objects.get('Well | common axis');
const fog=D.node_groups.get('DeepFog.001');
if(!axis||!fog)throw Error('Expected shaft in part B');
const N=dsl(fog),nodes=Array.from(fog.nodes);
const e=nodes.filter(n=>n.type==='EMISSION'&&n.inputs[0].is_linked);
const mix=nodes.find(n=>n.type==='MIX_SHADER'&&n.inputs[1].links[0]?.from_node.type==='EMISSION');
if(!mix||e.length!==2)throw Error(JSON.stringify(nodes.filter(n=>['MIX_SHADER','EMISSION','ADD_SHADER'].includes(n.type)).map(n=>[n.name,n.type,Array.from(n.inputs).map(i=>i.links[0]?.from_node.name)])));
const scatter=mix.inputs[1].links[0].from_node,lamps=e.find(n=>n.name!==scatter.name);
const smooth=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
function ramp(first,last,k){
 const a=[[391,k],[first,k]];
 for(let i=first+1;i<=last;i++)a.push([i,k+(1-k)*smooth((i-first)/(last-first))]);
 a.push([1225,1]);return a;
}
sceneKey('well_exterior',ramp(1117,1201,0).map(([f,x])=>[f,1-x*x]));
sceneKey('well_grazing',ramp(898,1068,0).map(([f,x])=>[f,1-x]));
const grazing=N.attr('well_grazing','VIEW_LAYER').fac;
const ext=N.attr('well_exterior','VIEW_LAYER').fac;
const p=N.add('ShaderNodeTexCoord',{object:axis}).outputs.get('Object');
const [x,y,z]=N.sep(p);
const depth=N.map(z,1,-408);
const add=(a,b)=>N.vmath('ADD',a,b),scale=(a,k)=>N.vmath('SCALE',a,undefined,k);
const gain=(k)=>N.minus(1,N.times(ext,1-k));
// At street level keep the same cold, nearly black water as over the basalt.
// The walls direct the membrane's light upwards. Upward faces break the glow.
const texture=N.map(N.noise(p,.019,3,.55).fac,.27,.71,.68,1.19);
const up=N.sep(N.geom('Normal'))[2];
const tilt=N.map(up,-.88,.82,1.45,.43);
const sky=N.ramp(depth,[[0,[.0023,.0081,.011]],[.35,[.0025,.0102,.0143]],[.87,[.0008,.002,.003]]],'EASE');
const warmFall=N.ramp(depth,[[0,[0,0,0]],[.09,[.00029,.00011,.00003]],[.23,[.003,.00112,.00021]],[.49,[.0068,.00286,.00071]],[.74,[.029,.0123,.0025]],[.92,[.112,.046,.011]],[1,[.28,.144,.043]]]);
// At oblique angles the light below grazes the undersides of the cornices.
const bounce=N.times(grazing,N.times(N.map(depth,.008,.17,0,1,'SMOOTHSTEP'),N.map(depth,.53,.89,1,0,'SMOOTHSTEP')));
const reflected=add(warmFall,scale([.032,.0141,.003],bounce));
const color=scale(add(scale(sky,N.plus(muted,N.times(1.24,grazing))),scale(reflected,N.times(warm,tilt))),texture);
N.put(scatter,0,N.mixc(ext,scatter.inputs[0].links[0].from_socket,color));
// Reduce the integrated lamp bloom from above, retaining the original
// direct lights and the membrane's own vein and reflection shaders.
N.put(lamps,1,gain(.18));
const old=mix.inputs[0].links[0].from_socket;
N.put(mix,0,N.times(old,N.minus(1,N.times(ext,N.map(depth,.34,.95,1-stone,.08,'SMOOTHSTEP')))));
for(const [name,power] of [['Cleft',cleft],['Well | zenith',zenith],['Well | side light',side]]){
 const l=D.objects.get(name).data,old=l.energy;
 if(l.animation_data?.action)throw Error('Unexpected light keys '+name);
 channel(l,'energy',ramp(1155,1201,power).map(([f,q])=>[f,old*q]));
}
const fc=s.animation_data.action.fcurve_ensure_for_datablock(s,'["throat"]');
const rows=Array.from(fc.keyframe_points).map(pt=>[pt.co[0],pt.co[1]*glow]);
channel(s,'["throat"]',rows);
s.eevee.use_overscan=true;s.eevee.overscan_size=4;
s.frame_set(973);C.view_layer.update();
return {scatter:scatter.name,lamps:lamps.name,exterior:s['well_exterior'],throat:s['throat'],keys:rows.length};

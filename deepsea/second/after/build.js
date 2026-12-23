import {base} from './lithic.js';
import {ages,distantGate} from './ages.js';
import {camera,frontPair,eye,lamp,project} from 'camera.js';
import {strand} from './silt.js';
import {wake,returning} from './light.js';
import {Geo,material,dsl,smooth,rng,TAU,toObject} from 'core.js';
import {light,grade,snow} from 'sea.js';
import {driftSnow} from 'motion.js';
const {root,dir}=params;
await ba.session.open({path:root+'/concepts/avenue_video.blend'});
const s=C.scene,get=n=>D.objects.get(n);
s.animation_data_clear();s.frame_set(1);
const cam=camera(408);
const old=Array.from({length:18},(_,i)=>{
 const o=get('Warden '+String(i).padStart(3,'0'));return [o.location.toArray(),o.scale[0]];
});
const pair=frontPair(false);
for(const k of ['sweep','portal','lamp0','lamp1','lamp2','lamp3'])s[k]=0;
s['depth']=.28;eye.forEach((v,i)=>s['eye_'+'xyz'[i]]=v);
s.view_settings.exposure=-.16;s.eevee.use_raytracing=false;s.eevee.use_fast_gi=false;
s.render.engine='BLENDER_EEVEE';s.eevee.taa_render_samples=16;s.render.image_settings.file_format='PNG';
s.eevee.use_overscan=false;
const hid=[];
for(const o of Array.from(s.objects)){
 const n=o.name;
 if(o.type==='LIGHT'||/^(Leviathan|Fish |Drifters|Snow$|Haze$|Beyond|Gate script|Beam |Jellies|Rain|Dust |Shaft sky)/.test(n)){
  o.hide_render=true;hid.push(n);
 }
 if(n.startsWith('Orb ')){
  o.animation_data_clear();o['glow']=0;
  if(n==='Orb 001')o.hide_render=true;
 }
}
// Remove the old window flames but retain the full patina, crust and lettering.
for(const m of Array.from(D.materials)){
 if(!m.node_tree||!/Arcade stone|Gate stone|Warden stone|Head stone|Road stone|Seabed|Growth|Kelp/.test(m.name))continue;
 for(const n of Array.from(m.node_tree.nodes)){
  if(n.type!=='EMISSION')continue;
  const strength=n.inputs.get('Strength');
  for(const l of Array.from(strength.links))m.node_tree.links.remove(l);
  strength.default_value=0;
 }
}
// Keep the standing statues at one scale. Move the scatter points with
// each host, so its plants stay rooted in its shoulders and hem.
const scale=pair[0].scale;
for(let i=2;i<18;i++){
 const id=String(i).padStart(3,'0'),w=get('Warden '+id),orb=get('Orb '+id);
 w.scale=[scale,scale,scale];w.location[2]=pair[0].warden.location[2];
 if(orb){orb.scale=[scale,scale,scale];orb.location=orb.location.toArray().map((p,k)=>w.location[k]+(p-old[i][0][k])*scale/old[i][1]);}
}
for(const name of ['Reef growth','Kelp growth']){
 const o=get(name);if(!o)continue;
 const m=o.data,p=new Float32Array(3*m.vertices.length),sz=new Float32Array(p.length);
 m.vertices.foreach_get('co',p);m.attributes.get('scl').data.foreach_get('vector',sz);
 for(let j=0;j<p.length;j+=3){
  const i=2*Math.round((p[j+1]+2)/45)+(p[j]>0?1:0);
  if(!old[i]||Math.hypot(p[j]-old[i][0][0],p[j+1]-old[i][0][1])>18||p[j+2]<2.3)continue;
  const w=get('Warden '+String(i).padStart(3,'0')),k=scale/old[i][1];
  for(let n=0;n<3;n++){
   p[j+n]=w.location[n]+k*(p[j+n]-old[i][0][n]);
   sz[j+n]*=k;
  }
 }
 m.vertices.foreach_set('co',p);m.attributes.get('scl').data.foreach_set('vector',sz);m.update();
}
const head=get('head');
head.location=[10.55,-49.2,1.31];head.rotation_mode='YXZ';head.rotation_euler=[.2,-1.2,2.64];head.scale=[2.93,2.93,2.93];
// The only sky seen here is beyond the ruined roof. Deepen attenuation
// along the avenue and replace the old diagonal's gold haze with daylight.
const fog=D.node_groups.get('DeepFog'),F=dsl(fog);
F.put(fog.nodes.get('Math.002'),1,-.0087);
const sea=D.node_groups.get('DeepColor'),N=dsl(sea),go=Array.from(sea.nodes).find(n=>n.type==='GROUP_OUTPUT');
const sky=go.inputs[0].links[0].from_socket;
const ray=Array.from(sea.nodes).find(n=>n.type==='GROUP_INPUT').outputs[0];
const sun=N.pow(N.max(0,N.vmath('DOT_PRODUCT',N.vmath('NORMALIZE',ray),[.089,.91,.405])),15);
N.put(go,0,N.vmath('ADD',sky,N.vmath('SCALE',[.014,.049,.060],undefined,sun)));
const cold=[.38,.64,.82];
light('SUN','The breaking sea',[0,0,10],{to:[-.38,-.32,9],color:cold,energy:.46,size:.21});
light('AREA','High water',[4,23,74],{to:[0,-4,6],color:[.37,.82,.92],energy:40700,size:45,shadow:false});
light('SPOT','Face | rake',[3,-55,13],{to:head.location.toArray(),color:cold,energy:4350,size:2,angle:43,blend:.93,shadow:true});
light('SPOT','Rim | left',[-1,3,52],{to:[-30,-4,27],color:cold,energy:43100,size:3,angle:55,blend:.98,shadow:false});
light('SPOT','Rim | right',[5,13,42],{to:[32,-2,25],color:cold,energy:29900,size:4,angle:66,blend:.98,shadow:false});
// Raking window of daylight, just clear of the fallen face.
light('SPOT','Cheek | grazed stone',[1,-61,12],{to:head.location.toArray(),color:[.36,.68,.72],energy:2250,size:2,angle:30,blend:1,shadow:false});
C.view_layer.update();distantGate();await base();
get('Beyond').hide_render=true;
await ages([pair[0].warden,pair[1].warden,head]);
const shore=await strand();
await wake(pair[0]);await returning();
const drift={center:[-1,-36,14],size:[62,72,34]};
const particles=await snow('Marine silt',{...drift,count:2180,r:[.0031,.019],strength:.27,color:[.4,.64,.65],keepOut:eye,keep:6});
driftSnow(particles,{...drift,vel:[.093,.017,-.056],wander:.45});
grade({bloom:.31,bloomSize:.69,threshold:.8,vignette:.42,disperse:0,sat:.91});
s.frame_set(361);C.view_layer.update();
const check=await ba.scene.validate({});
if(!check.ok)throw Error(JSON.stringify(check));
await ba.session.save({path:dir+'/after.blend'});
return {check,shore,hid,dim:head.dimensions.toArray(),left:pair[0].warden.dimensions.toArray(),orb:project(pair[0].center),lamp:project(lamp),objects:Array.from(s.objects).filter(o=>!o.hide_render).map(o=>o.name)};

import bpy from 'bpy';
import {Geo,toObject,dsl,rng,TAU,material} from 'core.js';
import {stone,tower,column,gate} from 'ruins.js';
import {distantGate} from 'ages.js';
import {base} from 'lithic.js';
import {light,grade,snow} from 'sea.js';
import {driftSnow,keys} from 'motion.js';
import {camera,frontPair,eye,lamp,roadZ} from './camera.js';
import {paving} from './paving.js';
const D=bpy.data,C=bpy.context,get=n=>D.objects.get(n);
export async function city(){
 const s=C.scene;
 s.animation_data_clear();s.frame_set(1);
 const cam=camera(456);
 const pair=frontPair(true);
 for(const k of ['sweep','portal','lamp0','lamp1','lamp2','lamp3'])s[k]=0;
 s['depth']=.28;eye.forEach((v,i)=>s['eye_'+'xyz'[i]]=v);
 s.view_settings.exposure=-.16;s.eevee.use_raytracing=false;s.eevee.use_fast_gi=false;
 s.render.engine='BLENDER_EEVEE';s.eevee.taa_render_samples=16;s.render.image_settings.file_format='PNG';
 s.eevee.use_overscan=false;
 for(const o of Array.from(s.objects)){
  const n=o.name;
  if(o.type==='LIGHT'||/^(Leviathan|Fish |Drifters|Snow$|Haze$|Beyond|Gate script|Beam |Jellies|Rain|Dust |Shaft sky|Seabed|Road$|City$|Rubble|Colonnade|Reef growth|Kelp growth|head|Vessel|Sub |Thruster)/i.test(n))o.hide_render=true;
  if(n.startsWith('Orb ')){o.animation_data_clear();o['glow']=0}
 }
 const alabaster=stone('A people | unbroken basalt',{carved:true,scale:1.3,pale:[.29,.34,.33],crustAmt:-.4,spark:0,siltAmt:0});
 const wall=stone('A people | arcades',{scale:.26,crustAmt:-.5,siltAmt:0,spark:0,pale:[.145,.174,.18]});
 const assign=(o,mat)=>{o.data.materials.clear();o.data.materials.append(mat)};
 assign(pair[0].warden,alabaster);
 const shell=new Geo();gate(shell,rng(77),{ruin:0});
 const complete=await toObject(shell,'Unbroken fan',{mats:[wall]});
 get('Shell Gate').data=complete.data;D.objects.remove(complete,{do_unlink:true});
 distantGate();await base();
 get('Beyond').hide_render=true;
 const darkGlass=material('Orbs | opal',A=>{
  const strength=A.attr('["glow"]','OBJECT').fac;
  const opal=A.bsdf({'Base Color':[.012,.021,.024],Roughness:.58,'Specular IOR Level':.17});
  const gold=A.emit([1,.68,.27],A.times(4.3,strength));
  A.out(A.fog(A.adds(opal,gold)));
 });
 assign(pair[0].orb,darkGlass);
 for(let j=1;j<9;j++)for(let k=0;k<2;k++){
  const id=String(2*j+k).padStart(3,'0'),w=get('Warden '+id),o=get('Orb '+id);
  const side=k?-1:1,a=side*(Math.atan2(-.5,1)-Math.PI/2),q=pair[0].scale;
  w.data=pair[0].warden.data;w.rotation_euler=[0,0,a];
  w.location=[-33*side,-2+j*45,roadZ+q*1.52];w.scale=[side*q,q,q];
  const glass=o??D.objects.new('Orb '+id,pair[0].orb.data);
  if(!o){s.collection.objects.link(glass);glass['glow']=0}
  glass.location=[side*pair[0].center[0],pair[0].center[1]+45*j,pair[0].center[2]];glass.scale=[q,q,q];glass.visible_shadow=false;
 }
 const R=rng(19);
 const towers=[[65,14,11,10],[83,42,14,9],[71,89,12,12],[115,112,16,8],[79,165,17,10],[93,216,14,13],[123,269,18,10],[69,314,16,9]];
 const architecture=new Geo();
 for(const [x,y,r,tiers] of towers){
  architecture.push(Geo.trs([x,y,-2]));
  tower(architecture,R,{r,tiers,tierH:7.5,bays:26,ruin:0});architecture.pop();
 }
 for(let i=0;i<34;i++){
  architecture.push(Geo.trs([49,-9+i*10.8,0]));column(architecture,R,21,1.33,0);architecture.pop();
 }
 const east=await toObject(architecture,'East bank',{mats:[wall],sharp:40}),west=D.objects.new('West bank',east.data);
 s.collection.objects.link(west);west.scale=[-1,1,1];
 s['groundGlow']=.5;
 keys(s,'["groundGlow"]',[[1,0],[201,0],[226,.026],[244,.34],[254,.37],[456,.37]]);
 await paving();
 const fog=D.node_groups.get('DeepFog'),F=dsl(fog);
 F.put(fog.nodes.get('Math.002'),1,-.0087);
 const sea=D.node_groups.get('DeepColor'),N=dsl(sea),go=Array.from(sea.nodes).find(n=>n.type==='GROUP_OUTPUT');
 const sky=go.inputs[0].links[0].from_socket,ray=Array.from(sea.nodes).find(n=>n.type==='GROUP_INPUT').outputs[0];
 const sun=N.pow(N.max(0,N.vmath('DOT_PRODUCT',N.vmath('NORMALIZE',ray),[.089,.91,.405])),15);
 N.put(go,0,N.vmath('ADD',sky,N.vmath('SCALE',[.014,.049,.060],undefined,sun)));
 const cold=[.38,.64,.82];
 light('SUN','The breaking sea',[0,0,10],{to:[-.38,-.32,9],color:cold,energy:.46,size:.21});
 light('AREA','High water',[4,23,74],{to:[0,-4,6],color:[.37,.82,.92],energy:40700,size:45,shadow:false});
 for(const sign of [-1,1])light('SPOT','Shell rim '+sign,[0,3,52],{to:[sign*30,-4,27],color:cold,energy:34300,size:3,angle:55,blend:.98,shadow:false});
 const drift={center:[0,-36,14],size:[62,72,34]};
 const particles=await snow('Suspended silver',{...drift,count:1720,r:[.002,.015],strength:.22,color:[.4,.64,.65],keepOut:eye,keep:6});
 driftSnow(particles,{...drift,vel:[.035,.017,-.046],wander:.29});
 grade({bloom:.31,bloomSize:.69,threshold:.8,vignette:.42,disperse:0,sat:.91});
 for(let i=0;i<2;i++){
  const end=i?61:97,w=pair[i];
  const cue=[[1,1],[end-10,.982],[end-4,.63],[end,.11],[end+5,0],[456,0]];
  keys(w.orb,'["glow"]',cue,{ease:'LINEAR'});
  const l=light('POINT','In the hands '+i,w.center,{color:[1,.56,.19],energy:9100,size:1.62,shadow:false,range:26});
  const chin=light('SPOT','Looking down '+i,[w.center[0]+(i?-1.4:1.4),w.center[1]-2,w.center[2]+1.6],{to:[i?33:-33,-2,29],color:[1,.56,.26],energy:28000,size:2.6,angle:62,blend:1,shadow:false});
  for(const ob of [l,chin])keys(ob.data,'energy',cue.map(([f,v])=>[f,ob.data.energy*v]),{ease:'LINEAR'});
  const key='lit_'+i;s[key]=.5;keys(s,'["'+key+'"]',cue,{ease:'LINEAR'});
  const halo=material('Water | '+key,A=>{
    const amount=A.times(A.pow(A.abs(A.vmath('DOT_PRODUCT',A.geom('Normal'),A.geom('Incoming'))),9),A.attr(key,'VIEW_LAYER').fac);
    A.out(A.adds(A.glass0(),A.emit([1,.53,.17],A.times(.115,amount))));
  },{blend:true});
  const ball=new Geo();ball.sphere(0,0,0,8.32,40,24);
  const vapour=await toObject(ball,'Scattered warmth '+i,{mats:[halo]});vapour.location=w.center;vapour.visible_shadow=false;
  const rim=light('SPOT','Last gold on base '+i,[i?18:-18,-18,1.2],{to:[i?31:-31,-7,1.6],energy:470,color:[1,.44,.12],angle:52,blend:.94,shadow:false});
  keys(rim.data,'energy',[[1,0],[162,0],[244,470],[456,470]]);
 }
 return pair;
}


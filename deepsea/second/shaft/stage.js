import {closeVeil} from './fold.js';
import bpy from 'bpy';
import {dsl,Geo,toObject,material,rng,library,scatter,smooth} from 'core.js';
import {keys,driftSnow} from 'motion.js';
import {light} from 'sea.js';
const D=bpy.data,C=bpy.context;
export const attr=(N,name)=>N.attr(name,'VIEW_LAYER').fac;
export const obj=k=>D.objects.get(k);
export function prop(k,rows){const sc=C.scene;sc[k]=.5;keys(sc,'["'+k+'"]',rows)}
export function move(o,path,rows){
 for(let i=0;i<3;i++)keys(o,path,rows.map(([f,...v])=>[f,v[i]]),{index:i});
}
export function surface(name,fn){
 const tree=D.materials.get(name).node_tree,N=dsl(tree);
 const out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial'&&n.is_active_output);
 N.put(out,'Surface',fn(N,out.inputs[0].links[0].from_socket));
}
export async function stage(gift){
 const sc=C.scene;sc.animation_data_clear();
 sc.frame_start=1;sc.frame_end=gift?408:264;sc.render.fps=24;sc.frame_set(1);
 sc.render.resolution_x=1920;sc.render.resolution_y=804;sc.render.resolution_percentage=100;
 sc.eevee.taa_render_samples=16;
 const cam=sc.camera;
 cam.animation_data_clear();cam.data.animation_data_clear();cam.parent=null;
 const irisH=gift?65.8:244,lens=gift?24:23.5;
 cam.location=[0,0,-408+irisH*lens/(36*804/1920)];cam.rotation_euler=[0,0,0];
 const z=cam.location[2];cam.data.lens=lens;cam.data.sensor_fit='HORIZONTAL';cam.data.sensor_width=36;
 cam.data.shift_x=cam.data.shift_y=0;cam.data.dof.use_dof=false;cam.data.clip_start=.12;cam.data.clip_end=740;
 for(const o of Array.from(sc.objects)){
  if(!/^(Cam$|Abyss \| (fixation|globe|hide|iris|veil)$|Iris \| (Void|Cornea)$)/.test(o.name)){
    o.hide_render=true;o.hide_viewport=true;
  }
 }
 for(const [k,v] of [['eye_clear',.57],['veil_cooling',0],['veil_wet',0],['lampPower',0],['eye_lamp_x',0],['eye_lamp_y',0],['eye_lamp_z',0]])sc[k]=v;
 const pivot=obj('Abyss | fixation');pivot.animation_data_clear();pivot.rotation_euler=[0,0,-.736];
 const sk=obj('Abyss | iris').data.shape_keys,lid=obj('Abyss | veil').data.shape_keys;
 sk.animation_data_clear();lid.animation_data_clear();sk.key_blocks.get('Startle').value=0;
 keys(sk,'key_blocks["Dilate"].value',gift?[[1,.036],[193,.036],[211,.052],[229,.067],[263,.064],[325,.071]]:[[1,.036],[72,.036],[83,.052],[106,.036]]);
 if(gift){
  closeVeil(obj('Abyss | veil'));
  prop('fold_cover',[[1,0],[313,0],[318,.18],[325,1],[408,1]]);
  prop('afterglow',[[1,0],[264,0],[273,.94],[315,.84],[337,.76],[354,.58],[368,0]]);
 }else{
  lid.key_blocks.get('Retract').value=1;
  lid.key_blocks.get('Into the fold').value=0;
 }
 if(gift)move(pivot,'location',[[1,0,0,-474],[193,0,0,-474],[210,1.5,-.34,-474],[224,1.57,-.35,-474],[310,1.49,-.34,-474],[380,0,0,-474]]);
 prop('eye_tide',gift?[[1,.1],[192,3.7],[264,9.4],[406,11]]:[[1,.1],[72,3.5],[264,6.5]]);
 prop('life',gift?[[1,.61],[192,.61],[205,.71],[252,.81],[263,.72],[273,.14],[303,.065],[345,.008],[381,0]]:[[1,.98],[71,.91],[76,.18],[83,.71],[94,.55],[215,.46],[264,.35]]);
 sc['inflow']=.5;
 keys(sc,'["inflow"]',gift?[[1,0],[205,0],[265,1],[408,1]]:[[1,0],[264,0]],{ease:'LINEAR'});
 // The wave is tied to each filament's radial parameter. Its light passes
 // into its neighbour and leaves the outer collagen in blue shadow.
 const nt=D.materials.get('Uvea | chromatophores').node_tree,N=dsl(nt);
 for(const em of Array.from(nt.nodes).filter(n=>n.bl_idname==='ShaderNodeEmission'&&n.inputs[1].is_linked)){
   const e=em.inputs[1].links[0].from_socket,d=N.dat(),u=attr(N,'inflow');
   const r=N.plus(d.b,N.times(.05,N.minus(d.a,.5)));
   const wave=N.minus(N.times(.89,N.minus(1,u)),r);
   const crest=N.map(N.abs(wave),0,.14,1,0,'SMOOTHSTEP');
   const fire=N.plus(N.map(wave,-.065,.014,.018,1),N.times(3.8,crest));
   const returnLight=gift?N.times(attr(N,'afterglow'),N.times(.47,N.map(r,.009,.315,1,0,'SMOOTHSTEP'))):0;
   N.put(em,1,N.times(e,N.plus(returnLight,N.times(attr(N,'life'),fire))));
 }
 if(gift){
  // The outer fibres receive an amber reflection as the wave passes. Their
  // own pigment is nearly black, so the wave needs a separate scattering term.
  surface('Uvea | chromatophores',(M,src)=>{
   const d=M.dat(),u=attr(M,'inflow'),q=M.noise(M.coord(),2,4,.56).fac;
   const edge=M.minus(M.times(.81,M.minus(1,u)),M.plus(d.b,M.times(.122,M.minus(d.a,.5))));
   const wave=M.map(M.abs(edge),.01,.132,1,0,'SMOOTHSTEP');
   const bright=M.times(M.map(d.a,.15,.81,.012,.63),M.map(q,.23,.78,.1,1.32));
   const window=M.times(M.map(u,0,.091),M.map(u,.97,.64));
   const lit=M.adds(src,M.emit([1,.46,.119],M.times(window,M.times(wave,bright))));
   // Cast the lamp's return across the fibres behind the traveller.
   // Follow its ray from the camera to each fragment's actual depth.
   const [x,y,h]=M.sep(M.geom('Position'));
   const scale=M.over(M.minus(z,h),z+404);
   const dx=M.minus(x,M.times(scale,M.plus(attr(M,'glint_x'),1.28)));
   const dy=M.minus(y,M.times(scale,M.minus(attr(M,'glint_y'),1.12)));
   const rr=M.plus(M.times(dx,dx),M.times(dy,dy));
   const fall=M.times(attr(M,'gift_spill'),M.exp(M.times(-.054,rr)));
   const grain=M.times(M.map(d.a,.08,.96,.29,1.32),M.map(q,.27,.74,.48,1.39));
   const returnLight=M.times(fall,M.plus(.124,M.times(.54,grain)));
   return M.adds(lit,M.emit([1,.518,.164],returnLight));
  });
  prop('transmitted',[[1,0],[313,0],[323,.56],[340,.77],[351,1],[357,.94],[365,.54],[375,.18],[384,0]]);
  prop('last_pulse',[[1,0],[313,0],[325,.54],[338,.9],[353,1],[370,.47],[380,.25],[385,0],[408,0]]);
 }
 const closed=material('Spent membrane',M=>{
  const p=M.coord(),d=M.dat(),n=M.noise(p,.39,6,.55).fac;
  const base=M.mixc(n,[.008,.019,.022],[.022,.039,.041]);
  const tint=M.mixc(M.times(d.d,.115),base,[.016,.012,.007]);
  const s=M.bsdf({'Base Color':tint,Roughness:.37,'Specular IOR Level':.19,Normal:M.bump(n,.29,.105)});
  // A faint amber layer within the sheet shows strongest near the socket.
  const pulse=attr(M,'last_pulse'),vein=M.map(d.d,.018,.82,0,.023,'SMOOTHSTEP');
  const tissue=M.times(M.map(n,.23,.76,.39,1),pulse);
  const heat=M.times(tissue,M.map(d.b,0,.61,.045,.018));
  const blood=M.times(tissue,vein);
  const [x,y]=M.sep(M.geom('Position'));
  const delta=M.comb(M.minus(x,attr(M,'glint_x')),M.times(1.22,M.minus(y,attr(M,'glint_y'))),0);
  const ripple=M.noise(p,2.73,5,.61).fac;
  const r=M.vmath('LENGTH',M.vmath('ADD',delta,M.comb(M.minus(n,.5),M.minus(ripple,.5),0)));
  const film=M.times(M.map(ripple,.43,.74,.008,1.7),M.map(n,.33,.65,.07,1));
  const spec=M.times(film,M.exp(M.times(-.17,M.times(r,r))));
  const spill=M.times(M.map(n,.17,.84,.033,.112),M.exp(M.times(-.022,M.times(r,r))));
  const pool=M.times(attr(M,'lamp_alive'),M.plus(spec,spill));
  const subsurface=M.adds(M.emit([1,.428,.136],heat),M.emit([.81,.348,.099],blood));
  const flesh=M.adds(s,M.adds(M.emit(tint,.28),M.adds(subsurface,M.emit([1,.52,.154],pool))));
  if(!gift){M.out(flesh);return}
  // Diffuse the iris through the tissue. Keep the light under the skin
  // close to its source, and lose the underlying fibres as the film thickens.
  const radius=M.vmath('LENGTH',M.comb(x,y,0));
  const source=M.plus(10.43,M.times(.91,M.minus(n,.5)));
  const distance=M.abs(M.minus(radius,source));
  const scatter=M.exp(M.times(-.035,M.times(distance,distance)));
  const thin=M.exp(M.times(-8.6,d.b));
  const transmission=M.times(attr(M,'transmitted'),M.times(M.map(n,.28,.72,.57,1.16),M.map(d.d,0,.76,1,.89)));
  const gold=M.times(transmission,M.times(M.plus(.072,M.times(.28,thin)),scatter));
  const through=M.emit([1,.454,.128],gold);
  // A grazing sheen faces the lamp. No continuous light along the lip.
  const width=M.plus(.011,M.times(.01,n));
  const lip=M.over(d.b,width);
  const ridge=M.map(M.abs(M.minus(lip,.81)),.04,.91,1,0,'SMOOTHSTEP');
  const glint=M.map(M.abs(M.minus(lip,.56)),.04,.23,1,0);
  const lamp=M.times(attr(M,'lamp_alive'),M.exp(M.times(-.013,M.times(r,r))));
  const light=M.times(attr(M,'transmitted'),M.plus(M.times(.055,scatter),M.times(.36,lamp)));
  const wet=M.times(M.map(ripple,.26,.77,.43,1.36),M.plus(ridge,M.times(.78,glint)));
  const roll=M.adds(M.adds(flesh,through),M.emit([1,.512,.176],M.times(light,wet)));
  const crease=M.map(M.abs(M.minus(lip,2.27)),.17,1.42,.36,0);
  const cut=M.mixs(M.times(crease,pulse),roll,M.emit([.004,.003,.001],1));
  // Follow the exact outline of the overhang and lose the last ~7 units
  // into its shadow, even after all the amber has died.
  const unshadowed=M.map(M.minus(radius,d.c),25.1,33.24,1,0,'SMOOTHSTEP');
  const cover=M.mixs(unshadowed,M.emit([.00011,.00031,.00041],1),cut);
  M.out(M.mixs(attr(M,'fold_cover'),M.glass0(),cover));
 });
 obj('Abyss | veil').data.materials[0]=closed;
 // Two broad shafts from the sea. Their light dies at the outside of the iris.
 for(const side of [-1,1]){
  const key=light('AREA','Cold mantle '+side,[side*38,16,-374],{to:[0,0,-408],energy:8600,size:27,range:82,shadow:false,color:[.28,.68,.85]});
  if(gift)keys(key.data,'energy',[[1,8600],[268,8600],[356,3700],[405,2900]]);
 }
 const gold=light('POINT','Inner fire',[0,0,-383],{energy:9800,size:17,range:86,shadow:false,color:[1,.47,.16]});
 keys(gold.data,'energy',gift?[[1,8600],[203,8600],[250,11000],[275,1500],[314,410],[385,1]]:[[1,20500],[70,20500],[76,3600],[84,13000],[104,10400],[264,3800]]);
 if(gift){
  prop('water_catch',[[1,.12],[313,.12],[380,.033]]);
  const R=rng(74),dust=library('Suspended grains'),g=new Geo();
  const mat=material('Glancing light',M=>M.out(M.adds(M.glass0(),M.emit([.52,.79,.86],M.times(attr(M,'water_catch'),M.attr('tint','INSTANCER').fac)))),{blend:true});
  g.sphere(0,0,0,1,5,4);await toObject(g,'Drift grain',{mats:[mat],coll:dust});
  const it=Array.from({length:1600},()=>({p:[R.range(-66,66),R.range(-31,31),R.range(-395,-322)],s:R.range(.004,.027),t:R()**3}));
  const drift=scatter('Dust',it,dust);driftSnow(drift,{center:[0,0,-358.5],size:[132,62,73],vel:[.044,.014,.029],wander:.12});
 }
 return {z,irisH,lens};
}

// The drowned approaches to the gate. Both parts of the dissolve call this
// in the coordinate system of Kingdom. Positive Y leads towards the gate.
import bpy from 'bpy';
import {Geo,rng,noise3,TAU,smooth,toObject,dsl,material} from 'core.js';
import {tower,bay,column,rock} from 'ruins.js';
import {channel} from './rig.js';
import {take,project} from './take.js';

const D=bpy.data,C=bpy.context;
const oldWards=['Broken towers','Rooms without roofs','Rubble in the lanes',
 'Outer wards | exposed rooms','Outer wards | fallen stone','Outer wards | broken keeps'];

// Recess the old silhouettes below the street only where the camera passes
// through them. Preserve the opposite side of the city, the ancient arcade
// and the distant tidal district. Restore the wide model before
// the original animal scene takes over at frame 817.
function recess(){
 const changed=[];
 for(const name of oldWards){
  const o=D.objects.get(name);if(!o)continue;
  const m=o.data,local=o.parent?.name==='Carrier',scale=local?20:1;
  if(!m.shape_keys)o.shape_key_add({name:'Basis'});
  const p=new Float32Array(3*m.vertices.length);
  m.shape_keys.key_blocks[0].data.foreach_get('co',p);
  let n=0;
  for(let i=0;i<p.length;i+=3){
   const y=local?340-20*p[i]:p[i+1],z=local?20*p[i+2]-48:p[i+2];
   const w=smooth(505,377,y)*smooth(-715,-486,y);
   if(!w||z< -83)continue;
   p[i+2]-=w*(z+83)/scale;n++;
  }
  const k=o.shape_key_add({name:'Behind the street',from_mix:false});
  k.data.foreach_set('co',p);m.update();
  channel(m.shape_keys,'key_blocks["Behind the street"].value',[[391,1],[554,1],[616,.935],[708,.45],[780,.054],[812,0]]);
  changed.push([name,n]);
 }
 return changed;
}

// The old waterfront was assembled as a transparent pass and an opaque
// duplicate sharing the same mesh. Keep just the latter. Cull complete
// components at the overlap, including their growth, before the dolly
// can reveal them. The new courts already occupy this part of the bank.
function waterfront(){
 const kept=[],camera=take(439/24);
 const inFrame=(x,y,z)=>{
  const [u,v,d]=project(camera,[x,y,z]);
  return d>0&&u>-.035&&u<1.035&&v>-.035&&v<1.035;
 };
 for(const label of ['silt','arches','worms','outer cloisters','alluvium','feeding gardens']){
  const name='Tidal quarter | '+label,old=D.objects.get(name);
  const o=D.objects.get(name+' | clear')??old;
  if(!o)continue;
  if(o!==old){old.animation_data_clear();old.hide_render=true;}
  o.animation_data_clear();o.location[2]=0;
  if(label==='silt'){o.hide_render=true;continue}
  channel(o,'hide_render',[[391,1],[439,1],[440,0],[1100,0],[1101,1]]);
  if(label==='alluvium')continue;
  const m=o.data,n=m.vertices.length,p=new Float32Array(n*3),indices=new Int32Array(m.edges.length*2);
  (m.shape_keys?.key_blocks[0].data??m.vertices).foreach_get('co',p);
  m.edges.foreach_get('vertices',indices);
  const roots=Int32Array.from({length:n},(_,i)=>i);
  function root(i){while(i!==roots[i]){roots[i]=roots[roots[i]];i=roots[i]}return i}
  for(let i=0;i<indices.length;i+=2)roots[root(indices[i])]=root(indices[i+1]);
  const cut=new Uint8Array(n);
  for(let i=0;i<n;i++){
   const x=p[3*i],y=p[3*i+1],z=p[3*i+2];
   const trench=label==='arches'||label==='worms';
   const replace=trench?(x<0&&y> -116||x>0&&y> -95):
    (x> -194&&x<1&&y> -181)||(y> -76);
   if(replace||inFrame(x,y,z))cut[root(i)]=1;
  }
  // Do not stretch a face across the clipping boundary. Recess each
  // disconnected piece as a whole, with the same offset in all poses.
  const gone=[];
  for(let i=0;i<n;i++)if(cut[root(i)])gone.push(i*3+2);
  for(const v of [m.vertices,...Array.from(m.shape_keys?.key_blocks??[]).map(k=>k.data)]){
   v.foreach_get('co',p);
   for(const j of gone)p[j]-=148;
   v.foreach_set('co',p);
  }
  m.update();kept.push([label,n-gone.length,n]);
 }
 return kept;
}

// Three successive streets, with gaps between them. Broken returns face
// the pullback so that the camera sees water through the open upper floors.
function masonry(){
 const R=rng(63298),drums=new Geo(),windows=new Geo(),shore=new Geo();
 const at=(g,x,y,z,a=0,lean=0)=>g.push(Geo.trs([x,y,z],[lean*.48,lean,a]));
 function rotunda(x,y,z,r,n,h,a,loss,tilt,cap=true){
  at(drums,x,y,z,a,tilt);
  const high=tower(drums,R,{r,tiers:n,tierH:h,bays:Math.round(r*1.45),taper:.96,
   ruin:loss,crown:cap?'dome':'open',id:R.int(300,7000)});
  drums.lathe([[r*1.09,-13],[r*1.09,.35],[r*1.04,.69],[r,.83]],52);
  if(!cap)drums.lathe([[r*.54,high-.13],[r*.45,high-.37],[r*.37,high-2]],40);
  drums.pop();
 }
 // Low observatories behind the avenue, one tall, leaning shell at its
 // outer shoulder. Keep the gap in front of the circular gate.
 rotunda(-80,62,-5,13.1,7,7.7,.71,.29,-.055);
 rotunda( 88,83,-6,15.4,8,8.6,.02,.08,.06);
 rotunda(-86,-34,-7,13.7,8,7.3,.74,.16,.057);
 rotunda( 77,-53,-10,16,9,8.6,1.11,.52,-.13,false);
 rotunda(-155,-103,-15,18,10,9.5,1.7,.20,-.062);
 rotunda(39,-146,-26,17,10,9.4,.16,.21,.076);

 function court(x,y,z,angle,w,h,heights,lean){
  const g=windows;
  at(g,x,y,z,angle,lean);
  for(const [j,levels] of heights.entries()){
   const dx=(j-(heights.length-1)/2)*w;
   if(!levels)continue;
   at(g,dx,0,0);
   g.box(0,-w*.22,-7,w+.03,w*.62,14.1);
   for(let k=0;k<levels;k++){
    at(g,0,0,k*h);
    bay(g,w,h,w*.31,{fat:.72,top:.76,seg:8,back:false});
    // Thick soffit and a return on the water side of each piercing.
    g.box(0,-w*.166,h*.936,w,w*.33,h*.129);
    g.box(w*.45,-w*.165,h*.44,w*.105,w*.31,h*.91);
    g.pop();
   }
   if(j===0||heights[j-1]!==levels){
    at(g,-.42*w,-.03*w,h*levels);
    column(g,R,h*.86,w*.109,1);g.pop();
   }
   g.pop();
  }
  g.pop();
 }
 court(-66,10,-4,-2.05,9.8,11.8,[3,3,2,0,2,2],.043);
 court(75,24,-6,2.16,10.2,12,[2,2,1,0,3,3],-.04);
 court(-102,-72,-13,-2.77,10.4,12,[4,4,3,2,0,1],.028);
 court(-129,-124,-15,-2.6,11.8,13,[4,4,3,0,3],-.067);
 court(41,-111,-16,2.72,10.2,13,[3,2,2,3,4],.061);
 court(-187,-185,-25,-2.83,12,14.5,[4,5,5,4,2,2],.08);
 court(8,-188,-27,2.52,11.6,13.5,[4,3,0,5,5],-.067);
 // Foundation stones and free-standing fluted columns. Leave room on
 // their outer sides for the next, more distant line to drift past.
 for(const [x,y,z,h,r,broken,lean] of [
  [-58,-7,1,31,2.18,0,.06],[-54,-24,-1,34,2.05,1,-.16],
  [60,16,2,32,2.1,1,.12],[63,-3,-1,39,2.5,0,-.045],
  [-70,-48,-3,35,2.3,1,.13],[-93,-79,-5,41,3,0,-.093],
  [-116,-102,-6,38,2.9,1,-.28],[54,-71,-6,46,2.7,0,.12],
  [-137,-162,-12,67,3.6,0,-.058],[-151,-166,-14,55,4.2,1,.07],
  [-175,-197,-17,68,4.2,1,.17],[13,-160,-12,53,3.7,0,-.15],
  [-202,-244,-21,73,3.8,0,-.095]
 ]){
  at(shore,x,y,z,.16,lean);
  const pier=new Geo();
  column(pier,R,h,r,broken);
  const base=shore.n;
  for(let i=0;i<pier.n;i++){
   let [u,v,w]=pier.p.slice(i*3,i*3+3);
   if(!broken&&w>h){
    const top=smooth(h,h+r*1.65,w);
    const chip=i>=pier.n-24?(u*v<0?.82:.99):1;
    const scale=(1-.48*top)*chip;
    u*=scale;v*=scale;
    w-=top*(.16*r+.21*r*noise3(u*.72,v*.63,x));
   }
   shore.vert(u,v,w,...pier.dat.slice(i*4,i*4+4));
  }
  for(const j of pier.fv)shore.fv.push(base+j);
  for(const j of pier.fs){shore.fs.push(j);shore.fm.push(0)}
  shore.pop();
 }
 for(const [x,y,z,r] of [[-55,-39,1,6],[54,-38,0,8],[-73,-76,0,8],
  [-111,-77,2,12],[76,-87,-5,12],[-139,-139,-3,13],[17,-126,-6,11],
  [-169,-169,-6,16],[-30,-169,-9,12],[-197,-209,-12,17]]){
  for(let i=0;i<11;i++){
   const s=r*(i===0?1:R.range(.14,.77));
   at(shore,x+R.gauss()*r,y+R.gauss()*r,z-s*.23,R()*TAU,R.gauss()*.4);
   rock(shore,R,s,i?8:16);shore.pop();
  }
 }
 // The same edge noise on neighbouring faces keeps the stone watertight.
 for(const g of [windows,drums]){
  for(let i=0;i<g.p.length;i+=3){
   const x=g.p[i],y=g.p[i+1],z=g.p[i+2];
   const grain=noise3(x*.65,y*.65,z*.65);
   g.p[i]+=.21*grain;g.p[i+1]+=.19*noise3(y*.46,z*.46,x*.46);
   g.p[i+2]+=.17*grain+.38*noise3(x*.15,y*.15,z*.15);
  }
 }
 return [drums,windows,shore];
}

function surface(name,plant=false,capital=false){
 return material(name,N=>{
  const p=N.coord('Object'),up=N.sep(N.geom('Normal'))[2];
  const a=N.noise(p,.24,4,.62).fac,b=N.noise(p,3.2,4,.6).fac;
  const growth=N.map(N.plus(a,N.times(.38,b)),.45,.91,0,1);
  const rock=N.mixc(growth,plant?[.003,.009,.009]:[.014,.022,.026],plant?[.041,.104,.073]:[.14,.156,.14]);
  const top=N.times(N.map(up,.44,.93,0,.49),b);
  const color=plant?rock:capital?N.mixc(N.map(up,.2,.91),rock,[.013,.019,.019]):N.mixc(top,rock,[.24,.27,.215]);
  const edge=N.pow(N.facing(.58),2);
  const lit=N.bsdf({'Base Color':color,Roughness:.87,Normal:N.bump(b,.37,.12),
   'Emission Color':[.036,.104,.127],'Emission Strength':N.times(edge,.078)});
  N.out(N.fog(lit));
 });
}

export async function nearRuins(root,kingdom,{avenue=false}={}){
 if(!kingdom)throw Error('The near ruins need Kingdom');
 if(D.objects.get('Near | domes'))throw Error('Near ruins already installed');
 const old=avenue?[]:[...recess(),...waterfront()],sc=C.scene,materials=[surface('Near | marl'),surface('Near | weed',true),surface('Near | flutes',false,true)];
 const fades=new Map(),made=[];
 function reveal(m,delay){
  const key=m.name+delay;if(fades.has(key))return fades.get(key);
  const q=m.copy(),nt=q.node_tree,N=dsl(nt);q.name=m.name+' emerging '+delay;
  const out=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL');
  const alpha=N.map(N.attr('ruin_reveal','VIEW_LAYER').fac,delay,delay+.62,0,1,'SMOOTHSTEP');
  N.put(out,0,N.mixs(alpha,N.glass0(),out.inputs[0].links[0].from_socket));
  q.use_transparent_shadow=false;fades.set(key,q);return q;
 }
 function place(o,m=materials[0],delay=.3){
  o.parent=kingdom;o.visible_shadow=false;
  if(avenue){
   // Switch off the transparency pass once opacity is exactly one.
   const q=o.copy();q.name=o.name+' | emerging';sc.collection.objects.link(q);
   for(const s of Array.from(q.material_slots)){s.link='OBJECT';s.material=reveal(m,delay)}
   const end=Math.ceil(217+163*(delay+.62));
   channel(q,'hide_render',[[217,1],[218,0],[end-1,0],[end,1]]);
   channel(o,'hide_render',[[217,1],[end-1,1],[end,0]]);
  }else{
   const z=o.location[2];
   channel(o,'location',[[391,z],[657,z],[711,z-5],[781,z-68],[810,z-108]],2);
   channel(o,'hide_render',[[391,0],[810,0],[811,1]]);
  }
  made.push([o.name,o.data.vertices.length]);
 }
 const parts=masonry();
 for(const [i,g] of parts.entries()){
  const mat=materials[i===2?2:0];
  const o=await toObject(g,'Near | '+['domes','cloisters','columns'][i],
   {mats:[mat],smooth:i===2,sharp:i===2?37:null});
  place(o,mat,[.045,.19,.31][i]);
 }
 function props(file,assets,mat){
  const names=Array.from(new Set(assets.map(a=>a[0])));
  const sources=D.libraries.load(root+'/assets/'+file+'.blend',{objects:names}).objects;
  for(const [name,x,y,z,size,angle,lean] of assets){
   const mesh=sources.find(o=>o?.name.split('.')[0]===name).data;
   if(!mesh.materials.length)mesh.materials.append(mat);
   else if(mesh.materials[0].name!==mat.name){mesh.materials.clear();mesh.materials.append(mat)}
   const o=D.objects.new('Near | '+name,mesh);sc.collection.objects.link(o);
   o.location=[x,y,z];o.rotation_euler=[.04,lean,angle];o.scale=[size,size,size];place(o,mat);
  }
 }
 props('relics',[
  ['relic_06',-61,-40,5,3.7,.5,-.19],['relic_06',44,-65,1,3.9,-.15,.16],
  ['relic_07',-108,-99,1,6.1,-.8,.22],['relic_07',-182,-177,-3,7.7,.36,-.16]
 ],materials[0]);
 props('kelp',[
  ['weed_01',-55.61,-9.91,35.27,1.92,.09,.15],['weed_01',-96.86,-79.63,40.42,2.6,.8,.13],
  ['weed_01',-140.73,-163.21,60.31,3.35,-.28,.15],['weed_01',61.4,-4.28,41.79,2.4,.3,-.18]
 ],materials[1]);
 return {old,made};
}

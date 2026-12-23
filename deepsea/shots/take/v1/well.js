// Local frame 1 = global 733 (30.5s). Render from local 61, after the rim.
import {mount,channel,sceneKey} from './rig.js';
import {pivot,fog} from './water.js';
import {take,local,WELL_ANGLE} from './take.js';
import {dsl} from 'core.js';
const sc=C.scene,k=pivot();
k.location=local([0,0,0]);k.rotation_euler=[0,0,-WELL_ANGLE];
const mountInfo=mount(k,D.objects.get('Descent'),1,265,732,{angle:Math.atan(.17)});
fog([[1,0],[85,0],[130,35],[200,32],[241,0]]);
// The camera is now on the same creature as the city. No second shadow.
D.objects.get('Carrier | shadow above the rim').hide_render=true;
for(const [name,val] of [['opal',1],['nose',9999],['surface',0],['openSea',1]])
  sceneKey(name,[[1,val],[265,val]]);
sceneKey('lampPower',[[1,1],[200,1],[221,.6],[230,.06],[232,0]]);
sceneKey('tracery',[[1,1],[200,1],[217,.8],[231,.085],[239,0]]);
for(const name of ['Lamp 019','Cleft','Zenith','Waterline','Refracted light','Sub | reflected sky','Sounding']){
 const l=D.lights.get(name);
 if(!l)continue;
 sc.frame_set(110);
 const energy=l.energy, sub=['Refracted light','Sub | reflected sky','Sounding'].includes(name);
 channel(l,'energy',sub?[[1,energy],[200,energy],[224,energy*.4],[232,0]]:[[1,energy],[265,energy]]);
}
// Keep the swimmers already rising in world space. The three choreographed
// lens passes belonged to the old static viewpoint. Discard only those and
// bells that intersect the new dolly or cross the vessel.
for(let j=0;j<3;j++)D.objects.get('Swimmer 00'+j).hide_render=true;
const samples=Array.from({length:182},(_,i)=>{
 const p=take(33+i/24);
 return [local(p.eye),local(p.sub)];
});
let removed=0,total=0;
for(let j=0;j<5;j++){
 const m=D.objects.get('Ascent '+j).data,n=m.vertices.length;
 const co=new Float32Array(3*n),s=new Float32Array(3*n),sizes=m.attributes.get('scl').data;
 m.vertices.foreach_get('co',co);sizes.foreach_get('vector',s);
 const rise=[.46,.67,.91,1.18,1.43][j];
 for(let i=0;i<n;i++){
   const a=3*i,w=Math.max(s[a],s[a+1],s[a+2]);total++;
   for(let f=0;f<samples.length;f++){
     const z=co[a+2]+rise*(61+f)/24;
     const near=([x,y,h])=>Math.hypot(x-co[a],y-co[a+1],h-z);
     if(near(samples[f][0])<w*4.6+4||near(samples[f][1])<w*4.6+2.5){
       s[a]=s[a+1]=s[a+2]=0;removed++;break;
     }
   }
 }
 sizes.foreach_set('vector',s);m.update();
}
// Let the centre burn through the stone pattern, preserving the cold
// periphery until the full frame lies inside the seal at 40.5 seconds.
const tree=D.materials.get('Below').node_tree,N=dsl(tree);
const out=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial');
const socket=out.inputs.get('Surface'),src=socket.links[0].from_socket;
sceneKey('through',[[1,0],[208,0],[223,.12],[232,.41],[241,1]]);
N.put(out,'Surface',N.mixs(N.attr('through','VIEW_LAYER').fac,src,N.emit([1,.79,.53],16)));
sc.frame_set(223);
if(Math.abs(sc['through']-.12)>.001)throw Error('Seal flare lost fractional keys');
sc.frame_set(61);
return {mountInfo,removed,total};

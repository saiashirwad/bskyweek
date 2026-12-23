// Run once in the city after applying the camera keys. The city keeps its
// own water everywhere except inside the well.
import bpy from 'bpy';
import {dsl} from 'core.js';
const D=bpy.data,C=bpy.context;

function wellSpace(tree,axis){
 const N=dsl(tree);
 // Capture original consumers before adding nodes so no link can feed itself.
 for(const node of Array.from(tree.nodes)){
  if(node.bl_idname==='ShaderNodeBump'){
   const d=node.inputs.get('Distance');
   if(!d.is_linked)d.default_value/=20;
  }
  const geom=node.bl_idname==='ShaderNodeNewGeometry';
  if(!geom&&node.bl_idname!=='ShaderNodeCameraData')continue;
  for(const name of geom?['Position','Incoming']:['View Distance']){
   const src=node.outputs.get(name),targets=Array.from(src.links).map(link=>link.to_socket);
   if(!targets.length)continue;
   let value;
   if(name==='Position')value=N.add('ShaderNodeTexCoord',{object:axis}).outputs.get('Object');
   else if(name==='Incoming'){
    const s=Math.sin(.3),c=Math.cos(.3);
    value=N.comb(...[[-s,-c,0],[c,-s,0],[0,0,1]].map(v=>N.vmath('DOT_PRODUCT',src,v)));
   }else value=N.times(src,20);
   for(const target of targets)tree.links.new(value,target);
  }
 }
}

export async function shaftLook(dir){
 const sc=C.scene,obj=name=>D.objects.get('Well | '+name),axis=obj('common axis');
 if(!axis||D.objects.get('Abyss | veil'))throw Error('Expected city before shaftLook');
 const materials=['Cliff','Well stone','Pave','Pier stone','Joint deposits','Hero stone','Warden stone','Warden lamp','Captured light'];
 const objects=['Abyss | hide','Abyss | veil','Abyss | blue catch','Abyss | amber catch','Cleft'];
 const loaded=D.libraries.load(dir+'/shaft.blend',{objects,materials});
 const mats={};let fog;
 for(const m of loaded.materials){
  if(!m)continue;
  mats[m.name.replace(/\.\d+$/,'')]=m;
  wellSpace(m.node_tree,axis);
  for(const n of Array.from(m.node_tree.nodes))
   if(n.bl_idname==='ShaderNodeGroup'&&n.node_tree?.name.startsWith('DeepFog'))fog=n.node_tree;
 }
 if(!fog||fog.name==='DeepFog')throw Error('Missing separate well haze');
 wellSpace(fog,axis);
 const N=dsl(fog);
 N.put(fog.nodes.get('Math.002'),1,N.times(-1,N.attr('haze_density','VIEW_LAYER').fac));
 N.put(fog.nodes.get('Math'),1,0);
 for(const [k,v] of [['nose',9999],['openSea',1],['opal',1],['surface',0],['veil_cooling',0],['veil_wet',0]])sc[k]=v;
 const assign=(o,key)=>{
  const m=mats[key];if(!m)throw Error('Missing stone '+key);
  o.material_slots[0].material=m;
 };
 for(const [name,key] of Object.entries({'Street bed':'Cliff',Cliff:'Cliff',Bridges:'Well stone','Hero galleries':'Well stone',
  'Bridge decks':'Pave',Paving:'Pave','Pier tops':'Pave','Worn flags':'Pave',Piers:'Pier stone',
  'Deposits between the flags':'Joint deposits','Orb 015':'Warden lamp','Orb 019':mats['Captured light']?'Captured light':'Warden lamp'}))
  assign(obj(name),key);
 for(const o of Array.from(D.objects)){
  if(/^Bay \d{3}$/.test(o.name))assign(o,'Well stone');
  if(o.name.startsWith('Well | Warden '))assign(o,o.name.includes('019')?'Hero stone':'Warden stone');
 }
 for(const name of ['Seal','Seal bezel']){
  const o=obj(name);o.animation_data_clear();o.hide_render=true;o.hide_viewport=true;
 }
 for(const o of loaded.objects){
  sc.collection.objects.link(o);o.parent=axis;
  if(o.type==='MESH'){
   o.location=[0,0,-408];wellSpace(o.data.materials[0].node_tree,axis);
  }else{
   const l=o.data;l.animation_data_clear();
   l.energy=o.name.startsWith('Cleft')?41175000/400:l.energy/400;
   if(l.type==='AREA')l.size/=20;else l.shadow_soft_size/=20;
   l.cutoff_distance/=20;
  }
 }
 const throat=obj('light in the throat');
 throat.animation_data_clear();throat.location=[0,0,-280];
 for(const [name,power,radius,range] of [['rising gold',143430,16,270],['light in the throat',38500,24,190],['zenith',4921000],['side light',13110]]){
  const l=obj(name).data;l.animation_data_clear();l.energy=power/400;
  if(radius){l.shadow_soft_size=radius/20;l.cutoff_distance=range/20;}
 }
 C.view_layer.update();
 return {fog:fog.name,stones:Object.keys(mats),axis:axis.name};
}

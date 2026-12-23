import bpy from 'bpy';
import {Geo,material,toObject,dsl,V} from 'core.js';
import {setup,grade,camera} from 'sea.js';
import {keys} from 'motion.js';
const C=bpy.context,D=bpy.data;
export async function fresh(end,opt={}){
 await ba.session.reset({width:1920,height:804,fps:24});
 const sc=C.scene;sc.frame_start=1;sc.frame_end=end;
 setup({width:1920,height:804,fps:24,gi:false,samples:8,exposure:opt.exposure??0});
 sc.eevee.use_fast_gi=false;
 grade({bloom:.31,bloomSize:.57,threshold:.48,vignette:.48,disperse:0,sat:1.085,...opt});
 const w=D.worlds.new('Far water');sc.world=w;w.use_nodes=true;
 const N=dsl(w.node_tree);w.node_tree.nodes.clear();
 const col=opt.sky??[.001,.009,.015];
 const bg=N.add('ShaderNodeBackground',{}, {Color:[...col,1]});
 N.add('ShaderNodeOutputWorld',{}, {Surface:bg.outputs[0]});
 return sc;
}
export function place(from,to,lens,end,move=[0,0,0],clip=20000){
 const cam=camera({from,to,lens,clip});cam.data.clip_start=.75;
 cam.data.sensor_fit='HORIZONTAL';cam.data.sensor_width=36;
 if(move.some(x=>x!==0))for(let i=0;i<3;i++)keys(cam,'location',[[1,from[i]],[end,from[i]+move[i]]],{index:i,ease:'LINEAR'});
 return cam;
}
export async function sub(root,size=1,flux=22,full=false){
 const g=new Geo(),m=material('Our lamp',N=>N.out(N.emit([.85,.946,1],flux))),body=material('Enamel',N=>N.out(N.emit([.061,.095,.11])));
 let ob;
 if(full){
  ob=D.libraries.load(root+'/assets/vessel.blend',{objects:['vessel']}).objects[0];
  C.scene.collection.objects.link(ob);
  for(const slot of Array.from(ob.material_slots))if(/lamp|beacon|interior/i.test(slot.material.name))slot.material=m;
 }else{
  const h=new Geo();h.push(Geo.trs([0,0,0],[0,0,0],[.54,1.27,.53]));h.sphere(0,0,0,1);h.pop();
  ob=await toObject(h,'Survey vessel',{mats:[body]});
 }
 ob.scale=[size,size,size];
 g.sphere(0,1,.23,full?.122:.29);
 const lamp=await toObject(g,'Our lamp',{mats:[m]});lamp.parent=ob;
 return ob;
}

// The upper lip is a continuation of the vertical Cliff mesh. Give its
// horizontal surface an exposed stone bed with staggered courses of flags.
import bpy from 'bpy';
import {Geo,toObject,material,rng,dsl,TAU,fbm} from 'core.js';
import {sceneKey,channel} from './rig.js';
export async function pave(){
 const D=bpy.data,axis=D.objects.get('Well | common axis');
 const cliff=D.objects.get('Well | Cliff').material_slots[0].material;
 const nt=cliff.node_tree,N=dsl(nt),out=Array.from(nt.nodes).find(n=>n.type==='OUTPUT_MATERIAL'&&n.is_active_output);
 const src=out.inputs[0].links[0].from_socket;
 const p=N.add('ShaderNodeTexCoord',{object:axis}).outputs.get('Object'),[x,y,z]=N.sep(p);
 const d=N.vmath('LENGTH',N.comb(x,y,0)),rim=N.times(N.map(d,154,159),N.map(z,-1.8,.09));
 const g=new Geo(),R=rng(439);
 const rock=N.noise(p,.67,5,.75).fac;
 N.put(out,0,N.mixs(rim,src,N.emit([.0014,.0051,.0065],N.map(rock,.28,.7,.27,1))));
 // Alternate stretcher and header courses, with chipped outer edges.
 const slate=material('Well | tide-worn basalt',N=>{
  const p=N.coord(),d=N.dat(),n=N.noise(p,.37,4,.65).fac;
  const fine=N.noise(p,1.75,4,.7).fac;
  const l=N.times(N.map(n,.26,.69,.41,1.18),N.map(fine,.33,.67,.71,1.08));
  const up=N.map(N.sep(N.geom('Normal'))[2],.5,.95,.31,1);
  const shade=N.times(N.times(up,l),N.map(d.c,0,1,.47,1.4));
  const tint=N.mixc(n,[.002,.0078,.0093],[.005,.011,.012]);
  const surface=N.add('ShaderNodeBsdfDiffuse',{}, {Color:[.009,.014,.015,1],Roughness:.88,Normal:N.bump(n,.49,.005)}).outputs[0];
  N.out(N.adds(N.emit(tint,shade),N.mixs(.045,N.emit([0,0,0],1),surface)));
 });
 for(let row=0;row<16;row++){
  const r=158.8+row*4.04,count=Math.round(r*TAU/(row%4===0?3.23:6.26));
  for(let i=0;i<count;i++){
   const t=(i+.4*(row%2))*TAU/count,x=r*Math.cos(t),y=r*Math.sin(t);
   if(row>0&&R()<.037)continue;
   const h=.57+.026*(r-157)+.51*fbm(.046*x,.046*y,36,3)+R.range(-.075,.13);
   g.push(Geo.trs([x,y,h-.46],[R.range(-.019,.019),R.range(-.024,.024),t+R.range(-.013,.013)]));
   g.box(0,0,0,3.91,r*TAU/count*R.range(.93,.99),.92,{id:R(),taper:.976});
   g.pop();
  }
 }
 const o=await toObject(g,'Well | basalt coping',{mats:[slate],smooth:false});o.parent=axis;
 o.visible_shadow=false;
 channel(o,'hide_render',[[391,1],[816,1],[817,0],[1195,0],[1196,1]]);
 return g.n;
}

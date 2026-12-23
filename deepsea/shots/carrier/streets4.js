import {housing} from './quarter.js';
import {dsl,smooth,clamp,V} from './core.js';
import {keys} from './motion.js';
import {seq} from './longwave.js';
const {dir}=params;
await ba.session.open({path:dir+'/whalefin.blend'});
const sc=C.scene,nt=sc.world.node_tree,N=dsl(nt),mat=D.materials.get('Folded slate').node_tree,F=dsl(mat);
const shade=mat.nodes.get('Math.092');
for(const k of ['Math.036','Math.068']){
 const n=mat.nodes.get(k);n.inputs[0].default_value*=.58;
}
const mask=shade.inputs[1].links[0].from_socket;
const zone=F.max(F.map(F.dat().a,14,19),F.map(F.dat().a,-6,-9));
F.put(shade,1,F.times(mask,F.minus(1,F.times(.5,zone))));
const snow=D.objects.get('Seston'),sn=snow.data,m=sn.vertices.length,rad=new Float32Array(m*3),pos=new Float32Array(m*3);
sn.vertices.foreach_get('co',pos);sn.attributes.get('scl').data.foreach_get('vector',rad);
const eyes=[];
for(let i=1;i<=240;i+=5){sc.frame_set(i);eyes.push(sc.camera.location.toArray());}
for(let i=0;i<rad.length;i+=3){
 const p=[pos[i],pos[i+1],pos[i+2]],d=Math.min(...eyes.map(a=>V.len(V.sub(p,a))));
 const s=Math.min(rad[i]*.72,.008,d*.00031)*smooth(7,18,d);
 rad[i]=rad[i+1]=rad[i+2]=s;
}
sn.attributes.get('scl').data.foreach_set('vector',rad);sn.update();
const value=t=>smooth(2.9,7.7,t)*(1-smooth(8,9.56,t));
sc['far_light']=.5;keys(sc,'["far_light"]',seq(value));
// Backlight through the clearing water. Keep the nearer, unlit face of the city in silhouette.
const ray=N.vmath('NORMALIZE',N.coord('Generated')),cone=N.pow(N.max(0,N.vmath('DOT_PRODUCT',ray,V.norm([-.409,-.881,-.123]))),9);
const dust=N.map(N.noise(ray,2.9,4,.46,.53).fac,.25,.75,.77,1.23);
const c=N.vmath('SCALE',[.013,.061,.078],undefined,N.times(N.attr('far_light','VIEW_LAYER').fac,N.times(dust,cone)));
for(const node of Array.from(nt.nodes))if(node.bl_idname==='ShaderNodeBackground'&&node.inputs[0].is_linked){
 const before=node.inputs[0].links[0].from_socket;N.put(node,0,N.vmath('ADD',before,c));
}
sc.frame_set(187);
const info=await housing();
await ba.session.save({path:dir+'/streets4.blend'});
return {info};

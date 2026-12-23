// Keep transparency on a small strip of the horizon, away from the camera
// and the shadow maps of the foreground. Start from the tested landing.
import {Geo,material,toObject} from 'core.js';
await ba.session.open({path:params.dir+'/landing.blend'});
const sc=C.scene,mesh=D.objects.get('The descent').data;
const tree=mesh.materials[0].node_tree;
const surface=Array.from(tree.nodes).find(n=>n.bl_idname==='ShaderNodeOutputMaterial').inputs.get('Surface');
const node=surface.links[0].from_node,source=node.inputs[1].links[0].from_socket;
tree.links.remove(surface.links[0]);tree.links.new(source,surface);
const p=new Float32Array(mesh.vertices.length*3);
mesh.vertices.foreach_get('co',p);
for(let i=1;i<72;i+=3)if(p[i]<-132)p[i]=-132;
mesh.vertices.foreach_set('co',p);mesh.update();
const bank=material('Distant road',N=>{
 const coast=N.map(N.sep(N.geom('Position'))[1],-132,-267,0,1,'SMOOTHSTEP');
 const dir=N.vmath('SCALE',N.geom('Incoming'),undefined,-1);
 const sea=N.group(D.node_groups.get('DeepColor'),{Direction:dir}).outputs[0];
 N.out(N.mixs(coast,N.emit(sea,1),N.glass0()));
});
const g=new Geo();
g.surf(1,1,(u,v)=>[450*u-225,-270+138.01*v,-.14]);
const tail=await toObject(g,'Ocean floor',{mats:[bank]});
tail.visible_shadow=false;
sc.frame_set(37);
await ba.session.save({path:params.dir+'/backdrop.blend'});
const pic=await ba.render.frame({path:params.dir+'/'+params.id+'.png',width:1920,height:804,samples:16});
return [pic.render_ms,pic.stats.mean_luma];

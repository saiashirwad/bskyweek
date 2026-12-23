import {Geo,V,material,toObject} from './core.js';
const gate=D.objects.get('Fracture | the Shell Gate'),center=D.objects.get('Guardian 2'),orb=D.objects.get('Ember 2');
gate.location=[-.82,-17,41.8];gate.scale=[-1.05,1.05,1.12];
center.scale=[1.08,1.08,1.08];center.location[2]-=.74;
orb.location[2]-=2.99;orb.location[1]-=.69;orb.location[0]+=.26;orb.scale=[.82,.82,.82];
const towers=D.objects.get('The Salt Quarter'),m=towers.data,n=m.vertices.length;
const a=m.attributes.get('scl'),size=new Float32Array(3*n),co=new Float32Array(3*n);
a.data.foreach_get('vector',size);m.vertices.foreach_get('co',co);
for(const [i,s,x,y] of [[0,1.36,-26,-24],[1,1.59,-33,-33],[2,1.12,-26,-10],[3,.75,-12,-38],[4,.96,25,2],[5,.87,32,11],[6,.86,26,19]]){
 size[3*i+2]=s;co[i*3]=x;co[i*3+1]=y;
}
a.data.foreach_set('vector',size);m.vertices.foreach_set('co',co);m.update();
const rig=D.objects.get('Cetus');
for(const [i,x,y,z,s,r] of [[4,-32,-26,13,1.01,1.38],[2,-29,-36,12,1.06,1.06],[5,34,18,13,.98,1.13],[5,29,19,16,.95,1.24],[6,26,21,12,.74,.97]]){
 const o=D.objects.new('Minaret',D.objects.get('Belfry 00'+i).data);
 C.scene.collection.objects.link(o);o.parent=rig;o.location=[x,y,z];o.scale=[s,s,r];o.rotation_euler=[0,.033,0];
}
C.scene.camera.data.lens=25.6;
await ba.session.save({path:params.dir+'/town.blend'});
const f=await ba.render.frame({path:params.dir+'/clay_'+params.id+'.png'});
return {ms:f.render_ms};

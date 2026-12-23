import {dsl,V,material,Geo,toObject} from './core.js';
import {paint} from './texture.js';
import {light} from './sea.js';
import {cold,keys} from './tide.js';
const {dir,id}=params;
if(params.reload)await ba.session.open({path:dir+'/lit.blend'});
const sc=C.scene,cam=sc.camera,body=D.objects.get('leviathan');
const world=sc.world.node_tree,N=dsl(world);
const vertex=Array.from(world.nodes).find(o=>o.type==='GROUP');
const dir0=N.vmath('NORMALIZE',N.coord('Generated'));
const dot=N.max(N.vmath('DOT_PRODUCT',dir0,V.norm([.49,-.89,.404])),0);
const glint=N.vmath('SCALE',[.024,.084,.099],undefined,N.pow(dot,63));
const bg=Array.from(world.nodes).filter(o=>o.type==='BACKGROUND')[0];
const c=bg.inputs.get('Color'),prev=c.links[0].from_socket;
const result=N.vmath('ADD',prev,glint);world.links.new(result,bg.inputs.get('Color'));
body.data.materials[0]=paint(true)[0];
const fill=light('AREA','Underside | return',[-112,118,-21],{to:[-87,145,7],energy:3815,size:32,color:cold,shadow:false});
keys(fill.data,'energy',[[1,0],[171,0],[199,2650],[218,5000],[240,1600]]);
const g=D.objects.get('Sargassum');
const me=g.data,co=new Float32Array(me.vertices.length*3);me.vertices.foreach_get('co',co);
for(let i=0;i<co.length;i+=3)if(co[i+2]>39 && Math.abs(co[i])<25 && co[i+1]<-6){
  co[i]*=-1.02;co[i+1]+=.91*co[i];co[i+2]=41.8+(co[i+2]-39)*1.12;
}
me.vertices.foreach_set('co',co);me.update();
await ba.session.save({path:dir+'/polish.blend'});
return {n:me.vertices.length,world:!!vertex};

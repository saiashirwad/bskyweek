import {Geo,rng,fbm,toObject,smooth,lerp} from 'core.js';
import {rubble} from './masonry.js';
import {light} from 'sea.js';
import {keys} from 'motion.js';
const R=rng(74),g=new Geo(),sc=C.scene;
for(const o of Array.from(D.objects).filter(o=>o.name.startsWith('Warden ')&&o.location[2]>-380)){
 const s=o.scale[0],hero=s>5;
 g.push(Geo.trs(o.location.toArray(),[0,0,o.rotation_euler[2]]));
 for(let j=0;j<4;j++){
  g.push(Geo.trs([0,-.1*s,0],[0,0,j*Math.PI/2]));
  for(const [a,b,z] of [[2.54,2.30,.643],[2.97,2.73,.123],[3.42,3.17,-.397]]){
   const w=(j%2?b:a)*s,d=(j%2?a:b)*s,h=z*s;
   if(R()<.27)continue;
   const seed=R()*99;
   g.surf(45,6,(u,v)=>{
     const x=(2*u-1)*w,y=d+lerp(-.58,.018,v)*s;
     const t=smooth(-.28,.29,fbm(.23*x,.5*y,seed,4))*Math.sin(Math.PI*v)**.65;
     return [x,y,h-.11+t*(hero?.66:.92)*smooth(1,.8,Math.abs(2*u-1)),x,y,seed,0];
   });
   if(R()>.53)rubble(g,R,R.range(-w*.8,w*.8),d-.31*s,h+.03,1.36,15,hero?.59:1.07);
  }
  g.pop();
 }
 g.pop();
}
await toObject(g,'Lee deposits',{mats:[D.materials.get('Pave')],sharp:36});
for(const [name,node,c] of [['Hero stone','Mix.005',[.09,.118,.111]],['Warden stone','Mix.005',[.066,.081,.076]],['Well stone','Mix.004',[.089,.11,.105]]])
 D.materials.get(name).node_tree.nodes.get(node).inputs.get('B').default_value=[...c,1];
const l=light('POINT','Refracted light',[.05,-1.32,1.25],{color:[.55,.85,1],energy:9,range:3,size:.68,shadow:false});
l.parent=D.objects.get('Descent');
keys(l.data,'energy',[[1,0],[60,21],[193,21],[222,6],[235,0]]);
sc.frame_set(97);
await ba.session.save({path:params.dir+'/scene.blend'});
return g.n;

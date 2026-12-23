import {material} from 'core.js';
import {house} from './masonry.js';
import {workshop} from './everyday.js';
import {turnShells} from './currents.js';
import {proof} from 'proof.js';
import {surfaces} from './cloth.js';
await ba.session.open({path:params.dir+'/r9/approved.blend'});
const mats=surfaces(),sc=C.scene;
const fan=material('Sea fan | living copper',N=>{
 const mottling=N.map(N.noise(N.geom(),6.13,2).fac,.27,.76,.13,1);
 const color=N.mixc(mottling,[.063,.027,.012],[.51,.139,.047]);
 const n=N.bsdf({'Base Color':color,Roughness:.75});
 N.out(N.fog(N.adds(n,N.emit(color,.174))));
});
mats.push(fan);
const all=Array.from(sc.objects);
let host=null;
const tally=[];
for(let i=0;i<4;i++){
 for(const room of [true,false]){
  const name=(room?'Hollow house 0 ':'A family threshold ')+i;
  const instances=all.filter(o=>o.type==='MESH'&&o.data.name===name);
  if(!instances.length)throw Error('Missing '+name);
  const fresh=room?await house(mats,i,0):await workshop(mats,i);
  const old=instances[0].data;
  for(const ob of instances){
   ob.data=fresh.data;
   if(room&&i===2&&Math.abs(ob.location[0]-5.13)<.02)host=ob;
  }
  D.objects.remove(fresh,{do_unlink:true});
  if(old.users===0)D.meshes.remove(old);
  instances[0].data.name=name;
  tally.push([name,instances.length]);
 }
}
if(!host)throw Error('Missing music room');
const turns=await turnShells(mats,host);
sc.frame_set(121);C.view_layer.update();
if(params.save)await ba.session.save({path:params.dir+'/'+params.save+'.blend'});
return {tally,turns,frame:await proof(params,121)};

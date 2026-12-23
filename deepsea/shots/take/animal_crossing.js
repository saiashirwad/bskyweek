import {take} from './take.js';
import {channel,wide} from './rig.js';
import {smooth,lerp,clamp} from './core.js';
const {dir}=params;
if(params.reload)await ba.session.open({path:dir+'/animal_flight.blend'});
const obj=n=>D.objects.get(n),sc=C.scene,{max,min,hypot,abs}=Math;
const old=D.meshes.get('Broken towers.001')??D.libraries.load(dir+'/animal_base.blend',{meshes:['Broken towers']}).meshes[0];
const live=obj('Broken towers').data,p=new Float32Array(old.vertices.length*3);old.vertices.foreach_get('co',p);
// Exact spans follow palisade.js build order, so each fracture and each arcade moves as a unit.
const indices=[0,1402,4707,7913,11037,14641,18085,21771,24436,28459,33503,36168,38431,41096,44142,47045,47653,54373];
const shifts=[[0,0],[0,0],[0,5.16],[0,6.73],[0,8.4],[0,5.48],[0,-10.7],[0,-3.6],[0,-8.65],[0,-1.82],[0,-2.71],[1.75,5.45],[5.4,5.93],[.5,-3.05],[0,-1.92],[-2,7.86],[0,0]];
const maxH=[,,, ,,,,,,, ,2.84,2.56,3.69,2.59],path=Array.from({length:193},(_,i)=>take(12.5+i/48).eye);
if(old.vertices.length!==indices.at(-1))throw Error('Unfamiliar original palisade');
let proximity=[];
for(let j=0;j<shifts.length;j++){
 const [a,b]=shifts[j];let top=-123,near=999;
 for(let k=indices[j];k<indices[j+1];k++)top=max(top,p[k*3+2]);
 for(let k=indices[j];k<indices[j+1];k++){
  const i=3*k,x=p[i],y=p[i+1];
  p[i]+=a;p[i+1]+=b;
  p[i+2]+=2.37+1.05*smooth(11,28,-x)-(maxH[j]?top-maxH[j]:0);
  if(j>=10&&j<=14)for(const [u,v,w] of path)near=min(near,hypot(u+20*p[i+1],v+20*p[i]-340,w+48-20*p[i+2]));
 }
 proximity.push([j,near]);
}
live.vertices.foreach_set('co',p);live.shape_keys.key_blocks.get('Rest').data.foreach_set('co',p);live.update();
const fin=obj('Pectoral'),frames=Array.from({length:136},(_,i)=>301+4*i);
const lift=f=>smooth(466,592,f)*(1-smooth(604,706,f));
const pairs=fn=>frames.map(f=>[f,fn(f)]);
const rot=f=>-.261799+.811*lift(f)+.173*smooth(468,519,f)*(1-smooth(519,586,f));
channel(fin,'rotation_euler',pairs(rot),0);
for(const n of ['Pectoral','Acorn colonies | fin'])channel(obj(n).data.shape_keys,'key_blocks["Resistance"].value',pairs(f=>3.35*(rot(f-15)-rot(f))));
channel(obj('Shallows | leading edge').data,'energy',[[301,0],[469,0],[501,41000],[539,145000],[571,177000],[601,197000],[634,71000],[658,0]]);
const report=wide();sc.frame_set(469);C.view_layer.update();
await ba.session.save({path:dir+'/animal_crossing.blend'});
return {proximity,report,validation:await ba.scene.validate({})};

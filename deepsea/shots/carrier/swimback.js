import {displace,hide,pectoral,move,shift,dive,wave,shape} from './longwave.js';
import {smooth} from './core.js';
const {dir}=params;
await ba.session.open({path:dir+'/breakers.blend'});
const rig=D.objects.new('Carrier',null);C.scene.collection.objects.link(rig);
move(rig,t=>[shift(t),0,dive(t)]);
hide();
for(const name of ['Ridge','Scars','Barnacle colonies','Broken towers','Windrows of silt','Drowned arcade','Tradesmen','Spilling silt','Grains'])displace(name,rig);
for(const name of ['Keeper','Last lamp','Votive','Lamp mist']){
 const o=D.objects.get(name),[x,y,z]=o.location.toArray();o.parent=rig;move(o,t=>[x,y,z+wave(15.3,t)]);
}
await pectoral(rig);
C.scene.frame_set(133);
await ba.session.save({path:dir+'/swimback.blend'});
return {ok:true};

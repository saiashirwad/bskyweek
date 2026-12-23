// Run on an unmounted shaft.blend. The camera and the animal share one
// kingdom space. The iris, membrane and both Heart lights keep their keys.
import {mount,channel,sceneKey} from './rig.js';
import {pivot,fog} from './water.js';
import {take,local,WELL_ANGLE} from './take.js';
import {lamplight} from './lamplight.js';
const sc=C.scene,first=1201,last=1645;
if(D.objects.get('Kingdom'))throw Error('Open the unmounted shaft before rigging');
const k=pivot();
k.location=local([0,0,0]);k.rotation_euler=[0,0,-WELL_ANGLE];
const mountInfo=mount(k,D.objects.get('Descent'),first,last,0,{angle:Math.atan(.17)});
fog([[first,0],[1357,16],[last,0]]);
D.objects.get('Carrier | shadow above the rim').hide_render=true;
for(const [key,value] of [['opal',1],['nose',9999],['surface',0],['openSea',1],['tracery',1]])
  sceneKey(key,[[first,value],[last,value]]);
for(const name of ['Lamp 019','Cleft','Zenith','Waterline']){
 const l=D.lights.get(name);
 if(!l)continue;
 sc.frame_set(110);const e=l.energy;
 channel(l,'energy',[[first,e],[last,e]]);
}
lamplight();
// The three close passes in the old shot were staged around a stationary
// lens. Keep the free-swimming bells, with clearance along this new path.
for(let j=0;j<3;j++)D.objects.get('Swimmer 00'+j).hide_render=true;
const samples=Array.from({length:last-first+1},(_,i)=>{
 const t=(first+i-1)/24,p=take(t);
 return [t,local(p.eye),local(p.sub)];
});
let removed=0,total=0;
for(let j=0;j<5;j++){
 const m=D.objects.get('Ascent '+j).data,n=m.vertices.length;
 const co=new Float32Array(3*n),s=new Float32Array(3*n),sizes=m.attributes.get('scl').data;
 m.vertices.foreach_get('co',co);sizes.foreach_get('vector',s);
 const rise=[.46,.67,.91,1.18,1.43][j];
 for(let i=0;i<n;i++){
   const a=3*i,w=Math.max(s[a],s[a+1],s[a+2]);total++;
   for(const [t,eye,sub] of samples){
     const z=co[a+2]+rise*t;
     const near=([x,y,h])=>Math.hypot(x-co[a],y-co[a+1],h-z);
     if(near(eye)<w*4.6+4||near(sub)<w*4.6+2.5){
       s[a]=s[a+1]=s[a+2]=0;removed++;break;
     }
   }
 }
 sizes.foreach_set('vector',s);m.update();
}
sc.frame_set(last);C.view_layer.update();
if(sc['lampPower']>.001)throw Error('Lamp must be dark inside the pupil');
sc.frame_set(first);
return {mountInfo,removed,total};
